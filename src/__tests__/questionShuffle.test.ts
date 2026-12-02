import { afterEach, describe, expect, it, vi } from 'vitest';
import { getDailyShuffleSeed, seededShuffle } from '../components/QuestionRunner';

afterEach(() => {
  vi.useRealTimers();
});

describe('Question daily shuffle seeding', () => {
  it('builds deterministic daily seeds from local date', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 1, 10, 0, 0));

    expect(getDailyShuffleSeed('q1-mcq')).toBe('q1-mcq-2026-12-01');
    expect(getDailyShuffleSeed('q1')).toBe('q1-2026-12-01');
    expect(getDailyShuffleSeed('q1-right')).toBe('q1-right-2026-12-01');

    const explicit = new Date(2026, 11, 2, 10, 0, 0);
    expect(getDailyShuffleSeed('q1-mcq', explicit)).toBe('q1-mcq-2026-12-02');
  });

  it('keeps MCQ order deterministic on the same day and varies across days', () => {
    const choices = [
      { id: 'a', text: 'Choice A' },
      { id: 'b', text: 'Choice B' },
      { id: 'c', text: 'Choice C' },
      { id: 'd', text: 'Choice D' },
    ];
    const questionIds = ['q-1', 'q-2', 'q-3', 'q-4', 'q-5'];

    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 1, 9, 0, 0));
    const day1Orders = questionIds.map((id) =>
      seededShuffle(choices, getDailyShuffleSeed(`${id}-mcq`)).map((c) => c.id)
    );
    const day1RepeatOrders = questionIds.map((id) =>
      seededShuffle(choices, getDailyShuffleSeed(`${id}-mcq`)).map((c) => c.id)
    );
    expect(day1RepeatOrders).toEqual(day1Orders);

    vi.setSystemTime(new Date(2026, 11, 2, 9, 0, 0));
    const day2Orders = questionIds.map((id) =>
      seededShuffle(choices, getDailyShuffleSeed(`${id}-mcq`)).map((c) => c.id)
    );

    const anyDifferent = day1Orders.some(
      (order, idx) => order.join(',') !== day2Orders[idx].join(',')
    );
    expect(anyDifferent).toBe(true);
  });
});
