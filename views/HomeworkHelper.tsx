import React, { useState, useRef, useEffect } from 'react';
import { Subject, ChatMessage } from '../types';
import { createHomeworkChat } from '../services/gemini';
import { fileToGenerativePart, blobToBase64 } from '../services/utils';
import { useSchool } from '../context/SchoolContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { Send, Upload, X, Loader2, Mic, Square } from 'lucide-react';

const HomeworkHelper: React.FC = () => {
  const { addXP, addToHistory, updateStats } = useSchool();
  const [file, setFile] = useState<File | null>(null);
  const [inputText, setInputText] = useState('');
  const [subject, setSubject] = useState<Subject>(Subject.MATH);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [chatSession, setChatSession] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    const chat = createHomeworkChat();
    setChatSession(chat);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await handleSendAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error", err);
      alert("Could not access microphone.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSendAudio = async (audioBlob: Blob) => {
    setLoading(true);
    const newMessage: ChatMessage = {
      role: 'user',
      text: "🎤 [Voice Message]",
      timestamp: Date.now(),
    };
    setChatHistory(prev => [...prev, newMessage]);

    try {
      const base64Audio = await blobToBase64(audioBlob);
      const audioPart = {
        inlineData: {
          mimeType: "audio/webm",
          data: base64Audio
        }
      };

      const result = await chatSession.sendMessage({
        message: { parts: [audioPart] }
      });
      
      const responseText = result.text;
      
      // Parse for transcription if present
      let finalResponse = responseText;
      let transcription = "";
      
      if (responseText.includes("TRANSCRIPTION:")) {
         const parts = responseText.split("TRANSCRIPTION:");
         if (parts.length > 1) {
             // Heuristic to separate transcription from answer
             // Usually Gemini will put transcription first then a newline then answer
             const afterTag = parts[1];
             const firstNewLine = afterTag.indexOf('\n');
             if (firstNewLine > -1) {
               transcription = afterTag.substring(0, firstNewLine).trim();
               finalResponse = afterTag.substring(firstNewLine).trim();
             } else {
               transcription = afterTag.trim();
               finalResponse = ""; // Just transcription? Unlikely with prompt.
             }
         }
      }

      // Update the user message with transcription if we found one
      setChatHistory(prev => {
        const last = prev[prev.length - 1]; // This is the user message
        if (transcription) {
            // Replace the "Mic" placeholder with transcription
            const updatedUserMsg = { ...last, text: `🎤 "${transcription}"` };
            // Return history without last, then add updated
            return [...prev.slice(0, -1), updatedUserMsg];
        }
        return prev;
      });

      // Add Model Response
      setChatHistory(prev => [...prev, {
        role: 'model',
        text: finalResponse,
        timestamp: Date.now()
      }]);

      addXP(20); // Bonus for voice
      addToHistory({
        type: 'homework',
        title: 'Voice Session',
        details: transcription ? `Transcribed: "${transcription.substring(0, 30)}..."` : 'Audio Query'
      });

    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { role: 'model', text: "Error processing audio.", timestamp: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if ((!inputText.trim() && !file) || loading) return;

    const userMsgText = inputText + (file ? `\n[Uploaded File: ${file.name}]` : '');
    const newMessage: ChatMessage = {
      role: 'user',
      text: userMsgText.trim(),
      timestamp: Date.now(),
    };

    setChatHistory(prev => [...prev, newMessage]);
    setLoading(true);
    setInputText(''); 
    const currentFile = file;
    setFile(null);    

    try {
      if (!chatSession) throw new Error("Chat session not initialized");

      const parts: any[] = [];
      if (currentFile) {
         const filePart = await fileToGenerativePart(currentFile);
         parts.push(filePart);
      }
      const promptText = inputText || "Please analyze this image and help me understand it.";
      parts.push({ text: `Subject: ${subject}\n${promptText}` });

      const result = await chatSession.sendMessage({
         message: { parts: parts }
      });

      const responseText = result.text;

      setChatHistory(prev => [...prev, {
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      }]);
      
      addXP(10);
      addToHistory({
        type: 'homework',
        title: `Question in ${subject}`,
        details: inputText.substring(0, 30) + '...'
      });
      updateStats(subject);

    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, {
        role: 'model',
        text: "Sorry, I ran into an issue processing your request.",
        timestamp: Date.now()
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="bg-white p-4 md:p-6 rounded-2xl shadow-sm mb-4 shrink-0 flex justify-between items-center">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800 mb-1">Homework Helper</h2>
          <p className="text-slate-500 text-xs md:text-sm">Upload a problem, type, or use Voice Tutor!</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-white/50 rounded-2xl p-4 shadow-inner mb-4 space-y-6 relative">
        {chatHistory.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 opacity-60 pointer-events-none p-4 text-center">
            <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4">
               <span className="text-3xl">👋</span>
            </div>
            <p>Start by typing or recording your question.</p>
          </div>
        )}
        
        {chatHistory.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] md:max-w-[75%] p-3 md:p-4 rounded-2xl text-sm md:text-base ${
              msg.role === 'user' 
                ? 'bg-primary text-white rounded-br-none shadow-md' 
                : 'bg-white border border-slate-100 shadow-sm rounded-bl-none'
            }`}>
              {msg.role === 'model' ? (
                <MarkdownRenderer content={msg.text} />
              ) : (
                <p className="whitespace-pre-wrap">{msg.text}</p>
              )}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
             <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center space-x-2 border border-slate-100">
                <Loader2 className="animate-spin text-primary" size={18} />
                <span className="text-slate-500 text-sm font-medium">Thinking...</span>
             </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="bg-white p-3 md:p-4 rounded-2xl shadow-lg border border-slate-100 shrink-0">
        <div className="flex flex-col space-y-3">
          <div className="flex flex-wrap items-center gap-2">
             <select 
               className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg focus:ring-primary focus:border-primary p-2 outline-none"
               value={subject}
               onChange={(e) => setSubject(e.target.value as Subject)}
             >
                {Object.values(Subject).map(sub => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
             </select>

             <label className={`
                cursor-pointer flex items-center space-x-2 px-3 py-2 rounded-lg border transition-colors
                ${file ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600'}
             `}>
                <Upload size={16} />
                <span className="text-xs md:text-sm font-medium whitespace-nowrap">
                  {file ? "Change File" : "Upload"}
                </span>
                <input 
                  type="file" 
                  className="hidden" 
                  accept="image/*,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
             </label>
             
             {file && (
               <div className="flex items-center bg-indigo-100 text-indigo-800 px-2 py-1 rounded text-xs">
                 <span className="truncate max-w-[100px] md:max-w-[150px]">{file.name}</span>
                 <button onClick={() => setFile(null)} className="ml-2 p-1 hover:bg-indigo-200 rounded-full"><X size={12}/></button>
               </div>
             )}
          </div>

          <div className="flex items-end space-x-2">
            <textarea
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none min-h-[50px] max-h-[120px] text-sm md:text-base"
              placeholder={isRecording ? "Listening..." : "Type or record your question..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isRecording}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            
            <button
               onClick={isRecording ? stopRecording : startRecording}
               disabled={loading}
               className={`p-3 rounded-xl transition-all shadow-md active:scale-95 shrink-0 ${
                 isRecording ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
               }`}
            >
               {isRecording ? <Square size={20} /> : <Mic size={20} />}
            </button>

            <button 
              onClick={handleSendMessage}
              disabled={loading || (!inputText.trim() && !file)}
              className="bg-primary hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-all shadow-md active:scale-95 shrink-0"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeworkHelper;
