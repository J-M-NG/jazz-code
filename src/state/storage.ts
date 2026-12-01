import type { ThemePreference, UserProgress } from '../types/progress';

export const STORAGE_KEY = 'jazz_code_progress_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  version: 1,
  xp: 0,
  streakCount: 0,
  longestStreak: 0,
  lastActivityDate: null,
  completedLessonIds: [],
  dailyCompletedDates: [],
  missedQueue: {},
  totalAnswered: 0,
  totalCorrect: 0,
  jumpAnywhereEnabled: true,
  theme: 'system',
};

function sanitizeTheme(raw: unknown): ThemePreference {
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'system';
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      return { ...DEFAULT_PROGRESS };
    }
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds.filter((id): id is string => typeof id === 'string')
        : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates.filter((d): d is string => typeof d === 'string')
        : [],
      missedQueue:
        parsed.missedQueue && typeof parsed.missedQueue === 'object'
          ? parsed.missedQueue
          : {},
      jumpAnywhereEnabled:
        typeof parsed.jumpAnywhereEnabled === 'boolean' ? parsed.jumpAnywhereEnabled : true,
      theme: sanitizeTheme(parsed.theme),
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgress(
  rawJson: string
): { ok: true; progress: UserProgress } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file does not contain a valid JSON object.' };
    }
    if (parsed.version !== 1) {
      return { ok: false, error: 'Unsupported backup version. Expected version 1.' };
    }
    if (typeof parsed.xp !== 'number' || !Array.isArray(parsed.completedLessonIds)) {
      return { ok: false, error: 'Backup file is missing required Jazz Code progress fields.' };
    }

    const sanitized: UserProgress = {
      ...DEFAULT_PROGRESS,
      ...parsed,
      xp: Math.max(0, Math.floor(parsed.xp)),
      streakCount:
        typeof parsed.streakCount === 'number' ? Math.max(0, Math.floor(parsed.streakCount)) : 0,
      longestStreak:
        typeof parsed.longestStreak === 'number'
          ? Math.max(0, Math.floor(parsed.longestStreak))
          : 0,
      lastActivityDate: typeof parsed.lastActivityDate === 'string' ? parsed.lastActivityDate : null,
      completedLessonIds: parsed.completedLessonIds.filter((x): x is string => typeof x === 'string'),
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates)
        ? parsed.dailyCompletedDates.filter((x): x is string => typeof x === 'string')
        : [],
      missedQueue:
        parsed.missedQueue && typeof parsed.missedQueue === 'object' ? parsed.missedQueue : {},
      totalAnswered: typeof parsed.totalAnswered === 'number' ? Math.max(0, parsed.totalAnswered) : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? Math.max(0, parsed.totalCorrect) : 0,
      jumpAnywhereEnabled:
        typeof parsed.jumpAnywhereEnabled === 'boolean' ? parsed.jumpAnywhereEnabled : true,
      theme: sanitizeTheme(parsed.theme),
    };

    return { ok: true, progress: sanitized };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON. Make sure you selected a valid Jazz Code backup.',
    };
  }
}
