import React, { useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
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
    <div className="jm-stack">
      <div>
        <h1>Daily tradeoff</h1>
        <p className="jm-secondary-text" style={{ marginTop: 'var(--jm-space-1)' }}>
          One real-world SparkNote decision a day to sharpen your vibecoder instincts.
        </p>
      </div>

      {alreadyCompletedToday && !isPracticeMode && !answeredTodayInSession ? (
        <div className="jm-panel jm-empty">
          <CheckCircle2
            size={28}
            aria-hidden="true"
            style={{ color: 'var(--jm-colour-success-text)', marginBottom: 'var(--jm-space-2)' }}
          />
          <p className="jm-empty__title">Today&apos;s tradeoff is complete</p>
          <p className="jm-secondary-text">
            You already banked today&apos;s daily XP. Want to keep practising?
          </p>
          <div style={{ marginTop: 'var(--jm-space-4)' }}>
            <button type="button" className="jm-button" onClick={pickRandomPractice}>
              <RefreshCw size={16} aria-hidden="true" /> Practise another tradeoff
            </button>
          </div>
        </div>
      ) : (
        <article className="jm-card">
          <div className="jm-card__header">
            <span className={`jm-tag ${isPracticeMode ? 'jm-tag--info' : 'jm-tag--success'} jm-num`}>
              {isPracticeMode ? 'Practice mode (+0 XP)' : "Today's question (+20 XP)"}
            </span>
          </div>
          <div className="jm-card__body">
            <QuestionRunner
              question={activeQuestion}
              onAnswered={(ok) => {
                if (!isPracticeMode) {
                  setAnsweredTodayInSession(true);
                  recordAnswer(activeQuestion.id, ok, 'daily');
                } else {
                  recordAnswer(activeQuestion.id, ok, 'daily-practice');
                }
              }}
              actionLabel="Practise another tradeoff"
              onContinue={pickRandomPractice}
            />
          </div>
        </article>
      )}
    </div>
  );
};
