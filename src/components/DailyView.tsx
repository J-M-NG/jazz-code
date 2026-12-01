import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { DAILY_QUESTIONS } from '../data/dailyQuestions';
import { useProgress } from '../state/ProgressContext';
import { getLocalDateString, hashDateString } from '../state/gamification';
import { QuestionRunner } from './QuestionRunner';

export const DailyView: React.FC = () => {
  const { progress, recordAnswer } = useProgress();
  const today = getLocalDateString();
  const alreadyCompletedToday = progress.dailyCompletedDates.includes(today);

  const todaysQuestion = useMemo(() => {
    const idx = hashDateString(today) % DAILY_QUESTIONS.length;
    return DAILY_QUESTIONS[idx];
  }, [today]);

  const [practiceQuestionIndex, setPracticeQuestionIndex] = useState<number | null>(null);
  const [answeredTodayInSession, setAnsweredTodayInSession] = useState(false);

  const activeQuestion =
    practiceQuestionIndex !== null
      ? DAILY_QUESTIONS[practiceQuestionIndex]
      : todaysQuestion;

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
      <div className="jc-chapter__header">
        <h1>Daily tradeoff</h1>
        <p className="jc-chapter__deck">
          One architectural decision a day to keep your system-design instincts sharp.
        </p>
      </div>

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
        <QuestionRunner
          question={activeQuestion}
          primarySubmit
          onAnswered={(ok) => {
            if (!isPracticeMode) {
              setAnsweredTodayInSession(true);
              recordAnswer(activeQuestion.id, ok, 'daily');
            } else {
              recordAnswer(activeQuestion.id, ok, 'daily-practice');
            }
          }}
          actionLabel="Practise another scenario"
          onContinue={pickRandomPractice}
        />
      )}
    </main>
  );
};
