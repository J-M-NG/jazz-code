import { describe, expect, it } from 'vitest';
import { LESSON_BY_ID } from '../data/units';
import { splitIntoShortParagraphs } from '../components/LessonCardView';
import { readingMinutes } from '../utils/readingTime';

describe('readingMinutes', () => {
  it('calculates reading time for u1-l1', () => {
    const lesson = LESSON_BY_ID.get('u1-l1');
    expect(lesson).toBeDefined();
    expect(readingMinutes(lesson!)).toBeGreaterThanOrEqual(3);
    expect(readingMinutes(lesson!)).toBeLessThanOrEqual(5);
  });
});

describe('splitIntoShortParagraphs', () => {
  it('splits explicit double-newline paragraphs and trims whitespace', () => {
    const input = '  First paragraph about `.env`.  \n\n\n  Second paragraph about `app.js`.  ';
    expect(splitIntoShortParagraphs(input)).toEqual([
      'First paragraph about `.env`.',
      'Second paragraph about `app.js`.',
    ]);
  });

  it('groups into 2-sentence paragraphs without breaking .env or app.js', () => {
    const input =
      'Never commit .env to a public repo. Keep app.js clean and free of secrets. Rotate keys immediately if leaked.';
    expect(splitIntoShortParagraphs(input)).toEqual([
      'Never commit .env to a public repo. Keep app.js clean and free of secrets.',
      'Rotate keys immediately if leaked.',
    ]);
  });

  it('does not split filenames like .env or app.js inside a single sentence', () => {
    const input = 'Check .env before running app.js locally.';
    expect(splitIntoShortParagraphs(input)).toEqual([
      'Check .env before running app.js locally.',
    ]);
  });
});
