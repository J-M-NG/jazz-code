import type { Lesson, Question, Unit } from '../../types/curriculum';
import { unit1 } from './unit1';
import { unit2 } from './unit2';
import { unit3 } from './unit3';
import { unit4 } from './unit4';
import { unit5 } from './unit5';
import { unit6 } from './unit6';
import { unit7 } from './unit7';

export const ALL_UNITS: Unit[] = [unit1, unit2, unit3, unit4, unit5, unit6, unit7];

export const ALL_LESSONS: Lesson[] = ALL_UNITS.flatMap((u) => u.lessons);

export const LESSON_BY_ID = new Map<string, Lesson>(
  ALL_LESSONS.map((l) => [l.id, l])
);

export const QUESTION_BY_ID = new Map<string, Question>(
  ALL_LESSONS.flatMap((l) => l.checks.map((q) => [q.id, { ...q, lessonId: l.id }]))
);
