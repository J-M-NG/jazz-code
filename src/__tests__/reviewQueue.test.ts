import { describe, expect, it } from 'vitest';
import { pickNextReviewId } from '../components/ReviewView';
import type { MissedQuestionRecord } from '../types/progress';

function sortedQueueIds(queue: Record<string, MissedQuestionRecord>): string[] {
  return Object.values(queue)
    .sort((a, b) => a.lastMissedAt.localeCompare(b.lastMissedAt))
    .map((rec) => rec.questionId);
}

describe('Review queue ID tracking', () => {
  it('visits all 3 missed questions before repeating when answering wrong, wrong, right', () => {
    const missedQueue: Record<string, MissedQuestionRecord> = {
      q1: { questionId: 'q1', wrongCount: 1, lastMissedAt: '2026-12-01T10:00:00.000Z' },
      q2: { questionId: 'q2', wrongCount: 1, lastMissedAt: '2026-12-01T10:01:00.000Z' },
      q3: { questionId: 'q3', wrongCount: 1, lastMissedAt: '2026-12-01T10:02:00.000Z' },
    };

    const visited: string[] = [];

    let currentId = pickNextReviewId(sortedQueueIds(missedQueue), null);
    expect(currentId).toBe('q1');
    visited.push(currentId!);

    // Answer q1 wrong -> q1 moves to the back of the sorted queue
    missedQueue.q1 = {
      ...missedQueue.q1,
      wrongCount: missedQueue.q1.wrongCount + 1,
      lastMissedAt: '2026-12-02T10:00:00.000Z',
    };
    currentId = pickNextReviewId(sortedQueueIds(missedQueue), currentId);
    expect(currentId).toBe('q2');
    visited.push(currentId!);

    // Answer q2 wrong -> q2 moves to the back of the sorted queue
    missedQueue.q2 = {
      ...missedQueue.q2,
      wrongCount: missedQueue.q2.wrongCount + 1,
      lastMissedAt: '2026-12-02T10:01:00.000Z',
    };
    currentId = pickNextReviewId(sortedQueueIds(missedQueue), currentId);
    expect(currentId).toBe('q3');
    visited.push(currentId!);

    // Answer q3 right -> q3 leaves the queue; next falls back to the first remaining item (q1)
    delete missedQueue.q3;
    const nextAfterRight = pickNextReviewId(sortedQueueIds(missedQueue), currentId);

    expect(visited).toEqual(['q1', 'q2', 'q3']);
    expect(nextAfterRight).toBe('q1');
  });

  it('handles empty queues, wrap-around, and removed current IDs cleanly', () => {
    expect(pickNextReviewId([], null)).toBeNull();
    expect(pickNextReviewId([], 'q1')).toBeNull();
    expect(pickNextReviewId(['q1'], 'q1')).toBe('q1');
    expect(pickNextReviewId(['q1', 'q2', 'q3'], 'q3')).toBe('q1');
    expect(pickNextReviewId(['q1', 'q2'], 'missing')).toBe('q1');
  });
});
