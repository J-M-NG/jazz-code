import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, ALL_UNITS } from '../data/units';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import {
  applyActivityStreak,
  getLocalDateString,
  getRankInfo,
  hashDateString,
} from '../state/gamification';
import {
  DEFAULT_PROGRESS,
  exportProgressJson,
  parseImportedProgress,
} from '../state/storage';

describe('Curriculum & Diagram Integrity', () => {
  it('has 7 parts and 40 sequential chapters (1..40)', () => {
    expect(ALL_UNITS).toHaveLength(7);
    expect(ALL_LESSONS).toHaveLength(40);
    ALL_LESSONS.forEach((lesson, index) => {
      expect(lesson.dayNumber).toBe(index + 1);
      expect(lesson.cards.length).toBeGreaterThanOrEqual(1);
      expect(lesson.checks.length).toBeGreaterThanOrEqual(
        lesson.kind === 'checkpoint' ? 3 : 1
      );
    });
  });

  it('has valid diagram coordinates, edge references, and inspector details', () => {
    for (const lesson of ALL_LESSONS) {
      for (const card of lesson.cards) {
        if (card.type === 'diagram') {
          const nodeIds = new Set(card.diagram.nodes.map((n) => n.id));
          for (const node of card.diagram.nodes) {
            expect(node.col).toBeGreaterThanOrEqual(0);
            expect(node.col).toBeLessThanOrEqual(3);
            expect(node.row).toBeGreaterThanOrEqual(0);
            expect(node.row).toBeLessThanOrEqual(2);
            expect(node.detail && node.detail.length > 10).toBe(true);
          }
          for (const edge of card.diagram.edges) {
            expect(nodeIds.has(edge.from)).toBe(true);
            expect(nodeIds.has(edge.to)).toBe(true);
          }
        }
      }
    }
  });

  it('has globally unique question IDs across chapters and 28+ daily scenarios, with zero em dashes', () => {
    expect(DAILY_QUESTIONS.length).toBeGreaterThanOrEqual(28);
    const seen = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      expect(lesson.title.includes('—')).toBe(false);
      expect(lesson.subtitle.includes('—')).toBe(false);
      for (const q of lesson.checks) {
        expect(seen.has(q.id)).toBe(false);
        expect(q.prompt.includes('—')).toBe(false);
        expect(q.explanation.includes('—')).toBe(false);
        seen.add(q.id);
      }
    }
    for (const dq of DAILY_QUESTIONS) {
      expect(seen.has(dq.id)).toBe(false);
      expect(dq.prompt.includes('—')).toBe(false);
      expect(dq.explanation.includes('—')).toBe(false);
      seen.add(dq.id);
    }
  });

  it('keeps MCQ correct choice length balanced (<= 1.6x average wrong choice)', () => {
    const allQuestions = [
      ...ALL_LESSONS.flatMap((l) => l.checks),
      ...DAILY_QUESTIONS,
    ];
    for (const q of allQuestions) {
      if (q.kind !== 'mcq') continue;
      const correct = q.choices.find((c) => c.id === q.correctChoiceId);
      const wrong = q.choices.filter((c) => c.id !== q.correctChoiceId);
      expect(correct).toBeDefined();
      const avgWrong =
        wrong.reduce((sum, c) => sum + c.text.length, 0) / wrong.length;
      expect(correct!.text.length / avgWrong).toBeLessThanOrEqual(1.6);
    }
  });
});

describe('Gamification & Streak Engine', () => {
  it('calculates ranks and XP progress accurately', () => {
    expect(getRankInfo(0).currentRank.title).toBe('Prompt Tinkerer');
    expect(getRankInfo(150).currentRank.title).toBe('Weekend Builder');
    expect(getRankInfo(2500).currentRank.title).toBe('Staff Architect');
    expect(getRankInfo(2500).nextRank).toBeNull();
  });

  it('increments streak and awards +5 XP bonus on consecutive local days', () => {
    const yesterday = new Date(2026, 11, 1);
    const today = new Date(2026, 11, 2);
    const prev = {
      ...DEFAULT_PROGRESS,
      streakCount: 3,
      longestStreak: 3,
      lastActivityDate: getLocalDateString(yesterday),
    };

    const next = applyActivityStreak(prev, today);
    expect(next.streakCount).toBe(4);
    expect(next.longestStreak).toBe(4);
    expect(next.streakBonusXp).toBe(5);
  });

  it('resets streak to 1 if a day was missed', () => {
    const twoDaysAgo = new Date(2026, 10, 29);
    const today = new Date(2026, 11, 1);
    const prev = {
      ...DEFAULT_PROGRESS,
      streakCount: 5,
      longestStreak: 5,
      lastActivityDate: getLocalDateString(twoDaysAgo),
    };

    const next = applyActivityStreak(prev, today);
    expect(next.streakCount).toBe(1);
    expect(next.longestStreak).toBe(5);
    expect(next.streakBonusXp).toBe(0);
  });

  it('produces deterministic daily hashes for dates', () => {
    expect(hashDateString('2026-12-01')).toBe(hashDateString('2026-12-01'));
    expect(hashDateString('2026-12-01')).not.toBe(hashDateString('2026-12-02'));
  });
});

describe('Storage & JSON Backup', () => {
  it('defaults to OS system theme and open manual access', () => {
    expect(DEFAULT_PROGRESS.theme).toBe('system');
    expect(DEFAULT_PROGRESS.jumpAnywhereEnabled).toBe(true);
  });

  it('round-trips exported progress JSON including theme preference', () => {
    const sample = {
      ...DEFAULT_PROGRESS,
      xp: 275,
      streakCount: 4,
      completedLessonIds: ['u1-l1', 'u1-l2'],
      theme: 'light' as const,
    };
    const raw = exportProgressJson(sample);
    const parsed = parseImportedProgress(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.progress.xp).toBe(275);
      expect(parsed.progress.completedLessonIds).toEqual(['u1-l1', 'u1-l2']);
      expect(parsed.progress.theme).toBe('light');
    }
  });

  it('rejects invalid backup JSON', () => {
    const bad = parseImportedProgress('{"version": 99}');
    expect(bad.ok).toBe(false);
  });
});

import { evaluateSparkNote } from '../components/SparkNoteMap';

describe('SparkNote Interactive Sandbox', () => {
  it('flags exposed AI key when AI summaries are on without backend proxy', () => {
    const res = evaluateSparkNote({
      traffic: 'growing',
      cloudDb: true,
      auth: true,
      aiSummaries: true,
      stripeBilling: false,
      pdfExports: false,
      backendProxy: false,
      rls: true,
      rateLimits: true,
      cacheAndIndex: true,
      dbPooler: true,
      bgQueue: true,
    });
    expect(res.alerts.some((a) => a.id === 'leaked-ai-key')).toBe(true);
    expect(res.spec.nodes.length).toBeGreaterThanOrEqual(3);
  });

  it('reports zero risks when all active features have matching guardrails', () => {
    const res = evaluateSparkNote({
      traffic: 'viral',
      cloudDb: true,
      auth: true,
      aiSummaries: true,
      stripeBilling: true,
      pdfExports: true,
      backendProxy: true,
      rls: true,
      rateLimits: true,
      cacheAndIndex: true,
      dbPooler: true,
      bgQueue: true,
    });
    expect(res.alerts).toHaveLength(0);
    expect(res.latencyMs).toBeLessThan(200);
  });
});

import { findActiveUnitNumber } from '../components/TrackView';

describe('TrackView TOC Scroll-Spy', () => {
  const sampleSections = [
    { unitNumber: 1, top: 320 },
    { unitNumber: 2, top: 760 },
    { unitNumber: 3, top: 1200 },
    { unitNumber: 4, top: 1640 },
    { unitNumber: 5, top: 2080 },
    { unitNumber: 6, top: 2520 },
    { unitNumber: 7, top: 2960 },
  ];

  it('defaults to Part 1 when at the top of the page', () => {
    expect(
      findActiveUnitNumber(sampleSections, { thresholdTop: 200, atBottom: false })
    ).toBe(1);
  });

  it('selects the last section that has crossed thresholdTop', () => {
    const scrolledToPart6 = sampleSections.map((s) => ({
      ...s,
      top: s.top - 2400,
    }));
    expect(
      findActiveUnitNumber(scrolledToPart6, { thresholdTop: 200, atBottom: false })
    ).toBe(6);
  });

  it('selects Part 7 when scrolled to the bottom even if Part 7 is below thresholdTop', () => {
    const stuckBeforeThreshold = [
      { unitNumber: 6, top: 80 },
      { unitNumber: 7, top: 440 },
    ];
    expect(
      findActiveUnitNumber(stuckBeforeThreshold, { thresholdTop: 200, atBottom: true })
    ).toBe(7);
  });
});

import { GLOSSARY_TERMS } from '../data/glossary';
import { LESSON_BY_ID } from '../data/units';
import { tokenizeGlossaryText } from '../utils/formatText';

describe('Glossary Integrity & Inline Matcher', () => {
  it('has unique IDs, valid related lesson IDs, and zero em dashes', () => {
    const ids = new Set<string>();
    for (const entry of GLOSSARY_TERMS) {
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);
      expect(entry.shortDefinition.includes('—')).toBe(false);
      expect(entry.explanation.includes('—')).toBe(false);
      expect(entry.relatedLessonIds.length).toBeGreaterThanOrEqual(1);
      for (const lessonId of entry.relatedLessonIds) {
        expect(LESSON_BY_ID.has(lessonId)).toBe(true);
      }
    }
  });

  it('highlights only the first occurrence per block, supports slash-separated terms, and respects longest-first and case rules', () => {
    const input =
      'Client-side HTML/JS/CSS runs in memory on a dev server, and Postgres plus Postgres with RLS work together. MySQL is not matched for SQL.';
    const seen = new Set<string>();
    const segments = tokenizeGlossaryText(input, seen);
    const matchedIds = segments
      .filter((s) => s.type === 'term')
      .map((s) => (s.type === 'term' ? s.term.id : ''));

    expect(matchedIds).toEqual([
      'client-side',
      'html',
      'javascript',
      'css',
      'in-memory',
      'dev-mode',
      'postgres',
      'rls',
      'sql',
    ]);
    expect(segments.map((s) => s.text).join('')).toBe(input);
    expect(
      segments.some((s) => s.type === 'text' && s.text.includes('plus Postgres with'))
    ).toBe(true);
  });
});
