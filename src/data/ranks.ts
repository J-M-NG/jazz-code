import type { Rank } from '../types/progress';

export const RANKS: Rank[] = [
  {
    level: 1,
    title: 'Prompt Tinkerer',
    minXp: 0,
    description: 'Just starting to peek behind the curtain of what your AI builds.',
  },
  {
    level: 2,
    title: 'Weekend Builder',
    minXp: 150,
    description: 'You know how frontends, backends, and storage fit together.',
  },
  {
    level: 3,
    title: 'Solo Shipper',
    minXp: 400,
    description: 'You keep secrets safe and ship real apps without breaking things.',
  },
  {
    level: 4,
    title: 'Full-Stack Vibecoder',
    minXp: 800,
    description: 'You guide AI tools with clear architecture, APIs, and cost controls.',
  },
  {
    level: 5,
    title: 'Systems Thinker',
    minXp: 1300,
    description: 'You spot bottlenecks, caching wins, and production bugs fast.',
  },
  {
    level: 6,
    title: 'Staff Architect',
    minXp: 2000,
    description: 'You design resilient systems and direct AI like a seasoned tech lead.',
  },
];
