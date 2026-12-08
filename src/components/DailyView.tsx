import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { Question } from '../types/curriculum';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { useProgress } from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';
import { QuestionRunner } from './QuestionRunner';

export const DailyView: React.FC = () => {
  const { progress, recordAnswer } = useProgress();
  const today = getLocalDateString();
  const alreadyCompletedToday = progress.dailyCompletedDates.includes(today);

  const queueLength = progress.dailyOrder.length;
  const currentPosition = queueLength > 0 ? progress.dailyIndex % queueLength : 0;

  const todaysQuestion = useMemo(() => {
    const questionId =
      queueLength > 0 ? progress.dailyOrder[currentPosition] : undefined;
    return DAILY_QUESTIONS.find((q) => q.id === questionId) ?? DAILY_QUESTIONS[0];
  }, [progress.dailyOrder, queueLength, currentPosition]);

  const [practiceQuestionIndex, setPracticeQuestionIndex] = useState<number | null>(null);
  const [answeredTodayInSession, setAnsweredTodayInSession] = useState(false);
  const [sessionDailySnapshot, setSessionDailySnapshot] = useState<{
    question: Question;
    position: number;
  } | null>(null);

  const displayedDailyQuestion =
    answeredTodayInSession && sessionDailySnapshot
      ? sessionDailySnapshot.question
      : todaysQuestion;
  const displayedDailyPosition =
    answeredTodayInSession && sessionDailySnapshot
      ? sessionDailySnapshot.position
      : currentPosition;

  const activeQuestion =
    practiceQuestionIndex !== null
      ? DAILY_QUESTIONS[practiceQuestionIndex]
      : displayedDailyQuestion;

  const isPracticeMode = practiceQuestionIndex !== null;

  const pickRandomPractice = () => {
    const currentId = activeQuestion.id;
    const candidates = DAILY_QUESTIONS.map((q, idx) => ({ q, idx })).filter(
      (item) => item.q.id !== currentId
    );
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen) setPracticeQuestionIndex(chosen.idx);
  };

  return (
    <main id="main" className="jc-page-narrow">
      <header className="jc-page-header">
        <h1>Daily tradeoff</h1>
        <p className="jc-chapter__deck">
          One architectural decision a day to keep your system-design instincts sharp.
        </p>
      </header>

      {alreadyCompletedToday && !isPracticeMode && !answeredTodayInSession ? (
        <div className="jm-stack">
          <div className="jm-banner jm-banner--success" role="status">
            <p className="jm-banner__title">Today&apos;s tradeoff is complete</p>
            <p style={{ margin: 0 }}>
              Come back tomorrow for a new daily scenario, or draw another question from the
              archive below.
            </p>
          </div>
          <div>
            <button type="button" className="jm-button" onClick={pickRandomPractice}>
              <RefreshCw size={16} aria-hidden="true" /> Practise another scenario
            </button>
          </div>
        </div>
      ) : (
        <section className="jc-question-stage" aria-label="Daily tradeoff scenario">
          <div className="jc-question-stage__bar">
            <span className="jm-secondary-text jm-num jc-question-stage__meta">
              {isPracticeMode
                ? 'Archive practice'
                : `Question ${displayedDailyPosition + 1} of ${DAILY_QUESTIONS.length}`}
            </span>
          </div>
          <QuestionRunner
            question={activeQuestion}
            primarySubmit
            onAnswered={(ok) => {
              if (!isPracticeMode) {
                setSessionDailySnapshot({
                  question: todaysQuestion,
                  position: currentPosition,
                });
                setAnsweredTodayInSession(true);
                recordAnswer(activeQuestion.id, ok, 'daily');
              } else {
                recordAnswer(activeQuestion.id, ok, 'daily-practice');
              }
            }}
            actionLabel="Practise another scenario"
            onContinue={pickRandomPractice}
          />
        </section>
      )}
    </main>
  );
};
