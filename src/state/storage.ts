import type { MissedQuestionRecord, ThemePreference, UserProgress } from '../types/progress';

export const STORAGE_KEY = 'jazz_code_progress_v1';
export const CURRENT_VERSION = 1;

let skipSaveDueToFutureVersion = false;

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

function createDefaultProgress(): UserProgress {
  return {
    ...DEFAULT_PROGRESS,
    completedLessonIds: [],
    dailyCompletedDates: [],
    missedQueue: {},
  };
}

function sanitizeTheme(raw: unknown): ThemePreference {
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'system';
}

function sanitizeNonNegInt(raw: unknown, fallback = 0): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback;
  return Math.max(0, Math.floor(raw));
}

function sanitizeStringArray(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === 'string');
}

function sanitizeMissedQueue(raw: unknown): Record<string, MissedQuestionRecord> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, MissedQuestionRecord> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const record = entry as Record<string, unknown>;
    if (
      typeof record.questionId === 'string' &&
      typeof record.wrongCount === 'number' &&
      Number.isFinite(record.wrongCount) &&
      record.wrongCount >= 1 &&
      typeof record.lastMissedAt === 'string' &&
      !Number.isNaN(Date.parse(record.lastMissedAt))
    ) {
      result[key] = {
        questionId: record.questionId,
        wrongCount: record.wrongCount,
        lastMissedAt: record.lastMissedAt,
      };
    }
  }
  return result;
}

export function sanitize(raw: Record<string, unknown>): UserProgress {
  return {
    version: 1,
    xp: sanitizeNonNegInt(raw.xp, DEFAULT_PROGRESS.xp),
    streakCount: sanitizeNonNegInt(raw.streakCount, DEFAULT_PROGRESS.streakCount),
    longestStreak: sanitizeNonNegInt(raw.longestStreak, DEFAULT_PROGRESS.longestStreak),
    lastActivityDate: typeof raw.lastActivityDate === 'string' ? raw.lastActivityDate : null,
    completedLessonIds: sanitizeStringArray(raw.completedLessonIds),
    dailyCompletedDates: sanitizeStringArray(raw.dailyCompletedDates),
    missedQueue: sanitizeMissedQueue(raw.missedQueue),
    totalAnswered: sanitizeNonNegInt(raw.totalAnswered, DEFAULT_PROGRESS.totalAnswered),
    totalCorrect: sanitizeNonNegInt(raw.totalCorrect, DEFAULT_PROGRESS.totalCorrect),
    jumpAnywhereEnabled:
      typeof raw.jumpAnywhereEnabled === 'boolean'
        ? raw.jumpAnywhereEnabled
        : DEFAULT_PROGRESS.jumpAnywhereEnabled,
    theme: sanitizeTheme(raw.theme),
  };
}

export function clearFutureVersionGuard(): void {
  skipSaveDueToFutureVersion = false;
}

export function loadProgress(): UserProgress {
  skipSaveDueToFutureVersion = false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createDefaultProgress();
    }
    const record = parsed as Record<string, unknown>;
    if (typeof record.version !== 'number' || !Number.isFinite(record.version)) {
      return createDefaultProgress();
    }
    if (record.version > CURRENT_VERSION) {
      skipSaveDueToFutureVersion = true;
      return createDefaultProgress();
    }
    if (record.version !== CURRENT_VERSION) {
      return createDefaultProgress();
    }
    return sanitize(record);
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (skipSaveDueToFutureVersion) return;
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
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Backup file does not contain a valid JSON object.' };
    }
    const record = parsed as Record<string, unknown>;
    if (
      typeof record.version === 'number' &&
      Number.isFinite(record.version) &&
      record.version > CURRENT_VERSION
    ) {
      return { ok: false, error: 'This backup was made by a newer version of Jazz Code.' };
    }
    if (record.version !== CURRENT_VERSION) {
      return { ok: false, error: 'Unsupported backup version. Expected version 1.' };
    }
    if (
      typeof record.xp !== 'number' ||
      !Number.isFinite(record.xp) ||
      !Array.isArray(record.completedLessonIds)
    ) {
      return { ok: false, error: 'Backup file is missing required Jazz Code progress fields.' };
    }

    skipSaveDueToFutureVersion = false;
    return { ok: true, progress: sanitize(record) };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON. Make sure you selected a valid Jazz Code backup.',
    };
  }
}
