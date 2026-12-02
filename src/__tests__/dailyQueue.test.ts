import { describe, expect, it } from 'vitest';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { progressReducer } from '../state/ProgressContext';
import { DEFAULT_PROGRESS, shuffleDailyIds } from '../state/storage';
import type { UserProgress } from '../types/progress';

describe('Daily tradeoff non-repeating queue', () => {
  it('visits all 28 unique question IDs across 28 daily answers before repeating', () => {
    let state: UserProgress = {
      ...DEFAULT_PROGRESS,
      dailyOrder: shuffleDailyIds(),
      dailyIndex: 0,
    };

    const visited: string[] = [];
    const expectedCount = DAILY_QUESTIONS.length;
    expect(expectedCount).toBe(28);

    for (let step = 0; step < expectedCount; step++) {
      const currentId = state.dailyOrder[state.dailyIndex % state.dailyOrder.length];
      visited.push(currentId);
      state = progressReducer(state, {
        type: 'RECORD_ANSWER',
        questionId: currentId,
        isCorrect: true,
        source: 'daily',
        today: `2026-12-${String(step + 1).padStart(2, '0')}`,
      });
    }

    expect(visited).toHaveLength(expectedCount);
    expect(new Set(visited).size).toBe(expectedCount);
    expect(new Set(visited)).toEqual(new Set(DAILY_QUESTIONS.map((q) => q.id)));
    expect(state.dailyIndex).toBe(0);
    expect(state.dailyOrder).toHaveLength(expectedCount);
  });
});
