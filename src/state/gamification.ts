import { RANKS } from '../data/ranks';
import type { Rank, UserProgress } from '../types/progress';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getYesterdayDateString(date: Date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateString(copy);
}

export function applyActivityStreak(
  progress: UserProgress,
  now: Date = new Date()
): {
  streakCount: number;
  longestStreak: number;
  lastActivityDate: string;
  streakBonusXp: number;
} {
  const today = getLocalDateString(now);
  const yesterday = getYesterdayDateString(now);

  if (progress.lastActivityDate === today) {
    return {
      streakCount: Math.max(1, progress.streakCount),
      longestStreak: Math.max(progress.longestStreak, Math.max(1, progress.streakCount)),
      lastActivityDate: today,
      streakBonusXp: 0,
    };
  }

  let nextStreak = 1;
  let streakBonusXp = 0;

  if (progress.lastActivityDate === yesterday) {
    nextStreak = progress.streakCount + 1;
    streakBonusXp = 5;
  }

  return {
    streakCount: nextStreak,
    longestStreak: Math.max(progress.longestStreak, nextStreak),
    lastActivityDate: today,
    streakBonusXp,
  };
}

export function getRankInfo(xp: number): {
  currentRank: Rank;
  nextRank: Rank | null;
  progressPercent: number;
  xpToNext: number;
} {
  let currentRank = RANKS[0];
  let nextRank: Rank | null = RANKS[1] ?? null;

  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      currentRank = RANKS[i];
      nextRank = RANKS[i + 1] ?? null;
    }
  }

  if (!nextRank) {
    return {
      currentRank,
      nextRank: null,
      progressPercent: 100,
      xpToNext: 0,
    };
  }

  const span = nextRank.minXp - currentRank.minXp;
  const gained = xp - currentRank.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
  const xpToNext = Math.max(0, nextRank.minXp - xp);

  return {
    currentRank,
    nextRank,
    progressPercent,
    xpToNext,
  };
}

export function hashDateString(dateStr: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateStr.length; i++) {
    hash ^= dateStr.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
