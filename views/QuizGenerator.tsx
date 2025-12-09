import React, { useState } from 'react';
import { Difficulty } from '../types';
import { generateQuiz } from '../services/gemini';
import { fileToGenerativePart } from '../services/utils';
import { useSchool } from '../context/SchoolContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { FileText, Sparkles, Upload, RotateCcw } from 'lucide-react';

const QuizGenerator: React.FC = () => {
  const { addXP, addToHistory } = useSchool();
  const [file, setFile] = useState<File | null>(null);
  const [textContext, setTextContext] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);
  const [quizResult, setQuizResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if ((!file && !textContext) || loading) return;
    
    setLoading(true);
    try {
      let filePart = null;
      if (file) {
        filePart = await fileToGenerativePart(file);
      }
      
      const result = await generateQuiz(textContext, difficulty, filePart);
      setQuizResult(result);
      
      addXP(50);
      addToHistory({
        type: 'quiz',
        title: `Quiz: ${difficulty}`,
      });

    } catch (e) {
      console.error(e);
      setQuizResult("### Error\nCould not generate quiz. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setQuizResult(null);
    setFile(null);
    setTextContext('');
  };

  if (quizResult) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-2xl shadow-sm shrink-0">
           <div>
             <h2 className="text-2xl font-bold text-slate-800">Your Quiz</h2>
             <p className="text-slate-500 text-sm">Review the questions and check the answer key below.</p>
           </div>
           <button 
             onClick={handleReset}
             className="flex items-center space-x-2 text-slate-600 hover:text-primary transition-colors bg-slate-50 hover:bg-slate-100 px-4 py-2 rounded-lg font-medium"
           >
             <RotateCcw size={18} />
             <span>Create New</span>
           </button>
        </div>
        <div className="flex-1 overflow-y-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
           <MarkdownRenderer content={quizResult} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full max-w-3xl mx-auto flex flex-col justify-center overflow-y-auto">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
             <FileText size={32} />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Textbook → Quiz</h2>
          <p className="text-slate-500">Upload a page from your textbook or paste notes to generate a practice test instantly.</p>
        </div>

        <div className="space-y-6">
          {/* Input Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={`
              border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer h-48
              ${file ? 'border-primary bg-indigo-50/50' : 'border-slate-300 hover:border-primary hover:bg-slate-50'}
            `}>
               <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                 {file ? (
                   <>
                     <FileText className="text-primary mb-2" size={32} />
                     <p className="font-semibold text-slate-800 truncate max-w-[200px]">{file.name}</p>
                     <p className="text-xs text-slate-500 mt-1">Click to change</p>
                   </>
                 ) : (
                   <>
                     <Upload className="text-slate-400 mb-2" size={32} />
                     <p className="font-medium text-slate-600">Upload Image / PDF</p>
                     <p className="text-xs text-slate-400 mt-1">Supports PNG, JPG, PDF</p>
                   </>
                 )}
                 <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
               </label>
            </div>

            <textarea
               className="h-48 w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none resize-none bg-slate-50 placeholder-slate-400"
               placeholder="Or paste your notes/text here..."
               value={textContext}
               onChange={(e) => setTextContext(e.target.value)}
            />
          </div>

          {/* Controls */}
          <div className="flex flex-col md:flex-row items-center gap-4">
             <div className="flex-1 w-full">
               <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty Level</label>
               <select 
                 className="w-full bg-white border border-slate-300 rounded-lg p-3 focus:ring-primary focus:border-primary"
                 value={difficulty}
                 onChange={(e) => setDifficulty(e.target.value as Difficulty)}
               >
                 {Object.values(Difficulty).map(d => <option key={d} value={d}>{d}</option>)}
               </select>
             </div>
             
             <button
               onClick={handleGenerate}
               disabled={loading || (!file && !textContext)}
               className={`
                 w-full md:w-auto px-8 py-3.5 rounded-xl font-bold text-white flex items-center justify-center space-x-2 transition-all shadow-md mt-6 md:mt-0
                 ${loading || (!file && !textContext) ? 'bg-slate-300 cursor-not-allowed' : 'bg-primary hover:bg-indigo-700 active:scale-95'}
               `}
             >
               {loading ? (
                 <span className="flex items-center"><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div> Generating...</span>
               ) : (
                 <>
                   <Sparkles size={20} />
                   <span>Create Quiz</span>
                 </>
               )}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuizGenerator;
