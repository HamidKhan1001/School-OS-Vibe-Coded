import React, { useState } from 'react';
import { generateStudyPlan } from '../services/gemini';
import { fileToGenerativePart } from '../services/utils';
import { useSchool } from '../context/SchoolContext';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { Calendar, Clock, Upload, RefreshCw } from 'lucide-react';

const StudyPlanner: React.FC = () => {
  const { addXP, addToHistory, updateStats } = useSchool();
  const [file, setFile] = useState<File | null>(null);
  const [scheduleText, setScheduleText] = useState('');
  const [examsText, setExamsText] = useState('');
  const [hours, setHours] = useState(2);
  const [planResult, setPlanResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isReplan, setIsReplan] = useState(false);

  const handleGenerate = async (replanMode: boolean = false) => {
    if ((!file && !scheduleText) || !examsText || loading) return;

    setLoading(true);
    try {
      let filePart = null;
      if (file) {
        filePart = await fileToGenerativePart(file);
      }
      
      const result = await generateStudyPlan(scheduleText, examsText, hours, filePart, replanMode);
      setPlanResult(result);
      setIsReplan(true); // Now we are in re-plan mode contextually

      addXP(50);
      addToHistory({
        type: 'plan',
        title: replanMode ? 'Re-planned Week' : 'Generated Study Plan',
      });
      updateStats(undefined, 2); // Log some "planning time"

    } catch (e) {
      console.error(e);
      setPlanResult("### Error\nFailed to generate plan. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (planResult) {
     return (
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center mb-4 bg-white p-6 rounded-2xl shadow-sm shrink-0">
             <div>
               <h2 className="text-2xl font-bold text-slate-800">Your Study Plan</h2>
               <p className="text-slate-500 text-sm">Review your schedule. Need changes? Use the panel below.</p>
             </div>
             <button 
               onClick={() => { setPlanResult(null); setIsReplan(false); }}
               className="text-slate-600 hover:text-primary font-medium"
             >
               Start Over
             </button>
          </div>
          
          <div className="flex-1 overflow-y-auto bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-4">
             <MarkdownRenderer content={planResult} />
          </div>

          {/* Re-Plan Controls */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shrink-0">
             <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-700 text-sm">Re-Plan My Week</h3>
                <span className="text-xs text-slate-500">Adjust inputs to regenerate</span>
             </div>
             <div className="flex gap-4">
                <input 
                  type="text" 
                  value={examsText} 
                  onChange={(e) => setExamsText(e.target.value)}
                  className="flex-1 p-2 rounded-lg border border-slate-300 text-sm"
                  placeholder="Update exams..."
                />
                 <div className="flex items-center gap-2 bg-white px-2 rounded-lg border border-slate-300">
                    <span className="text-xs text-slate-500">Hours:</span>
                    <input 
                      type="number" 
                      min="1" max="8" 
                      value={hours}
                      onChange={(e) => setHours(parseFloat(e.target.value))}
                      className="w-12 p-1 outline-none text-sm"
                    />
                 </div>
                <button 
                  onClick={() => handleGenerate(true)}
                  disabled={loading}
                  className="bg-primary hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
                >
                  {loading ? '...' : <><RefreshCw size={14} /> Update Plan</>}
                </button>
             </div>
          </div>
        </div>
     );
  }

  return (
    <div className="h-full flex flex-col justify-center max-w-4xl mx-auto w-full overflow-y-auto">
      <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
         <div className="flex items-center mb-8 space-x-4">
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-xl">
               <Calendar size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Smart Study Planner</h2>
              <p className="text-slate-500">I'll organize your week so you ace your exams without burning out.</p>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
               <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">1. Your Class Schedule</label>
                  <div className="flex flex-col gap-3">
                     <label className={`
                        flex items-center justify-center border-2 border-dashed rounded-lg p-4 cursor-pointer transition-colors
                        ${file ? 'border-emerald-500 bg-emerald-50' : 'border-slate-300 hover:bg-slate-50'}
                     `}>
                        <Upload className={`mr-2 ${file ? 'text-emerald-600' : 'text-slate-400'}`} size={20} />
                        <span className={`text-sm font-medium ${file ? 'text-emerald-700' : 'text-slate-600'}`}>
                           {file ? file.name : 'Upload Schedule Image'}
                        </span>
                        <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                     </label>

                     <div className="relative">
                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-2 text-xs text-slate-400 font-medium">OR</span>
                        <textarea
                           className="w-full p-3 border border-slate-200 rounded-lg text-sm h-24 focus:ring-emerald-500 focus:border-emerald-500"
                           placeholder="Mon: 9-10 Math, 2-3 History..."
                           value={scheduleText}
                           onChange={(e) => setScheduleText(e.target.value)}
                        />
                     </div>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
               <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">2. Upcoming Exams / Deadlines</label>
                  <textarea
                     className="w-full p-3 border border-slate-200 rounded-lg text-sm h-24 focus:ring-emerald-500 focus:border-emerald-500"
                     placeholder="e.g. Math Final - Dec 20, History Essay - Dec 22..."
                     value={examsText}
                     onChange={(e) => setExamsText(e.target.value)}
                  />
               </div>

               <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 flex justify-between">
                     <span>3. Daily Study Hours</span>
                     <span className="text-emerald-600">{hours} hrs</span>
                  </label>
                  <input 
                    type="range" 
                    min="1" 
                    max="6" 
                    step="0.5"
                    value={hours}
                    onChange={(e) => setHours(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                     <span>1 hr</span>
                     <span>6 hrs</span>
                  </div>
               </div>
            </div>
         </div>
         
         <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
            <button
               onClick={() => handleGenerate(false)}
               disabled={loading || (!file && !scheduleText) || !examsText}
               className={`
                  px-8 py-4 rounded-xl font-bold text-white shadow-lg transition-all
                  ${loading || (!file && !scheduleText) || !examsText 
                     ? 'bg-slate-300 cursor-not-allowed' 
                     : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95'}
               `}
            >
               {loading ? "Generating Plan..." : "Generate My Study Plan"}
            </button>
         </div>
      </div>
    </div>
  );
};

export default StudyPlanner;
