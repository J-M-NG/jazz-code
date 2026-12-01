export interface MissedQuestionRecord {
  questionId: string;
  wrongCount: number;
  lastMissedAt: string;
}

export interface Rank {
  level: number;
  title: string;
  minXp: number;
  description: string;
}

export type ThemePreference = 'system' | 'light' | 'dark';

export interface UserProgress {
  version: 1;
  xp: number;
  streakCount: number;
  longestStreak: number;
  lastActivityDate: string | null;
  completedLessonIds: string[];
  dailyCompletedDates: string[];
  missedQueue: Record<string, MissedQuestionRecord>;
  totalAnswered: number;
  totalCorrect: number;
  jumpAnywhereEnabled: boolean;
  theme: ThemePreference;
}
