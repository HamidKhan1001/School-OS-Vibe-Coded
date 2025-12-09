import React, { useState } from 'react';
import { AppTab } from './types';
import { SchoolProvider } from './context/SchoolContext';
import { TabButton } from './components/TabButton';
import HomeworkHelper from './views/HomeworkHelper';
import QuizGenerator from './views/QuizGenerator';
import StudyPlanner from './views/StudyPlanner';
import StudySpaceCoach from './views/StudySpaceCoach';
import Dashboard from './views/Dashboard';
import { BookOpen, BrainCircuit, CalendarClock, LayoutDashboard, Home } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DASHBOARD);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DASHBOARD: return <Dashboard />;
      case AppTab.HOMEWORK: return <HomeworkHelper />;
      case AppTab.QUIZ: return <QuizGenerator />;
      case AppTab.PLANNER: return <StudyPlanner />;
      case AppTab.SPACE_COACH: return <StudySpaceCoach />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="h-[100dvh] bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden flex flex-col">
      <div className="max-w-7xl mx-auto px-4 py-4 md:py-6 w-full h-full flex flex-col">
        
        {/* Header */}
        <header className="mb-4 md:mb-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
             <div className="bg-gradient-to-tr from-primary to-purple-600 text-white p-2.5 rounded-lg shadow-lg">
                <BrainCircuit size={28} />
             </div>
             <div>
               <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">School OS</h1>
               <p className="text-xs md:text-sm text-slate-500 font-medium">Powered by Gemini 3</p>
             </div>
          </div>
        </header>

        <div className="flex flex-col md:flex-row gap-4 md:gap-6 flex-1 overflow-hidden">
          {/* Navigation - Mobile Top / Desktop Side */}
          <nav className="flex md:flex-col gap-2 md:w-64 shrink-0 overflow-x-auto md:overflow-visible pb-1 md:pb-0 touch-pan-x scrollbar-hide">
             <div className="flex md:flex-col gap-2 min-w-max md:min-w-0 w-full">
               <TabButton 
                 id={AppTab.DASHBOARD} 
                 active={activeTab === AppTab.DASHBOARD} 
                 label="My Dashboard" 
                 icon={<Home size={24} />} 
                 onClick={setActiveTab} 
               />
               <TabButton 
                 id={AppTab.HOMEWORK} 
                 active={activeTab === AppTab.HOMEWORK} 
                 label="Homework" 
                 icon={<BookOpen size={24} />} 
                 onClick={setActiveTab} 
               />
               <TabButton 
                 id={AppTab.QUIZ} 
                 active={activeTab === AppTab.QUIZ} 
                 label="Quiz" 
                 icon={<LayoutDashboard size={24} />} 
                 onClick={setActiveTab} 
               />
               <TabButton 
                 id={AppTab.PLANNER} 
                 active={activeTab === AppTab.PLANNER} 
                 label="Planner" 
                 icon={<CalendarClock size={24} />} 
                 onClick={setActiveTab} 
               />
               <TabButton 
                 id={AppTab.SPACE_COACH} 
                 active={activeTab === AppTab.SPACE_COACH} 
                 label="Coach" 
                 icon={<BrainCircuit size={24} />} 
                 onClick={setActiveTab} 
               />
             </div>
          </nav>

          {/* Main Content Area */}
          <main className="flex-1 bg-transparent overflow-hidden h-full rounded-2xl relative">
            {renderContent()}
          </main>
        </div>

      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <SchoolProvider>
      <AppContent />
    </SchoolProvider>
  );
};

export default App;
