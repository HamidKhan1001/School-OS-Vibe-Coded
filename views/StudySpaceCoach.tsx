import React, { useState } from 'react';
import { analyzeStudySpace } from '../services/gemini';
import { fileToGenerativePart } from '../services/utils';
import { StudySpaceAnalysis } from '../types';
import { Camera, Zap, CheckCircle, AlertTriangle, Lightbulb } from 'lucide-react';

const StudySpaceCoach: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<StudySpaceAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!file || loading) return;
    
    setLoading(true);
    setError(null);
    try {
      const filePart = await fileToGenerativePart(file);
      const result = await analyzeStudySpace(filePart);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
      setError("Failed to analyze the image. Please ensure it's a clear photo.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500 border-emerald-500';
    if (score >= 60) return 'text-yellow-500 border-yellow-500';
    return 'text-red-500 border-red-500';
  };

  return (
    <div className="h-full max-w-5xl mx-auto flex flex-col md:flex-row gap-6">
      {/* Input Section */}
      <div className="w-full md:w-1/3 flex flex-col">
         <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 flex-1">
            <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
               <Camera className="mr-2 text-accent" />
               Study Space Coach
            </h2>
            <p className="text-slate-500 text-sm mb-6">
               Upload a photo of your desk or room. I'll analyze it for focus, ergonomics, and vibes.
            </p>

            <label className={`
               block w-full aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all mb-6
               ${file ? 'border-accent bg-sky-50' : 'border-slate-300 hover:bg-slate-50 hover:border-accent'}
            `}>
               {file ? (
                 <img 
                   src={URL.createObjectURL(file)} 
                   alt="Preview" 
                   className="w-full h-full object-cover rounded-2xl opacity-80"
                 />
               ) : (
                 <div className="text-center p-4">
                    <Camera size={48} className="mx-auto text-slate-300 mb-2" />
                    <span className="text-slate-500 font-medium">Tap to snap or upload</span>
                 </div>
               )}
               <input type="file" className="hidden" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
            </label>

            <button
               onClick={handleAnalyze}
               disabled={!file || loading}
               className={`
                  w-full py-4 rounded-xl font-bold text-white shadow-md transition-all
                  ${!file || loading ? 'bg-slate-300 cursor-not-allowed' : 'bg-accent hover:bg-sky-600 active:scale-95'}
               `}
            >
               {loading ? "Analyzing..." : "Analyze Space"}
            </button>
            {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}
         </div>
      </div>

      {/* Results Section */}
      <div className="w-full md:w-2/3">
         {analysis ? (
            <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 h-full overflow-y-auto">
               <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-6">
                  <div>
                     <h3 className="text-lg font-semibold text-slate-500 uppercase tracking-wide">Focus Score</h3>
                     <h1 className="text-4xl font-bold text-slate-900 mt-1">Room Analysis</h1>
                  </div>
                  <div className={`w-24 h-24 rounded-full border-4 flex items-center justify-center ${getScoreColor(analysis.score)}`}>
                     <span className="text-3xl font-bold">{analysis.score}</span>
                  </div>
               </div>

               <div className="space-y-8">
                  <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
                     <div className="flex items-start">
                        <Zap className="text-indigo-600 mt-1 mr-3 shrink-0" />
                        <div>
                           <h4 className="font-bold text-indigo-900 mb-2">Coach's Motivation</h4>
                           <p className="text-indigo-800 italic">"{analysis.motivation}"</p>
                        </div>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <h4 className="flex items-center font-bold text-emerald-700 mb-4">
                           <CheckCircle className="mr-2" size={20} />
                           What's Good
                        </h4>
                        <ul className="space-y-3">
                           {analysis.goodPoints.map((point, i) => (
                              <li key={i} className="flex items-start text-sm text-slate-700 bg-emerald-50/50 p-3 rounded-lg">
                                 <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 mr-2 shrink-0"></span>
                                 {point}
                              </li>
                           ))}
                        </ul>
                     </div>

                     <div>
                        <h4 className="flex items-center font-bold text-amber-600 mb-4">
                           <Lightbulb className="mr-2" size={20} />
                           Improvements
                        </h4>
                        <ul className="space-y-3">
                           {analysis.improvements.map((point, i) => (
                              <li key={i} className="flex items-start text-sm text-slate-700 bg-amber-50/50 p-3 rounded-lg">
                                 <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 mr-2 shrink-0"></span>
                                 {point}
                              </li>
                           ))}
                        </ul>
                     </div>
                  </div>
               </div>
            </div>
         ) : (
            <div className="h-full bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8">
               <AlertTriangle size={48} className="mb-4 opacity-50" />
               <p className="font-medium">Analysis results will appear here</p>
               <p className="text-sm mt-2 max-w-xs text-center">Upload a clear photo of your desk to get started.</p>
            </div>
         )}
      </div>
    </div>
  );
};

export default StudySpaceCoach;
