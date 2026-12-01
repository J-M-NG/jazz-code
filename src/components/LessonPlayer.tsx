import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, Flame, X, Zap } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { useProgress } from '../state/ProgressContext';
import { LessonCardView } from './LessonCardView';
import { QuestionRunner } from './QuestionRunner';

interface LessonPlayerProps {
  lesson: Lesson;
  nextLesson: Lesson | null;
  onClose: () => void;
  onOpenNext: (lesson: Lesson) => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  nextLesson,
  onClose,
  onOpenNext,
}) => {
  const { progress, completeLesson, recordAnswer } = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [completionResult, setCompletionResult] = useState<{
    earnedXp: number;
    streakBonusXp: number;
    alreadyCompleted: boolean;
  } | null>(null);

  const totalSteps = lesson.cards.length + lesson.checks.length;
  const isFinished = stepIndex >= totalSteps;

  useEffect(() => {
    setStepIndex(0);
    setCompletionResult(null);
  }, [lesson.id]);

  const handleNextCard = () => {
    if (stepIndex < lesson.cards.length) {
      const next = stepIndex + 1;
      setStepIndex(next);
    }
  };

  const handleQuestionAnswered = (questionId: string, isCorrect: boolean) => {
    recordAnswer(questionId, isCorrect, 'lesson');
  };

  const handleQuestionContinue = () => {
    const next = stepIndex + 1;
    if (next >= totalSteps) {
      const result = completeLesson(lesson.id, lesson.xpReward);
      setCompletionResult(result);
    }
    setStepIndex(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && stepIndex < lesson.cards.length) {
        handleNextCard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <main className="jc-lesson-main">
      <div className="jc-player-topbar">
        <button
          type="button"
          className="jc-icon-btn"
          aria-label="Exit lesson"
          onClick={onClose}
        >
          <X size={18} />
        </button>
        <div className="jc-segments" aria-label="Lesson progress">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            let cls = 'jc-segment';
            if (idx < stepIndex || isFinished) cls += ' done';
            else if (idx === stepIndex) cls += ' active';
            return <div key={idx} className={cls} />;
          })}
        </div>
        <span style={{ fontSize: '0.78rem', color: 'var(--jc-text-muted)', fontWeight: 600 }}>
          Day {lesson.dayNumber}
        </span>
      </div>

      {!isFinished ? (
        <div className="jc-card">
          {stepIndex < lesson.cards.length ? (
            <>
              <LessonCardView card={lesson.cards[stepIndex]} />
              <div className="jc-player-footer">
                <button
                  type="button"
                  className="jc-btn jc-btn-ghost"
                  disabled={stepIndex === 0}
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                >
                  <ArrowLeft size={16} /> Back
                </button>
                <button
                  type="button"
                  className="jc-btn jc-btn-primary"
                  onClick={handleNextCard}
                >
                  {stepIndex === lesson.cards.length - 1 ? 'Start Check' : 'Continue'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <QuestionRunner
              question={lesson.checks[stepIndex - lesson.cards.length]}
              onAnswered={(ok) =>
                handleQuestionAnswered(
                  lesson.checks[stepIndex - lesson.cards.length].id,
                  ok
                )
              }
              actionLabel={stepIndex === totalSteps - 1 ? 'Finish Lesson' : 'Next Check'}
              onContinue={handleQuestionContinue}
            />
          )}
        </div>
      ) : (
        <div className="jc-card jc-animate-in" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              margin: '0 auto 14px',
              background: 'var(--jc-primary-soft)',
              color: 'var(--jc-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Award size={30} />
          </div>
          <h2 className="jc-card-title">Day {lesson.dayNumber} Complete!</h2>
          <p style={{ color: 'var(--jc-text-muted)', marginBottom: 20 }}>{lesson.title}</p>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 24,
            }}
          >
            <span className="jc-pill jc-pill-xp">
              <Zap size={15} />
              {completionResult?.alreadyCompleted
                ? 'Practice Replay (+0 XP)'
                : `+${(completionResult?.earnedXp ?? 0) + (completionResult?.streakBonusXp ?? 0)} XP`}
            </span>
            <span className="jc-pill jc-pill-streak">
              <Flame size={15} /> {progress.streakCount} day streak
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="jc-btn jc-btn-secondary" onClick={onClose}>
              Back to Track
            </button>
            {nextLesson && (
              <button
                type="button"
                className="jc-btn jc-btn-primary"
                onClick={() => onOpenNext(nextLesson)}
              >
                Next: Day {nextLesson.dayNumber} <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
};
