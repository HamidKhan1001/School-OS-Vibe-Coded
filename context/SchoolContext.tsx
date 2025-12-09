import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, HistoryItem } from '../types';

interface SchoolContextType {
  profile: UserProfile;
  history: HistoryItem[];
  addXP: (amount: number) => void;
  addToHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  updateStats: (subject?: string, hours?: number) => void;
  setDetectedProfile: (grade: string, curriculum: string) => void;
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>({
    xp: 0,
    level: 1,
    commonSubjects: {},
    studyHoursLogged: 0,
  });

  const [history, setHistory] = useState<HistoryItem[]>([]);

  const addXP = (amount: number) => {
    setProfile(prev => {
      const newXP = prev.xp + amount;
      const newLevel = Math.floor(newXP / 100) + 1;
      return { ...prev, xp: newXP, level: newLevel };
    });
  };

  const addToHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    const newItem: HistoryItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
    };
    setHistory(prev => [newItem, ...prev].slice(0, 50)); // Keep last 50
  };

  const updateStats = (subject?: string, hours?: number) => {
    setProfile(prev => {
      const newSubjects = { ...prev.commonSubjects };
      if (subject) {
        newSubjects[subject] = (newSubjects[subject] || 0) + 1;
      }
      return {
        ...prev,
        commonSubjects: newSubjects,
        studyHoursLogged: prev.studyHoursLogged + (hours || 0),
      };
    });
  };

  const setDetectedProfile = (grade: string, curriculum: string) => {
    setProfile(prev => ({
      ...prev,
      detectedGradeLevel: grade,
      detectedCurriculum: curriculum
    }));
  };

  return (
    <SchoolContext.Provider value={{ profile, history, addXP, addToHistory, updateStats, setDetectedProfile }}>
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) throw new Error("useSchool must be used within a SchoolProvider");
  return context;
};
