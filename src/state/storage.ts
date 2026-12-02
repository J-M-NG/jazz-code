import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import type {
  LessonStatus,
  MissedQuestionRecord,
  ReviewScheduleItem,
  ThemePreference,
  UserProgress,
} from '../types/progress';
import { getLocalDateString } from './gamification';

export const STORAGE_KEY = 'jazz_code_progress_v1';
export const CURRENT_VERSION = 2;

export const LEITNER_INTERVALS_DAYS: Record<1 | 2 | 3 | 4, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 21,
};

export function addDaysToDateString(dateStr: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return getLocalDateString(new Date(year, month - 1, day + days));
  }
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    parsed.setDate(parsed.getDate() + days);
    return getLocalDateString(parsed);
  }
  const fallback = new Date();
  fallback.setDate(fallback.getDate() + days);
  return getLocalDateString(fallback);
}

export function shuffleDailyIds(ids?: string[]): string[] {
  const copy = [...(ids ?? DAILY_QUESTIONS.map((q) => q.id))];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

let skipSaveDueToFutureVersion = false;

export const DEFAULT_PROGRESS: UserProgress = {
  version: 2,
  xp: 0,
  streakCount: 0,
  longestStreak: 0,
  lastActivityDate: null,
  completedLessonIds: [],
  dailyCompletedDates: [],
  missedQueue: {},
  lessonStatus: {},
  reviewSchedule: {},
  dailyOrder: DAILY_QUESTIONS.map((q) => q.id),
  dailyIndex: 0,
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
    lessonStatus: {},
    reviewSchedule: {},
    dailyOrder: [...DEFAULT_PROGRESS.dailyOrder],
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

function sanitizeLessonStatus(raw: unknown): Record<string, LessonStatus> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, LessonStatus> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (value === 'read' || value === 'mastered') {
      result[key] = value;
    }
  }
  return result;
}

function isValidDueDate(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(year, month - 1, day);
    return (
      parsed.getFullYear() === year &&
      parsed.getMonth() === month - 1 &&
      parsed.getDate() === day
    );
  }
  return !Number.isNaN(Date.parse(value));
}

function sanitizeReviewSchedule(raw: unknown): Record<string, ReviewScheduleItem> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const result: Record<string, ReviewScheduleItem> = {};
  for (const [key, entry] of Object.entries(raw)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const record = entry as Record<string, unknown>;
    if (
      (record.box === 1 || record.box === 2 || record.box === 3 || record.box === 4) &&
      isValidDueDate(record.dueAt)
    ) {
      result[key] = {
        box: record.box,
        dueAt: record.dueAt,
      };
    }
  }
  return result;
}

export function migrate(
  raw: Record<string, unknown>,
  today: string = getLocalDateString()
): Record<string, unknown> {
  if (raw.version !== 1) {
    return { ...raw };
  }

  const lessonStatus: Record<string, LessonStatus> = {};
  if (Array.isArray(raw.completedLessonIds)) {
    for (const id of raw.completedLessonIds) {
      if (typeof id !== 'string') continue;
      if (id === '__proto__' || id === 'constructor' || id === 'prototype') continue;
      lessonStatus[id] = 'mastered';
    }
  }

  const reviewSchedule: Record<string, ReviewScheduleItem> = {};
  if (raw.missedQueue && typeof raw.missedQueue === 'object' && !Array.isArray(raw.missedQueue)) {
    for (const id of Object.keys(raw.missedQueue)) {
      if (id === '__proto__' || id === 'constructor' || id === 'prototype') continue;
      reviewSchedule[id] = { box: 1, dueAt: today };
    }
  }

  return {
    ...raw,
    version: 2,
    lessonStatus,
    reviewSchedule,
  };
}

export function sanitize(raw: Record<string, unknown>): UserProgress {
  const sanitizedDailyOrder = sanitizeStringArray(raw.dailyOrder);
  return {
    version: 2,
    xp: sanitizeNonNegInt(raw.xp, DEFAULT_PROGRESS.xp),
    streakCount: sanitizeNonNegInt(raw.streakCount, DEFAULT_PROGRESS.streakCount),
    longestStreak: sanitizeNonNegInt(raw.longestStreak, DEFAULT_PROGRESS.longestStreak),
    lastActivityDate: typeof raw.lastActivityDate === 'string' ? raw.lastActivityDate : null,
    completedLessonIds: sanitizeStringArray(raw.completedLessonIds),
    dailyCompletedDates: sanitizeStringArray(raw.dailyCompletedDates),
    missedQueue: sanitizeMissedQueue(raw.missedQueue),
    lessonStatus: sanitizeLessonStatus(raw.lessonStatus),
    reviewSchedule: sanitizeReviewSchedule(raw.reviewSchedule),
    dailyOrder: sanitizedDailyOrder.length > 0 ? sanitizedDailyOrder : shuffleDailyIds(),
    dailyIndex: sanitizeNonNegInt(raw.dailyIndex, DEFAULT_PROGRESS.dailyIndex),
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
    if (record.version !== 1 && record.version !== CURRENT_VERSION) {
      return createDefaultProgress();
    }
    return sanitize(migrate(record));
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
    if (record.version !== 1 && record.version !== CURRENT_VERSION) {
      return { ok: false, error: 'Unsupported backup version. Expected version 1 or 2.' };
    }
    const hasLessonsField =
      Array.isArray(record.completedLessonIds) ||
      (record.lessonStatus !== null &&
        typeof record.lessonStatus === 'object' &&
        !Array.isArray(record.lessonStatus));
    if (typeof record.xp !== 'number' || !Number.isFinite(record.xp) || !hasLessonsField) {
      return { ok: false, error: 'Backup file is missing required Jazz Code progress fields.' };
    }

    skipSaveDueToFutureVersion = false;
    return { ok: true, progress: sanitize(migrate(record)) };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON. Make sure you selected a valid Jazz Code backup.',
    };
  }
}
