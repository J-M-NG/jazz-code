import { describe, expect, it } from 'vitest';
import {
  ALL_LESSONS,
  ALL_UNITS,
  LESSON_BY_ID,
  QUESTION_BY_ID,
} from '../data/units';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { GLOSSARY_TERMS } from '../data/glossary';
import { tokenizeGlossaryText } from '../utils/formatText';

const US_SPELLING_REGEX =
  /\b(color|behavior|organization|optimize|analyze|center)\b/gi;

describe('Content Integrity', () => {
  it('has unique IDs across lessons, questions (lesson checks + daily), and glossary terms', () => {
    const seen = new Map<string, string>();
    const duplicates: Array<{ id: string; sources: [string, string] }> = [];

    const record = (id: string, source: string) => {
      const existing = seen.get(id);
      if (existing) {
        duplicates.push({ id, sources: [existing, source] });
      } else {
        seen.set(id, source);
      }
    };

    for (const unit of ALL_UNITS) {
      for (const lesson of unit.lessons) {
        record(lesson.id, `lesson:${lesson.id}`);
        for (const check of lesson.checks) {
          record(check.id, `lesson-check:${lesson.id}`);
        }
      }
    }

    for (const dq of DAILY_QUESTIONS) {
      record(dq.id, 'daily-question');
    }

    for (const term of GLOSSARY_TERMS) {
      record(term.id, 'glossary-term');
    }

    expect(duplicates).toEqual([]);
  });

  it('ensures every question.lessonId (when set) exists in LESSON_BY_ID', () => {
    const allQuestions = [
      ...ALL_LESSONS.flatMap((lesson) => lesson.checks),
      ...QUESTION_BY_ID.values(),
      ...DAILY_QUESTIONS,
    ];

    const invalidRefs = allQuestions
      .filter((q) => q.lessonId !== undefined && !LESSON_BY_ID.has(q.lessonId))
      .map((q) => ({ questionId: q.id, lessonId: q.lessonId }));

    expect(invalidRefs).toEqual([]);
  });

  it('ensures every inline-highlightable glossary term has at least one alias that tokenises to that term', () => {
    const unreachableIds: string[] = [];

    for (const term of GLOSSARY_TERMS) {
      if (term.inlineHighlight === false) continue;

      const reachable = term.aliases.some((alias) => {
        const segments = tokenizeGlossaryText(alias);
        return (
          segments.length === 1 &&
          segments[0].type === 'term' &&
          segments[0].term.id === term.id
        );
      });

      if (!reachable) {
        unreachableIds.push(term.id);
      }
    }

    expect(unreachableIds).toEqual([]);
  });

  it('contains no em dashes or US spellings in serialised lessons, daily questions, and glossary terms', () => {
    const fullJson = JSON.stringify({
      lessons: ALL_LESSONS,
      dailyQuestions: DAILY_QUESTIONS,
      glossary: GLOSSARY_TERMS,
    });

    const items: Array<{ id: string; json: string }> = [
      ...ALL_LESSONS.map((l) => ({ id: l.id, json: JSON.stringify(l) })),
      ...DAILY_QUESTIONS.map((q) => ({ id: q.id, json: JSON.stringify(q) })),
      ...GLOSSARY_TERMS.map((t) => ({ id: t.id, json: JSON.stringify(t) })),
    ];

    const stripSqlAnalyze = (text: string) => text.replace(/\bEXPLAIN ANALYZE\b/g, '');

    const emDashIds = items
      .filter((item) => item.json.includes('\u2014'))
      .map((item) => item.id);

    const usSpellingHits = items.flatMap((item) => {
      const matches = stripSqlAnalyze(item.json).match(US_SPELLING_REGEX);
      return matches ? [{ id: item.id, words: [...new Set(matches)] }] : [];
    });

    expect(emDashIds).toEqual([]);
    expect(usSpellingHits).toEqual([]);
    expect(fullJson.includes('\u2014')).toBe(false);
    expect(stripSqlAnalyze(fullJson).match(US_SPELLING_REGEX)).toBeNull();
  });
});
