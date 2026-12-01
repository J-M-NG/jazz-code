import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2 } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { LESSON_BY_ID, QUESTION_BY_ID } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { QuestionRunner } from './QuestionRunner';

interface ReviewViewProps {
  onOpenLesson: (lesson: Lesson) => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({ onOpenLesson }) => {
  const { progress, recordAnswer } = useProgress();
  const [sessionIndex, setSessionIndex] = useState(0);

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

  const currentItem = queueItems[sessionIndex % Math.max(1, queueItems.length)];
  const sourceLesson = currentItem?.question.lessonId
    ? LESSON_BY_ID.get(currentItem.question.lessonId)
    : undefined;

  return (
    <div className="jm-stack">
      <div>
        <h1>Review queue</h1>
        <p className="jm-secondary-text" style={{ marginTop: 'var(--jm-space-1)' }}>
          Questions you missed appear here. Answer one right to graduate it and earn +10 XP.
        </p>
      </div>

      {queueItems.length === 0 ? (
        <div className="jm-panel jm-empty">
          <CheckCircle2
            size={28}
            aria-hidden="true"
            style={{ color: 'var(--jm-colour-success-text)', marginBottom: 'var(--jm-space-2)' }}
          />
          <p className="jm-empty__title">Nothing left to review</p>
          <p className="jm-secondary-text">
            No missed questions waiting. Keep going on the Track or try today&apos;s Daily tradeoff.
          </p>
        </div>
      ) : (
        <article className="jm-card">
          <div className="jm-card__header">
            <div className="jm-cluster" style={{ justifyContent: 'space-between', width: '100%' }}>
              <span className="jm-tag jm-tag--warning jm-num">
                {queueItems.length} {queueItems.length === 1 ? 'item' : 'items'} left
              </span>
              <div className="jm-cluster">
                <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
                  Missed {currentItem.record.wrongCount}x
                </span>
                {sourceLesson && (
                  <button
                    type="button"
                    className="jm-button jm-button--ghost"
                    onClick={() => onOpenLesson(sourceLesson)}
                    style={{ padding: 'var(--jm-space-1) var(--jm-space-2)', fontSize: 'var(--jm-font-size-xs)' }}
                  >
                    <BookOpen size={14} aria-hidden="true" />
                    Review Day {sourceLesson.dayNumber}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="jm-card__body">
            <QuestionRunner
              question={currentItem.question}
              onAnswered={(ok) => {
                recordAnswer(currentItem.question.id, ok, 'review');
              }}
              actionLabel={queueItems.length > 1 ? 'Next review item' : 'Done'}
              onContinue={() => setSessionIndex((i) => i + 1)}
            />
          </div>
        </article>
      )}
    </div>
  );
};
