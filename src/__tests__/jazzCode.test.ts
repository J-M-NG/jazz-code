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
  it('has 7 units and 40 sequential lessons (Days 1..40)', () => {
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

  it('has valid diagram coordinates and edge references in every lesson', () => {
    for (const lesson of ALL_LESSONS) {
      for (const card of lesson.cards) {
        if (card.type === 'diagram') {
          const nodeIds = new Set(card.diagram.nodes.map((n) => n.id));
          for (const node of card.diagram.nodes) {
            expect(node.col).toBeGreaterThanOrEqual(0);
            expect(node.col).toBeLessThanOrEqual(3);
            expect(node.row).toBeGreaterThanOrEqual(0);
            expect(node.row).toBeLessThanOrEqual(2);
          }
          for (const edge of card.diagram.edges) {
            expect(nodeIds.has(edge.from)).toBe(true);
            expect(nodeIds.has(edge.to)).toBe(true);
          }
        }
      }
    }
  });

  it('has globally unique question IDs across lessons and 28+ daily questions', () => {
    expect(DAILY_QUESTIONS.length).toBeGreaterThanOrEqual(28);
    const seen = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      for (const q of lesson.checks) {
        expect(seen.has(q.id)).toBe(false);
        seen.add(q.id);
      }
    }
    for (const dq of DAILY_QUESTIONS) {
      expect(seen.has(dq.id)).toBe(false);
      seen.add(dq.id);
    }
  });
});

describe('Gamification Engine', () => {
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
  it('round-trips exported progress JSON', () => {
    const sample = {
      ...DEFAULT_PROGRESS,
      xp: 275,
      streakCount: 4,
      completedLessonIds: ['u1-l1', 'u1-l2'],
    };
    const raw = exportProgressJson(sample);
    const parsed = parseImportedProgress(raw);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.progress.xp).toBe(275);
      expect(parsed.progress.completedLessonIds).toEqual(['u1-l1', 'u1-l2']);
    }
  });

  it('rejects invalid backup JSON', () => {
    const bad = parseImportedProgress('{"version": 99}');
    expect(bad.ok).toBe(false);
  });
});
