import React, { createContext, useContext, useEffect, useReducer } from 'react';
import type { UserProgress } from '../types/progress';
import { applyActivityStreak, getLocalDateString } from './gamification';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './storage';

export type AnswerSource = 'lesson' | 'daily' | 'daily-practice' | 'review';

type ProgressAction =
  | {
      type: 'COMPLETE_LESSON';
      lessonId: string;
      xpReward: number;
    }
  | {
      type: 'RECORD_ANSWER';
      questionId: string;
      isCorrect: boolean;
      source: AnswerSource;
    }
  | { type: 'TOGGLE_JUMP_ANYWHERE' }
  | { type: 'TOGGLE_THEME' }
  | { type: 'IMPORT_PROGRESS'; progress: UserProgress }
  | { type: 'RESET_PROGRESS' };

function progressReducer(state: UserProgress, action: ProgressAction): UserProgress {
  switch (action.type) {
    case 'COMPLETE_LESSON': {
      const alreadyCompleted = state.completedLessonIds.includes(action.lessonId);
      const earnedXp = alreadyCompleted ? 0 : action.xpReward;
      const streak = applyActivityStreak(state);

      return {
        ...state,
        xp: state.xp + earnedXp + streak.streakBonusXp,
        streakCount: streak.streakCount,
        longestStreak: streak.longestStreak,
        lastActivityDate: streak.lastActivityDate,
        completedLessonIds: alreadyCompleted
          ? state.completedLessonIds
          : [...state.completedLessonIds, action.lessonId],
      };
    }

    case 'RECORD_ANSWER': {
      const nextTotalAnswered = state.totalAnswered + 1;
      const nextTotalCorrect = state.totalCorrect + (action.isCorrect ? 1 : 0);
      const nextMissedQueue = { ...state.missedQueue };

      if (!action.isCorrect) {
        const existing = nextMissedQueue[action.questionId];
        nextMissedQueue[action.questionId] = {
          questionId: action.questionId,
          wrongCount: existing ? existing.wrongCount + 1 : 1,
          lastMissedAt: new Date().toISOString(),
        };
      } else if (action.source === 'review') {
        delete nextMissedQueue[action.questionId];
      }

      let xpGain = 0;
      let nextDailyDates = state.dailyCompletedDates;
      let streakUpdate: Pick<
        UserProgress,
        'streakCount' | 'longestStreak' | 'lastActivityDate'
      > & { streakBonusXp: number } = {
        streakCount: state.streakCount,
        longestStreak: state.longestStreak,
        lastActivityDate: state.lastActivityDate,
        streakBonusXp: 0,
      };

      if (action.source === 'daily') {
        const today = getLocalDateString();
        const alreadyDoneToday = state.dailyCompletedDates.includes(today);
        if (!alreadyDoneToday) {
          xpGain += action.isCorrect ? 20 : 5;
          nextDailyDates = [...state.dailyCompletedDates, today];
          streakUpdate = applyActivityStreak(state);
        }
      } else if (action.source === 'review' && action.isCorrect) {
        xpGain += 10;
        streakUpdate = applyActivityStreak(state);
      }

      return {
        ...state,
        xp: state.xp + xpGain + streakUpdate.streakBonusXp,
        streakCount: streakUpdate.streakCount,
        longestStreak: streakUpdate.longestStreak,
        lastActivityDate: streakUpdate.lastActivityDate,
        dailyCompletedDates: nextDailyDates,
        missedQueue: nextMissedQueue,
        totalAnswered: nextTotalAnswered,
        totalCorrect: nextTotalCorrect,
      };
    }

    case 'TOGGLE_JUMP_ANYWHERE':
      return {
        ...state,
        jumpAnywhereEnabled: !state.jumpAnywhereEnabled,
      };

    case 'TOGGLE_THEME':
      return {
        ...state,
        theme: state.theme === 'dark' ? 'light' : 'dark',
      };

    case 'IMPORT_PROGRESS':
      return action.progress;

    case 'RESET_PROGRESS':
      return {
        ...DEFAULT_PROGRESS,
        theme: state.theme,
      };

    default:
      return state;
  }
}

interface ProgressContextValue {
  progress: UserProgress;
  completeLesson: (lessonId: string, xpReward: number) => {
    earnedXp: number;
    streakBonusXp: number;
    alreadyCompleted: boolean;
  };
  recordAnswer: (questionId: string, isCorrect: boolean, source: AnswerSource) => void;
  toggleJumpAnywhere: () => void;
  toggleTheme: () => void;
  importProgress: (progress: UserProgress) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, dispatch] = useReducer(progressReducer, undefined, loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', progress.theme);
  }, [progress.theme]);

  const completeLesson = (lessonId: string, xpReward: number) => {
    const alreadyCompleted = progress.completedLessonIds.includes(lessonId);
    const streak = applyActivityStreak(progress);
    const earnedXp = alreadyCompleted ? 0 : xpReward;
    dispatch({ type: 'COMPLETE_LESSON', lessonId, xpReward });
    return {
      earnedXp,
      streakBonusXp: streak.streakBonusXp,
      alreadyCompleted,
    };
  };

  const recordAnswer = (questionId: string, isCorrect: boolean, source: AnswerSource) => {
    dispatch({ type: 'RECORD_ANSWER', questionId, isCorrect, source });
  };

  const toggleJumpAnywhere = () => dispatch({ type: 'TOGGLE_JUMP_ANYWHERE' });
  const toggleTheme = () => dispatch({ type: 'TOGGLE_THEME' });
  const importProgress = (next: UserProgress) =>
    dispatch({ type: 'IMPORT_PROGRESS', progress: next });
  const resetProgress = () => dispatch({ type: 'RESET_PROGRESS' });

  return (
    <ProgressContext.Provider
      value={{
        progress,
        completeLesson,
        recordAnswer,
        toggleJumpAnywhere,
        toggleTheme,
        importProgress,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
