import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, X } from 'lucide-react';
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
      setStepIndex(stepIndex + 1);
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
    <main id="main" className="jc-lesson-main">
      <div className="jc-player-bar">
        <button
          type="button"
          className="jm-button jm-button--ghost"
          aria-label="Exit lesson"
          onClick={onClose}
          style={{ padding: 'var(--jm-space-1) var(--jm-space-2)' }}
        >
          <X size={18} />
        </button>
        <div className="jm-progress-segments" aria-label="Lesson progress">
          {Array.from({ length: totalSteps }).map((_, idx) => {
            let cls = 'jm-progress-segments__item';
            if (idx < stepIndex || isFinished) cls += ' jm-progress-segments__item--done';
            else if (idx === stepIndex) cls += ' jm-progress-segments__item--active';
            return <div key={idx} className={cls} />;
          })}
        </div>
        <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
          Day {lesson.dayNumber}
        </span>
      </div>

      {!isFinished ? (
        <article className="jm-card">
          <div className="jm-card__body">
            {stepIndex < lesson.cards.length ? (
              <>
                <LessonCardView card={lesson.cards[stepIndex]} />
                <div className="jc-player-footer">
                  <button
                    type="button"
                    className="jm-button jm-button--ghost"
                    disabled={stepIndex === 0}
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={16} aria-hidden="true" /> Back
                  </button>
                  <button type="button" className="jm-button" onClick={handleNextCard}>
                    {stepIndex === lesson.cards.length - 1 ? 'Start check' : 'Continue'}
                    <ArrowRight size={16} aria-hidden="true" />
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
                actionLabel={stepIndex === totalSteps - 1 ? 'Finish lesson' : 'Next check'}
                onContinue={handleQuestionContinue}
              />
            )}
          </div>
        </article>
      ) : (
        <article className="jm-card">
          <div className="jm-card__body jm-stack" style={{ textAlign: 'center', padding: 'var(--jm-space-6)' }}>
            <div>
              <Award size={36} aria-hidden="true" style={{ color: 'var(--jm-colour-accent)' }} />
            </div>
            <h1 style={{ margin: 0 }}>Day {lesson.dayNumber} complete</h1>
            <p className="jm-secondary-text" style={{ margin: 0 }}>
              {lesson.title}
            </p>
            <div className="jm-cluster" style={{ justifyContent: 'center' }}>
              <span className="jm-tag jm-tag--success jm-num">
                {completionResult?.alreadyCompleted
                  ? 'Practice replay (+0 XP)'
                  : `+${(completionResult?.earnedXp ?? 0) + (completionResult?.streakBonusXp ?? 0)} XP`}
              </span>
              <span className="jm-tag jm-tag--info jm-num">
                {progress.streakCount} day streak
              </span>
            </div>
            <div className="jm-cluster" style={{ justifyContent: 'center' }}>
              <button type="button" className="jm-button jm-button--secondary" onClick={onClose}>
                Back to track
              </button>
              {nextLesson && (
                <button
                  type="button"
                  className="jm-button"
                  onClick={() => onOpenNext(nextLesson)}
                >
                  Next: Day {nextLesson.dayNumber} <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </article>
      )}
    </main>
  );
};
