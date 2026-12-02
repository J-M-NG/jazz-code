import React, { createContext, useContext, useEffect, useReducer } from 'react';
import type {
  LessonStatus,
  ReviewScheduleItem,
  ThemePreference,
  UserProgress,
} from '../types/progress';
import { applyActivityStreak, getLocalDateString } from './gamification';
import {
  addDaysToDateString,
  clearFutureVersionGuard,
  DEFAULT_PROGRESS,
  LEITNER_INTERVALS_DAYS,
  loadProgress,
  saveProgress,
  shuffleDailyIds,
} from './storage';

export type AnswerSource = 'lesson' | 'daily' | 'daily-practice' | 'review';

export type ProgressAction =
  | {
      type: 'COMPLETE_LESSON';
      lessonId: string;
      xpReward: number;
      hadMisses?: boolean;
      now?: Date;
    }
  | {
      type: 'RECORD_ANSWER';
      questionId: string;
      isCorrect: boolean;
      source: AnswerSource;
      today?: string;
    }
  | { type: 'SET_THEME'; theme: ThemePreference }
  | { type: 'CYCLE_THEME' }
  | { type: 'IMPORT_PROGRESS'; progress: UserProgress }
  | { type: 'RESET_PROGRESS' };

function nextTheme(current: ThemePreference): ThemePreference {
  if (current === 'system') return 'light';
  if (current === 'light') return 'dark';
  return 'system';
}

export function advanceLeitnerReview(
  schedule: Record<string, ReviewScheduleItem>,
  questionId: string,
  isCorrect: boolean,
  today: string = getLocalDateString()
): Record<string, ReviewScheduleItem> {
  const next = { ...schedule };
  if (!isCorrect) {
    next[questionId] = {
      box: 1,
      dueAt: addDaysToDateString(today, LEITNER_INTERVALS_DAYS[1]),
    };
    return next;
  }

  const existing = schedule[questionId];
  if (!existing) {
    return next;
  }

  if (existing.box === 4) {
    delete next[questionId];
    return next;
  }

  const nextBox = (existing.box + 1) as 2 | 3 | 4;
  next[questionId] = {
    box: nextBox,
    dueAt: addDaysToDateString(today, LEITNER_INTERVALS_DAYS[nextBox]),
  };
  return next;
}

export function getDueReviewIds(
  reviewSchedule: Record<string, ReviewScheduleItem>,
  today: string = getLocalDateString()
): string[] {
  return Object.entries(reviewSchedule)
    .filter(([, item]) => {
      const dueDate = /^\d{4}-\d{2}-\d{2}$/.test(item.dueAt)
        ? item.dueAt
        : getLocalDateString(new Date(item.dueAt));
      return dueDate <= today;
    })
    .sort(([idA, a], [idB, b]) => {
      const dateCmp = a.dueAt.localeCompare(b.dueAt);
      if (dateCmp !== 0) return dateCmp;
      if (a.box !== b.box) return a.box - b.box;
      return idA.localeCompare(idB);
    })
    .map(([id]) => id);
}

export function computeLessonCompletion(
  state: UserProgress,
  lessonId: string,
  xpReward: number,
  now: Date = new Date(),
  hadMisses: boolean = false
): {
  nextState: UserProgress;
  earnedXp: number;
  streakBonusXp: number;
  alreadyCompleted: boolean;
} {
  const alreadyCompleted = state.completedLessonIds.includes(lessonId);
  const earnedXp = alreadyCompleted ? 0 : xpReward;
  const streak = applyActivityStreak(state, now);
  const existingStatus = state.lessonStatus[lessonId];
  const nextStatus: LessonStatus = hadMisses
    ? existingStatus === 'mastered'
      ? 'mastered'
      : 'read'
    : 'mastered';

  const nextState: UserProgress = {
    ...state,
    xp: state.xp + earnedXp + streak.streakBonusXp,
    streakCount: streak.streakCount,
    longestStreak: streak.longestStreak,
    lastActivityDate: streak.lastActivityDate,
    completedLessonIds: alreadyCompleted
      ? state.completedLessonIds
      : [...state.completedLessonIds, lessonId],
    lessonStatus: {
      ...state.lessonStatus,
      [lessonId]: nextStatus,
    },
  };

  return {
    nextState,
    earnedXp,
    streakBonusXp: streak.streakBonusXp,
    alreadyCompleted,
  };
}

export function progressReducer(state: UserProgress, action: ProgressAction): UserProgress {
  switch (action.type) {
    case 'COMPLETE_LESSON':
      return computeLessonCompletion(
        state,
        action.lessonId,
        action.xpReward,
        action.now,
        action.hadMisses
      ).nextState;

    case 'RECORD_ANSWER': {
      const nextTotalAnswered = state.totalAnswered + 1;
      const nextTotalCorrect = state.totalCorrect + (action.isCorrect ? 1 : 0);
      const nextMissedQueue = { ...state.missedQueue };
      const today = action.today ?? getLocalDateString();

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

      const nextReviewSchedule =
        !action.isCorrect || action.source === 'review'
          ? advanceLeitnerReview(state.reviewSchedule, action.questionId, action.isCorrect, today)
          : state.reviewSchedule;

      let nextDailyOrder = state.dailyOrder;
      let nextDailyIndex = state.dailyIndex;
      if (action.source === 'daily') {
        const candidateIndex = state.dailyIndex + 1;
        if (state.dailyOrder.length === 0 || candidateIndex >= state.dailyOrder.length) {
          nextDailyOrder = shuffleDailyIds();
          nextDailyIndex = 0;
        } else {
          nextDailyIndex = candidateIndex;
        }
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
        reviewSchedule: nextReviewSchedule,
        dailyOrder: nextDailyOrder,
        dailyIndex: nextDailyIndex,
        totalAnswered: nextTotalAnswered,
        totalCorrect: nextTotalCorrect,
      };
    }

    case 'SET_THEME':
      return {
        ...state,
        theme: action.theme,
      };

    case 'CYCLE_THEME':
      return {
        ...state,
        theme: nextTheme(state.theme),
      };

    case 'IMPORT_PROGRESS':
      return action.progress;

    case 'RESET_PROGRESS':
      return {
        ...DEFAULT_PROGRESS,
        completedLessonIds: [],
        dailyCompletedDates: [],
        missedQueue: {},
        lessonStatus: {},
        reviewSchedule: {},
        dailyOrder: shuffleDailyIds(),
        dailyIndex: 0,
        theme: state.theme,
      };

    default:
      return state;
  }
}

interface ProgressContextValue {
  progress: UserProgress;
  completeLesson: (
    lessonId: string,
    xpReward: number,
    hadMisses?: boolean
  ) => {
    earnedXp: number;
    streakBonusXp: number;
    alreadyCompleted: boolean;
  };
  recordAnswer: (questionId: string, isCorrect: boolean, source: AnswerSource) => void;
  setTheme: (theme: ThemePreference) => void;
  cycleTheme: () => void;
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
    if (progress.theme === 'system') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', progress.theme);
    }
  }, [progress.theme]);

  const completeLesson = (lessonId: string, xpReward: number, hadMisses?: boolean) => {
    const now = new Date();
    const { earnedXp, streakBonusXp, alreadyCompleted } = computeLessonCompletion(
      progress,
      lessonId,
      xpReward,
      now,
      hadMisses
    );
    dispatch({ type: 'COMPLETE_LESSON', lessonId, xpReward, hadMisses, now });
    return {
      earnedXp,
      streakBonusXp,
      alreadyCompleted,
    };
  };

  const recordAnswer = (questionId: string, isCorrect: boolean, source: AnswerSource) => {
    dispatch({ type: 'RECORD_ANSWER', questionId, isCorrect, source });
  };

  const setTheme = (theme: ThemePreference) => dispatch({ type: 'SET_THEME', theme });
  const cycleTheme = () => dispatch({ type: 'CYCLE_THEME' });
  const importProgress = (next: UserProgress) =>
    dispatch({ type: 'IMPORT_PROGRESS', progress: next });
  const resetProgress = () => {
    clearFutureVersionGuard();
    dispatch({ type: 'RESET_PROGRESS' });
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        completeLesson,
        recordAnswer,
        setTheme,
        cycleTheme,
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
