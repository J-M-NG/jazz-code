import { describe, expect, it } from 'vitest';
import { ALL_LESSONS } from '../data/units';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import type { MultipleChoiceQuestion } from '../types/curriculum';

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

describe('MCQ answer-length balance (B17)', () => {
  it('ensures no MCQ correct choice is more than 1.3x the median length of the other choices', () => {
    const mcqs: MultipleChoiceQuestion[] = [
      ...ALL_LESSONS.flatMap((lesson) => lesson.checks),
      ...DAILY_QUESTIONS,
    ].filter((q): q is MultipleChoiceQuestion => q.kind === 'mcq');

    const offenders: Array<{
      id: string;
      ratio: number;
      correctLen: number;
      medianOtherLen: number;
    }> = [];

    for (const q of mcqs) {
      const correct = q.choices.find((c) => c.id === q.correctChoiceId);
      if (!correct) {
        throw new Error(`Question ${q.id} is missing correctChoiceId "${q.correctChoiceId}"`);
      }

      const otherLengths = q.choices
        .filter((c) => c.id !== q.correctChoiceId)
        .map((c) => c.text.length);

      if (otherLengths.length === 0) {
        throw new Error(`Question ${q.id} has no distractor choices`);
      }

      const correctLen = correct.text.length;
      const medianOtherLen = median(otherLengths);
      const ratio = medianOtherLen === 0 ? Infinity : correctLen / medianOtherLen;

      if (ratio > 1.3) {
        offenders.push({
          id: q.id,
          ratio: Number(ratio.toFixed(2)),
          correctLen,
          medianOtherLen,
        });
      }
    }

    expect(offenders).toEqual([]);
  });
});
