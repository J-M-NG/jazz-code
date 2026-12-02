import React, { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { LESSON_BY_ID, QUESTION_BY_ID } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { QuestionRunner } from './QuestionRunner';

export function pickNextReviewId(
  orderedIds: string[],
  currentId: string | null
): string | null {
  if (orderedIds.length === 0) return null;
  if (currentId === null) return orderedIds[0];
  const currentIndex = orderedIds.indexOf(currentId);
  if (currentIndex === -1) return orderedIds[0];
  return orderedIds[(currentIndex + 1) % orderedIds.length];
}

interface ReviewViewProps {
  onOpenLesson: (lesson: Lesson) => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({ onOpenLesson }) => {
  const { progress, recordAnswer } = useProgress();
  const [currentId, setCurrentId] = useState<string | null>(null);

  const allQuestionsMap = useMemo(() => {
    const map = new Map(QUESTION_BY_ID);
    for (const dq of DAILY_QUESTIONS) {
      map.set(dq.id, dq);
    }
    return map;
  }, []);

  const queueItems = useMemo(() => {
    return Object.values(progress.missedQueue)
      .sort((a, b) => a.lastMissedAt.localeCompare(b.lastMissedAt))
      .map((rec) => ({
        record: rec,
        question: allQuestionsMap.get(rec.questionId),
      }))
      .filter(
        (item): item is { record: typeof item.record; question: NonNullable<typeof item.question> } =>
          Boolean(item.question)
      );
  }, [progress.missedQueue, allQuestionsMap]);

  const orderedIds = useMemo(
    () => queueItems.map((item) => item.question.id),
    [queueItems]
  );

  const activeId =
    currentId !== null && orderedIds.includes(currentId)
      ? currentId
      : (orderedIds[0] ?? null);

  if (activeId !== currentId) {
    setCurrentId(activeId);
  }

  const currentItem = activeId
    ? queueItems.find((item) => item.question.id === activeId)
    : undefined;
  const sourceLesson = currentItem?.question.lessonId
    ? LESSON_BY_ID.get(currentItem.question.lessonId)
    : undefined;

  return (
    <main id="main" className="jc-page-narrow">
      <div className="jc-chapter__header">
        <h1>Review queue</h1>
        <p className="jc-chapter__deck">
          Any question you miss in a chapter or Daily tradeoff lands here until you answer it
          cleanly.
        </p>
      </div>

      {!currentItem ? (
        <p className="jc-prose" style={{ color: 'var(--jm-colour-text-secondary)' }}>
          Your review queue is clear. Read a chapter from the Contents page or try today&apos;s
          Daily tradeoff.
        </p>
      ) : (
        <div className="jm-stack">
          <div
            className="jm-cluster"
            style={{
              justifyContent: 'space-between',
              paddingBottom: 'var(--jm-space-3)',
              borderBottom: 'var(--jm-border-width) solid var(--jm-colour-border)',
            }}
          >
            <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-sm)' }}>
              {queueItems.length} {queueItems.length === 1 ? 'question' : 'questions'} in queue ·
              Missed {currentItem.record.wrongCount}x
            </span>
            {sourceLesson && (
              <button
                type="button"
                className="jm-button jm-button--ghost"
                onClick={() => onOpenLesson(sourceLesson)}
                style={{
                  padding: 'var(--jm-space-1) var(--jm-space-2)',
                  fontSize: 'var(--jm-font-size-xs)',
                }}
              >
                <BookOpen size={14} aria-hidden="true" /> Re-read Chapter{' '}
                {sourceLesson.dayNumber}
              </button>
            )}
          </div>

          <QuestionRunner
            question={currentItem.question}
            primarySubmit
            onAnswered={(ok) => {
              recordAnswer(currentItem.question.id, ok, 'review');
            }}
            actionLabel={queueItems.length > 1 ? 'Next review question' : 'Finish review'}
            onContinue={() => setCurrentId(pickNextReviewId(orderedIds, activeId))}
          />
        </div>
      )}
    </main>
  );
};
