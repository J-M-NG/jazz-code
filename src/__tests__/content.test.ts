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

  it('enforces human voice and formatting guardrails on reviewed units', () => {
    const STRICT_VOICE_UNITS = new Set([
      'unit-1',
      'unit-2',
      'unit-3',
      'unit-4',
      'unit-5',
      'unit-6',
      'unit-7',
    ]);
    const violations: Array<{ id: string; issue: string }> = [];

    for (const lesson of ALL_LESSONS) {
      if (!STRICT_VOICE_UNITS.has(lesson.unitId)) continue;

      const texts: string[] = [lesson.title, lesson.subtitle];
      for (const card of lesson.cards) {
        if (card.type === 'story') {
          texts.push(card.body);
          if (card.symptom) texts.push(card.symptom.text);
          if (card.analogy) texts.push(card.analogy.text);
          if (card.goDeeper) texts.push(card.goDeeper.text);
        } else if (card.type === 'diagram') {
          texts.push(card.takeaway);
        } else if (card.type === 'comparison') {
          texts.push(card.title, card.takeaway);
          for (const col of card.columns) {
            texts.push(col.label, col.summary, ...col.points);
            if (col.tag) texts.push(col.tag);
          }
        } else if (card.type === 'ai-prompt') {
          texts.push(card.explanation);
          if (card.antiPattern) texts.push(card.antiPattern);
        }
      }
      for (const check of lesson.checks) {
        texts.push(check.explanation);
      }

      const combined = texts.join('\n');
      const proseOnly = combined.replace(/`[^`]*`/g, '');
      if (/\*\*[^*]+\*\*/.test(combined)) {
        violations.push({ id: lesson.id, issue: 'raw **markdown** bold in prose' });
      }
      if (/!/.test(proseOnly)) {
        violations.push({ id: lesson.id, issue: 'exclamation mark in prose' });
      }
      if (/\b(NEVER|AND)\b/.test(combined)) {
        violations.push({ id: lesson.id, issue: 'ALL-CAPS emphasis (NEVER/AND)' });
      }
      if (/\$\d+/.test(combined)) {
        violations.push({ id: lesson.id, issue: 'US dollar currency ($); use £' });
      }
    }

    expect(violations).toEqual([]);
  });

  it('ensures every non-checkpoint lesson has at least one diagram or comparison card', () => {
    const missingVisualIds = ALL_LESSONS.filter(
      (lesson) =>
        lesson.kind !== 'checkpoint' &&
        !lesson.cards.some(
          (card) => card.type === 'diagram' || card.type === 'comparison'
        )
    ).map((lesson) => lesson.id);

    expect(missingVisualIds).toEqual([]);
  });
});
