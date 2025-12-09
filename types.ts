export enum AppTab {
  DASHBOARD = 'dashboard',
  HOMEWORK = 'homework',
  QUIZ = 'quiz',
  PLANNER = 'planner',
  SPACE_COACH = 'space_coach',
}

export enum Subject {
  MATH = 'Math',
  PHYSICS = 'Physics',
  CHEMISTRY = 'Chemistry',
  BIOLOGY = 'Biology',
  HISTORY = 'History',
  LITERATURE = 'Literature',
  OTHER = 'Other',
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  EXAM_MODE = 'Exam Mode',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  transcription?: string;
}

export interface StudySpaceAnalysis {
  score: number;
  goodPoints: string[];
  improvements: string[];
  motivation: string;
}

// Gamification & History
export interface UserProfile {
  xp: number;
  level: number;
  commonSubjects: Record<string, number>;
  studyHoursLogged: number;
  detectedGradeLevel?: string;
  detectedCurriculum?: string;
}

export interface HistoryItem {
  id: string;
  type: 'homework' | 'quiz' | 'plan' | 'space';
  title: string;
  timestamp: number;
  details?: string;
}
