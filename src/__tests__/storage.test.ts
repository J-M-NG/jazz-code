import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CURRENT_VERSION,
  DEFAULT_PROGRESS,
  STORAGE_KEY,
  clearFutureVersionGuard,
  exportProgressJson,
  loadProgress,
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

  it('round-trips a valid v1 UserProgress through saveProgress/loadProgress and export/import', () => {
    const sample: UserProgress = {
      version: 1,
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

  it('drops malformed missedQueue records while keeping valid ones', () => {
    const raw = {
      version: 1,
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
      theme: 'neon',
      jumpAnywhereEnabled: 'nope',
      xpExtra: 'ignored',
    };

    const sanitized = sanitize(raw);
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
      JSON.stringify({ version: 1, xp: 50, completedLessonIds: ['u1-l1'] })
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
});
