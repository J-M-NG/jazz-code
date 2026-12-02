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

export type LessonStatus = 'read' | 'mastered';

export interface ReviewScheduleItem {
  box: 1 | 2 | 3 | 4;
  dueAt: string;
}

export interface UserProgress {
  version: 1 | 2;
  xp: number;
  streakCount: number;
  longestStreak: number;
  lastActivityDate: string | null;
  completedLessonIds: string[];
  dailyCompletedDates: string[];
  missedQueue: Record<string, MissedQuestionRecord>;
  lessonStatus: Record<string, LessonStatus>;
  reviewSchedule: Record<string, ReviewScheduleItem>;
  dailyOrder: string[];
  dailyIndex: number;
  totalAnswered: number;
  totalCorrect: number;
  jumpAnywhereEnabled: boolean;
  theme: ThemePreference;
}
