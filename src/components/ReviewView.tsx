import React, { useMemo, useState } from 'react';
import { BookOpen, RefreshCw } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { LESSON_BY_ID, QUESTION_BY_ID } from '../data/units';
import { getDueReviewIds, useProgress } from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';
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
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [practiceUpcoming, setPracticeUpcoming] = useState(false);

  const today = getLocalDateString();

  const allQuestionsMap = useMemo(() => {
    const map = new Map(QUESTION_BY_ID);
    for (const dq of DAILY_QUESTIONS) {
      map.set(dq.id, dq);
    }
    return map;
  }, []);

  const dueIds = useMemo(
    () =>
      getDueReviewIds(progress.reviewSchedule, today).filter((id) =>
        allQuestionsMap.has(id)
      ),
    [progress.reviewSchedule, today, allQuestionsMap]
  );

  const upcomingItems = useMemo(() => {
    const dueSet = new Set(dueIds);
    return Object.entries(progress.reviewSchedule)
      .filter(([id]) => !dueSet.has(id) && allQuestionsMap.has(id))
      .sort(([idA, a], [idB, b]) => {
        const dateCmp = a.dueAt.localeCompare(b.dueAt);
        if (dateCmp !== 0) return dateCmp;
        if (a.box !== b.box) return a.box - b.box;
        return idA.localeCompare(idB);
      })
      .map(([id, item]) => ({ id, item }));
  }, [progress.reviewSchedule, dueIds, allQuestionsMap]);

  const upcomingIds = useMemo(
    () => upcomingItems.map((entry) => entry.id),
    [upcomingItems]
  );

  const isPractisingUpcoming = dueIds.length === 0 && practiceUpcoming && upcomingIds.length > 0;
  const activePoolIds = dueIds.length > 0 ? dueIds : isPractisingUpcoming ? upcomingIds : [];

  const nextPoolId =
    currentId !== null && activePoolIds.includes(currentId)
      ? currentId
      : (activePoolIds[0] ?? null);

  if (nextPoolId !== currentId && pinnedId === null) {
    setCurrentId(nextPoolId);
  }

  const activeId = pinnedId ?? nextPoolId;
  const currentQuestion = activeId ? allQuestionsMap.get(activeId) : undefined;
  const currentSchedule = activeId ? progress.reviewSchedule[activeId] : undefined;
  const sourceLesson = currentQuestion?.lessonId
    ? LESSON_BY_ID.get(currentQuestion.lessonId)
    : undefined;

  return (
    <main id="main" className="jc-page-narrow">
      <div className="jc-chapter__header">
        <h1>Review queue</h1>
        <p className="jc-chapter__deck">
          Any question you miss in a chapter or Daily tradeoff is scheduled here on a spaced
          review cadence until you master it.
        </p>
        <div style={{ marginTop: 'var(--jm-space-3)' }}>
          <span
            className={`jm-status ${dueIds.length > 0 ? 'jm-status--warning' : 'jm-status--success'} jm-num`}
          >
            Due today: {dueIds.length}
          </span>
        </div>
      </div>

      {!currentQuestion ? (
        <div className="jm-stack">
          <p className="jc-prose" style={{ color: 'var(--jm-colour-text-secondary)', margin: 0 }}>
            {upcomingItems.length > 0
              ? `You are caught up for today. ${upcomingItems.length} scheduled ${
                  upcomingItems.length === 1 ? 'question is' : 'questions are'
                } due later (next due ${upcomingItems[0].item.dueAt}).`
              : "Your review schedule is clear. Read a chapter from the Contents page or try today's Daily tradeoff."}
          </p>
          {upcomingItems.length > 0 && (
            <div>
              <button
                type="button"
                className="jm-button jm-button--secondary"
                onClick={() => {
                  setPracticeUpcoming(true);
                  setCurrentId(upcomingIds[0] ?? null);
                }}
              >
                <RefreshCw size={16} aria-hidden="true" /> Practise upcoming items
              </button>
            </div>
          )}
        </div>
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
              {isPractisingUpcoming
                ? `Practising upcoming (${upcomingItems.length} scheduled)`
                : `Due today: ${dueIds.length}`}
              {currentSchedule ? ` · Box ${currentSchedule.box}` : ''}
            </span>
            <div className="jm-cluster">
              {isPractisingUpcoming && (
                <button
                  type="button"
                  className="jm-button jm-button--ghost"
                  onClick={() => {
                    setPinnedId(null);
                    setPracticeUpcoming(false);
                  }}
                  style={{
                    padding: 'var(--jm-space-1) var(--jm-space-2)',
                    fontSize: 'var(--jm-font-size-xs)',
                  }}
                >
                  Stop practising
                </button>
              )}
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
          </div>

          <QuestionRunner
            question={currentQuestion}
            primarySubmit
            onAnswered={(ok) => {
              setPinnedId(currentQuestion.id);
              recordAnswer(currentQuestion.id, ok, 'review');
            }}
            actionLabel={
              activePoolIds.some((id) => id !== currentQuestion.id)
                ? 'Next review question'
                : 'Finish review'
            }
            onContinue={() => {
              const hasMore = activePoolIds.some((id) => id !== currentQuestion.id);
              const nextId = pickNextReviewId(activePoolIds, currentQuestion.id);
              setPinnedId(null);
              setCurrentId(nextId);
              if (isPractisingUpcoming && !hasMore) {
                setPracticeUpcoming(false);
              }
            }}
          />
        </div>
      )}
    </main>
  );
};
