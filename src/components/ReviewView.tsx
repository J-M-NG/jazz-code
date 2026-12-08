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
      <header className="jc-page-header">
        <h1>Review queue</h1>
        <p className="jc-chapter__deck">
          Any question you miss in a chapter or Daily tradeoff is scheduled here on a spaced
          review cadence until you master it.
        </p>
        <div className="jc-page-header__meta">
          <span
            className={`jm-status ${dueIds.length > 0 ? 'jm-status--warning' : 'jm-status--success'} jm-num`}
          >
            Due today: {dueIds.length}
          </span>
        </div>
      </header>

      {!currentQuestion ? (
        <div className="jm-stack">
          <p className="jc-prose jm-secondary-text">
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
                className="jm-button jm-button--tonal"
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
        <section className="jc-question-stage" aria-label="Active review question">
          <div className="jc-question-stage__bar">
            <ul className="jm-meta jm-num jc-question-stage__meta">
              {isPractisingUpcoming && (
                <li>Practising upcoming ({upcomingItems.length} scheduled)</li>
              )}
              {currentSchedule && <li>Box {currentSchedule.box}</li>}
              {!isPractisingUpcoming && !currentSchedule && <li>Scheduled review</li>}
            </ul>
            <div className="jm-cluster">
              {isPractisingUpcoming && (
                <button
                  type="button"
                  className="jm-button jm-button--ghost jc-btn-xs"
                  onClick={() => {
                    setPinnedId(null);
                    setPracticeUpcoming(false);
                  }}
                >
                  Stop practising
                </button>
              )}
              {sourceLesson && (
                <button
                  type="button"
                  className="jm-button jm-button--ghost jc-btn-xs"
                  onClick={() => onOpenLesson(sourceLesson)}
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
        </section>
      )}
    </main>
  );
};
