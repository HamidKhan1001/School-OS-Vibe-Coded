import React from 'react';
import { useSchool } from '../context/SchoolContext';
import { Trophy, Star, Clock, Activity, BookOpen, Zap } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { profile, history } = useSchool();

  const getLevelTitle = (level: number) => {
    if (level < 5) return "Novice Scholar";
    if (level < 10) return "Diligent Student";
    if (level < 15) return "Academic Ace";
    return "Grandmaster of Learning";
  };

  const getTopSubject = () => {
    if (Object.keys(profile.commonSubjects).length === 0) return "General";
    return Object.entries(profile.commonSubjects).sort((a: [string, number], b: [string, number]) => b[1] - a[1])[0][0];
  };

  return (
    <div className="h-full overflow-y-auto p-2 md:p-4">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-primary to-indigo-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, Student!</h1>
            <p className="opacity-90 text-lg mb-6">You're doing great. Keep up the momentum!</p>
            
            <div className="flex flex-wrap gap-4">
              <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 flex items-center space-x-3">
                <Trophy className="text-yellow-300" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-wider opacity-75">Level {profile.level}</p>
                  <p className="font-bold text-lg">{getLevelTitle(profile.level)}</p>
                </div>
              </div>
              
              <div className="bg-white/20 backdrop-blur-md rounded-xl p-4 flex items-center space-x-3">
                <Star className="text-orange-300" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-wider opacity-75">Experience</p>
                  <p className="font-bold text-lg">{profile.xp} XP</p>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Stats Column */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
               <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                 <Activity size={20} className="mr-2 text-primary" />
                 Learning Stats
               </h3>
               <div className="space-y-4">
                 <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-600 text-sm flex items-center"><BookOpen size={16} className="mr-2"/> Top Subject</span>
                    <span className="font-semibold text-primary">{getTopSubject()}</span>
                 </div>
                 <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                    <span className="text-slate-600 text-sm flex items-center"><Clock size={16} className="mr-2"/> Hours Logged</span>
                    <span className="font-semibold text-emerald-600">{profile.studyHoursLogged} hrs</span>
                 </div>
                 {profile.detectedGradeLevel && (
                   <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                      <span className="text-slate-600 text-sm">Detected Level</span>
                      <span className="font-semibold text-indigo-600 text-right text-xs max-w-[120px]">{profile.detectedGradeLevel}</span>
                   </div>
                 )}
               </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100">
               <h3 className="font-bold text-amber-800 mb-2 flex items-center">
                 <Zap size={20} className="mr-2" />
                 Daily Tip
               </h3>
               <p className="text-amber-900/80 text-sm italic">
                 "Try the Pomodoro technique today: 25 minutes of focus, 5 minutes of break. It boosts retention!"
               </p>
            </div>
          </div>

          {/* Timeline Column */}
          <div className="md:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col">
             <h3 className="font-bold text-slate-800 mb-6">Recent Activity</h3>
             <div className="flex-1 overflow-y-auto pr-2 space-y-6">
                {history.length === 0 ? (
                  <p className="text-slate-400 text-center py-10">No activity yet. Start by asking a question!</p>
                ) : (
                  history.map((item) => (
                    <div key={item.id} className="flex gap-4">
                       <div className="flex flex-col items-center">
                          <div className={`w-3 h-3 rounded-full mt-1.5 ${
                            item.type === 'homework' ? 'bg-primary' :
                            item.type === 'quiz' ? 'bg-emerald-500' :
                            item.type === 'plan' ? 'bg-orange-500' : 'bg-pink-500'
                          }`}></div>
                          <div className="w-0.5 flex-1 bg-slate-100 my-1"></div>
                       </div>
                       <div className="pb-4">
                          <p className="text-sm font-semibold text-slate-800">{item.title}</p>
                          <p className="text-xs text-slate-500 mb-1">{new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                          {item.details && <p className="text-sm text-slate-600 bg-slate-50 p-2 rounded-lg mt-1">{item.details}</p>}
                       </div>
                    </div>
                  ))
                )}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;