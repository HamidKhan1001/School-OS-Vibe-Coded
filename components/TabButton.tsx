import React from 'react';
import { AppTab } from '../types';

interface TabButtonProps {
  id: AppTab;
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: (id: AppTab) => void;
}

export const TabButton: React.FC<TabButtonProps> = ({ id, active, label, icon, onClick }) => {
  return (
    <button
      onClick={() => onClick(id)}
      className={`
        flex flex-col items-center justify-center p-3 rounded-xl transition-all duration-200
        ${active 
          ? 'bg-primary text-white shadow-lg scale-105' 
          : 'bg-white text-secondary hover:bg-slate-100 hover:text-slate-900 shadow-sm'}
        border border-transparent ${!active && 'border-slate-100'}
        w-full h-24 md:h-auto md:py-4
      `}
    >
      <div className={`mb-2 ${active ? 'text-white' : 'text-current'}`}>
        {icon}
      </div>
      <span className="text-xs md:text-sm font-semibold text-center leading-tight">{label}</span>
    </button>
  );
};
