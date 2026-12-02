import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import {
  advanceLeitnerReview,
  computeLessonCompletion,
  getDueReviewIds,
  progressReducer,
} from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';
import {
  CURRENT_VERSION,
  DEFAULT_PROGRESS,
  LEITNER_INTERVALS_DAYS,
  STORAGE_KEY,
  addDaysToDateString,
  clearFutureVersionGuard,
  exportProgressJson,
  loadProgress,
  migrate,
  parseImportedProgress,
  sanitize,
  saveProgress,
} from '../state/storage';
import type { UserProgress } from '../types/progress';

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
}

describe('storage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createMemoryStorage());
    clearFutureVersionGuard();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('round-trips a valid v2 UserProgress through saveProgress/loadProgress and export/import', () => {
    const sample: UserProgress = {
      version: 2,
      xp: 350,
      streakCount: 5,
      longestStreak: 9,
      lastActivityDate: '2026-12-01',
      completedLessonIds: ['u1-l1', 'u1-l2'],
      dailyCompletedDates: ['2026-11-30', '2026-12-01'],
      missedQueue: {
        'q-1': {
          questionId: 'q-1',
          wrongCount: 2,
          lastMissedAt: '2026-12-01T10:15:00.000Z',
        },
      },
      lessonStatus: {
        'u1-l1': 'mastered',
        'u1-l2': 'read',
      },
      reviewSchedule: {
        'q-1': { box: 2, dueAt: '2026-12-04' },
      },
      dailyOrder: ['dq-03', 'dq-01', 'dq-02'],
      dailyIndex: 1,
      totalAnswered: 12,
      totalCorrect: 10,
      jumpAnywhereEnabled: false,
      theme: 'dark',
    };

    saveProgress(sample);
    expect(loadProgress()).toEqual(sample);

    const exported = exportProgressJson(sample);
    const imported = parseImportedProgress(exported);
    expect(imported).toEqual({ ok: true, progress: sample });
  });

  it('drops malformed missedQueue and v2 records while keeping valid ones', () => {
    const raw = {
      version: 2,
      xp: 40,
      completedLessonIds: ['u1-l1', 123, null],
      dailyCompletedDates: ['2026-12-01', false],
      missedQueue: {
        valid: {
          questionId: 'valid',
          wrongCount: 1,
          lastMissedAt: '2026-12-01T00:00:00.000Z',
        },
        badDate: {
          questionId: 'badDate',
          wrongCount: 2,
          lastMissedAt: 'not-a-real-date',
        },
        numericDate: {
          questionId: 'numericDate',
          wrongCount: 2,
          lastMissedAt: 5,
        },
        zeroWrong: {
          questionId: 'zeroWrong',
          wrongCount: 0,
          lastMissedAt: '2026-12-01T00:00:00.000Z',
        },
        nanWrong: {
          questionId: 'nanWrong',
          wrongCount: Number.NaN,
          lastMissedAt: '2026-12-01T00:00:00.000Z',
        },
        missingId: {
          wrongCount: 3,
          lastMissedAt: '2026-12-01T00:00:00.000Z',
        },
        notAnObject: 'bad',
      },
      lessonStatus: {
        'u1-l1': 'read',
        'u1-l2': 'mastered',
        'u1-l3': 'invalid-status',
      },
      reviewSchedule: {
        'q-ok': { box: 3, dueAt: '2026-12-10' },
        'q-bad-box': { box: 5, dueAt: '2026-12-10' },
        'q-bad-date': { box: 1, dueAt: '2026-02-30' },
      },
      dailyOrder: [],
      dailyIndex: -4,
      theme: 'neon',
      jumpAnywhereEnabled: 'nope',
      xpExtra: 'ignored',
    };

    const sanitized = sanitize(raw);
    expect(sanitized.version).toBe(2);
    expect(sanitized.completedLessonIds).toEqual(['u1-l1']);
    expect(sanitized.dailyCompletedDates).toEqual(['2026-12-01']);
    expect(sanitized.theme).toBe('system');
    expect(sanitized.jumpAnywhereEnabled).toBe(true);
    expect(sanitized.missedQueue).toEqual({
      valid: {
        questionId: 'valid',
        wrongCount: 1,
        lastMissedAt: '2026-12-01T00:00:00.000Z',
      },
    });
    expect(sanitized.lessonStatus).toEqual({
      'u1-l1': 'read',
      'u1-l2': 'mastered',
    });
    expect(sanitized.reviewSchedule).toEqual({
      'q-ok': { box: 3, dueAt: '2026-12-10' },
    });
    expect(sanitized.dailyOrder).toHaveLength(DAILY_QUESTIONS.length);
    expect(new Set(sanitized.dailyOrder)).toEqual(new Set(DAILY_QUESTIONS.map((q) => q.id)));
    expect(sanitized.dailyIndex).toBe(0);
    expect('xpExtra' in sanitized).toBe(false);
  });

  it('rejects non-object JSON on import and falls back to defaults on loadProgress', () => {
    for (const payload of ['null', '[]', '[1, 2]', '"hello"', '42', '{bad json']) {
      const res = parseImportedProgress(payload);
      expect(res.ok).toBe(false);

      localStorage.setItem(STORAGE_KEY, payload);
      expect(loadProgress()).toEqual(DEFAULT_PROGRESS);
    }
  });

  it('guards against unknown future versions without overwriting localStorage and rejects future backups', () => {
    const futureRaw = JSON.stringify({ version: CURRENT_VERSION + 1, xp: 999 });
    localStorage.setItem(STORAGE_KEY, futureRaw);

    const loaded = loadProgress();
    expect(loaded).toEqual(DEFAULT_PROGRESS);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(futureRaw);

    saveProgress({ ...DEFAULT_PROGRESS, xp: 10 });
    expect(localStorage.getItem(STORAGE_KEY)).toBe(futureRaw);

    const importedFuture = parseImportedProgress(futureRaw);
    expect(importedFuture).toEqual({
      ok: false,
      error: 'This backup was made by a newer version of Jazz Code.',
    });

    const validImport = parseImportedProgress(
      JSON.stringify({ version: 2, xp: 50, completedLessonIds: ['u1-l1'] })
    );
    expect(validImport.ok).toBe(true);
    if (validImport.ok) {
      saveProgress(validImport.progress);
      expect(loadProgress().xp).toBe(50);
    }
  });

  it('succeeds with empty missedQueue when importing malformed missedQueue entry', () => {
    const raw = '{"version":1,"xp":0,"completedLessonIds":[],"missedQueue":{"x":{"lastMissedAt":5}}}';
    const result = parseImportedProgress(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.progress.missedQueue).toEqual({});
    }
  });

  it('migrates v1 progress to v2: completedLessonIds -> mastered and missedQueue -> box 1', () => {
    const v1Raw = {
      version: 1,
      xp: 120,
      completedLessonIds: ['u1-l1', 'u2-l3'],
      missedQueue: {
        'q-1': { questionId: 'q-1', wrongCount: 2, lastMissedAt: '2026-11-28T12:00:00.000Z' },
        'q-2': { questionId: 'q-2', wrongCount: 1, lastMissedAt: '2026-11-29T12:00:00.000Z' },
      },
    };

    const migrated = migrate(v1Raw, '2026-12-02');
    expect(migrated.version).toBe(2);
    expect(migrated.lessonStatus).toEqual({
      'u1-l1': 'mastered',
      'u2-l3': 'mastered',
    });
    expect(migrated.reviewSchedule).toEqual({
      'q-1': { box: 1, dueAt: '2026-12-02' },
      'q-2': { box: 1, dueAt: '2026-12-02' },
    });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(v1Raw));
    const loaded = loadProgress();
    expect(loaded.version).toBe(2);
    expect(loaded.lessonStatus).toEqual({
      'u1-l1': 'mastered',
      'u2-l3': 'mastered',
    });
    expect(loaded.reviewSchedule).toEqual({
      'q-1': { box: 1, dueAt: getLocalDateString() },
      'q-2': { box: 1, dueAt: getLocalDateString() },
    });
    expect(loaded.dailyOrder).toHaveLength(DAILY_QUESTIONS.length);
    expect(loaded.dailyIndex).toBe(0);
  });

  it('imports v1 backup JSON and upgrades it to v2', () => {
    const v1Backup = JSON.stringify({
      version: 1,
      xp: 220,
      streakCount: 3,
      longestStreak: 5,
      lastActivityDate: '2026-12-01',
      completedLessonIds: ['u1-l1'],
      dailyCompletedDates: ['2026-12-01'],
      missedQueue: {
        'q-9': { questionId: 'q-9', wrongCount: 1, lastMissedAt: '2026-12-01T08:00:00.000Z' },
      },
      totalAnswered: 5,
      totalCorrect: 4,
      jumpAnywhereEnabled: true,
      theme: 'light',
    });

    const imported = parseImportedProgress(v1Backup);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.progress.version).toBe(2);
      expect(imported.progress.xp).toBe(220);
      expect(imported.progress.lessonStatus).toEqual({ 'u1-l1': 'mastered' });
      expect(imported.progress.reviewSchedule['q-9']).toEqual({
        box: 1,
        dueAt: getLocalDateString(),
      });
      expect(imported.progress.dailyOrder).toHaveLength(DAILY_QUESTIONS.length);
      expect(imported.progress.dailyIndex).toBe(0);
    }
  });
});

describe('Leitner Review, LessonStatus, and Non-repeating Daily Queue', () => {
  it('advances Leitner boxes with 1/3/7/21 day intervals and graduates after box 4', () => {
    expect(LEITNER_INTERVALS_DAYS).toEqual({ 1: 1, 2: 3, 3: 7, 4: 21 });
    expect(addDaysToDateString('2026-12-02', 21)).toBe('2026-12-23');

    let schedule = advanceLeitnerReview({}, 'q-1', false, '2026-12-01');
    expect(schedule['q-1']).toEqual({ box: 1, dueAt: '2026-12-02' });

    schedule = advanceLeitnerReview(schedule, 'q-1', true, '2026-12-02');
    expect(schedule['q-1']).toEqual({ box: 2, dueAt: '2026-12-05' });

    schedule = advanceLeitnerReview(schedule, 'q-1', true, '2026-12-05');
    expect(schedule['q-1']).toEqual({ box: 3, dueAt: '2026-12-12' });

    schedule = advanceLeitnerReview(schedule, 'q-1', true, '2026-12-12');
    expect(schedule['q-1']).toEqual({ box: 4, dueAt: '2026-01-02'.replace('2026', '2027') });

    // Missing from box 4 resets back to box 1 (+1 day)
    const reset = advanceLeitnerReview(schedule, 'q-1', false, '2027-01-02');
    expect(reset['q-1']).toEqual({ box: 1, dueAt: '2027-01-03' });

    // Answering box 4 correctly removes it from reviewSchedule
    const graduated = advanceLeitnerReview(schedule, 'q-1', true, '2027-01-02');
    expect(graduated['q-1']).toBeUndefined();
  });

  it('returns only due review IDs for today sorted by dueAt', () => {
    const schedule = {
      'q-future': { box: 2 as const, dueAt: '2026-12-05' },
      'q-today': { box: 1 as const, dueAt: '2026-12-02' },
      'q-overdue': { box: 1 as const, dueAt: '2026-11-30' },
    };
    expect(getDueReviewIds(schedule, '2026-12-02')).toEqual(['q-overdue', 'q-today']);
  });

  it('tracks read vs mastered lesson status and keeps mastered sticky', () => {
    const readRes = computeLessonCompletion(
      DEFAULT_PROGRESS,
      'u1-l1',
      25,
      new Date(2026, 11, 2),
      true
    );
    expect(readRes.nextState.lessonStatus['u1-l1']).toBe('read');
    expect(readRes.nextState.completedLessonIds).toContain('u1-l1');

    const masteredRes = computeLessonCompletion(
      readRes.nextState,
      'u1-l1',
      25,
      new Date(2026, 11, 2),
      false
    );
    expect(masteredRes.nextState.lessonStatus['u1-l1']).toBe('mastered');

    const stickyRes = computeLessonCompletion(
      masteredRes.nextState,
      'u1-l1',
      25,
      new Date(2026, 11, 2),
      true
    );
    expect(stickyRes.nextState.lessonStatus['u1-l1']).toBe('mastered');
  });

  it('advances dailyIndex without repeats and reshuffles + resets to 0 on wrap-around', () => {
    let state: UserProgress = {
      ...DEFAULT_PROGRESS,
      dailyOrder: ['dq-01', 'dq-02', 'dq-03'],
      dailyIndex: 0,
    };

    const seen: string[] = [];
    for (let i = 0; i < 3; i++) {
      const qId = state.dailyOrder[state.dailyIndex];
      seen.push(qId);
      state = progressReducer(state, {
        type: 'RECORD_ANSWER',
        questionId: qId,
        isCorrect: true,
        source: 'daily',
        today: `2026-12-0${i + 1}`,
      });
      if (i < 2) {
        expect(state.dailyIndex).toBe(i + 1);
        expect(state.dailyOrder).toEqual(['dq-01', 'dq-02', 'dq-03']);
      }
    }

    expect(seen).toEqual(['dq-01', 'dq-02', 'dq-03']);
    expect(state.dailyIndex).toBe(0);
    expect(state.dailyOrder).toHaveLength(DAILY_QUESTIONS.length);
    expect(new Set(state.dailyOrder)).toEqual(new Set(DAILY_QUESTIONS.map((q) => q.id)));
  });
});
