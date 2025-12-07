import type { Timestamp } from 'firebase/firestore';

export interface QuizSettings {
  id?: string;
  duration: number; // in minutes
  totalQuestions: number;
}

export interface Question {
  id?: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  score: number;
}

export interface Result {
  id?: string;
  studentId: string;
  score: number;
  totalPossibleScore: number;
  timestamp: Timestamp;
}
