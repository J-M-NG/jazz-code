export type LessonKind = 'lesson' | 'incident' | 'checkpoint';

export type DiagramNodeKind =
  | 'browser'
  | 'server'
  | 'database'
  | 'ai'
  | 'cache'
  | 'cdn'
  | 'queue'
  | 'user'
  | 'secret'
  | 'external';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  /** Plain-English inspector note shown when the reader selects this component */
  detail?: string;
  kind: DiagramNodeKind;
  /** Grid column 0..3 */
  col: number;
  /** Grid row 0..2 */
  row: number;
  highlight?: 'good' | 'danger' | 'accent';
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  /** Plain-English step note shown when stepping through the flow */
  detail?: string;
  dashed?: boolean;
  danger?: boolean;
}

export interface DiagramSpec {
  title: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  caption: string;
}

export type LessonCard =
  | {
      type: 'story';
      badge: string;
      title: string;
      body: string;
      symptom?: {
        heading?: string;
        text: string;
        snippet?: string;
      };
      analogy?: {
        label: string;
        text: string;
      };
      goDeeper?: {
        label?: string;
        text: string;
      };
    }
  | {
      type: 'diagram';
      badge: string;
      title: string;
      diagram: DiagramSpec;
      takeaway: string;
    }
  | {
      type: 'tradeoff';
      badge: string;
      title: string;
      options: Array<{
        name: string;
        whenToUse: string;
        watchOut: string;
      }>;
    }
  | {
      type: 'comparison';
      badge: string;
      title: string;
      columns: Array<{
        label: string;
        tag?: string;
        tone?: 'good' | 'warn' | 'neutral';
        summary: string;
        points: string[];
      }>;
      takeaway: string;
    }
  | {
      type: 'ai-prompt';
      badge: string;
      title: string;
      explanation: string;
      promptText: string;
      antiPattern?: string;
    };

export interface BaseQuestion {
  id: string;
  prompt: string;
  context?: string;
  explanation: string;
  topicTag: string;
  lessonId?: string;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  kind: 'mcq';
  choices: Array<{ id: string; text: string }>;
  correctChoiceId: string;
}

export interface OrderingQuestion extends BaseQuestion {
  kind: 'order';
  /** Items stored in the CORRECT order; UI shuffles them deterministically on render */
  correctOrder: Array<{ id: string; text: string }>;
}

export interface MatchingQuestion extends BaseQuestion {
  kind: 'match';
  /** Left-to-right correct pairs; UI shuffles the right column */
  pairs: Array<{ id: string; left: string; right: string }>;
}

export type Question =
  | MultipleChoiceQuestion
  | OrderingQuestion
  | MatchingQuestion;

export interface Lesson {
  id: string;
  unitId: string;
  dayNumber: number;
  kind: LessonKind;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  xpReward: number;
  cards: LessonCard[];
  checks: Question[];
}

export interface Unit {
  id: string;
  number: number;
  title: string;
  description: string;
  accentColor: 'emerald' | 'sky' | 'violet' | 'amber' | 'rose' | 'teal' | 'indigo';
  lessons: Lesson[];
}
