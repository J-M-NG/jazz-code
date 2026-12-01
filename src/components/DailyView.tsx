import React, { useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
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
    <div className="jc-animate-in">
      <div className="jc-section-header">
        <h1 className="jc-section-title">Daily Tradeoff</h1>
        <p className="jc-section-subtitle">
          One real-world SparkNote decision a day to sharpen your vibecoder instincts.
        </p>
      </div>

      {alreadyCompletedToday && !isPracticeMode && !answeredTodayInSession ? (
        <div className="jc-card" style={{ textAlign: 'center', padding: '28px 20px' }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              margin: '0 auto 12px',
              background: 'var(--jc-primary-soft)',
              color: 'var(--jc-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={26} />
          </div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 6 }}>
            Today&apos;s Tradeoff Complete
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--jc-text-muted)', marginBottom: 18 }}>
            You already banked today&apos;s daily XP. Want to keep warming up?
          </p>
          <button
            type="button"
            className="jc-btn jc-btn-primary"
            onClick={pickRandomPractice}
          >
            <RefreshCw size={16} /> Practice Another Tradeoff
          </button>
        </div>
      ) : (
        <div className="jc-card">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 12,
            }}
          >
            <span className="jc-pill jc-pill-xp">
              <Sparkles size={14} />
              {isPracticeMode ? 'Practice Mode (+0 XP)' : "Today's Question (+20 XP)"}
            </span>
          </div>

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
            actionLabel="Practice Another Tradeoff"
            onContinue={pickRandomPractice}
          />
        </div>
      )}
    </div>
  );
};
