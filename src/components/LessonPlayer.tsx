import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { ALL_LESSONS, ALL_UNITS } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { LessonCardView, splitIntoShortParagraphs } from './LessonCardView';
import { QuestionRunner } from './QuestionRunner';
import { renderInlineCode } from '../utils/formatText';
import { readingMinutes } from '../utils/readingTime';

interface LessonPlayerProps {
  lesson: Lesson;
  prevLesson: Lesson | null;
  nextLesson: Lesson | null;
  onClose: () => void;
  onOpenLesson: (lesson: Lesson) => void;
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  prevLesson,
  nextLesson,
  onClose,
  onOpenLesson,
}) => {
  const { progress, completeLesson, recordAnswer } = useProgress();
  const [answeredIds, setAnsweredIds] = useState<Record<string, boolean>>({});
  const [sessionHadMisses, setSessionHadMisses] = useState(false);
  const [markedCompleteInSession, setMarkedCompleteInSession] = useState(false);
  const [showChecks, setShowChecks] = useState(lesson.kind === 'checkpoint');

  const unit = ALL_UNITS.find((u) => u.id === lesson.unitId);
  const storedStatus =
    progress.lessonStatus[lesson.id] ??
    (progress.completedLessonIds.includes(lesson.id) ? 'read' : undefined);
  const isCompleted = markedCompleteInSession || storedStatus !== undefined;

  useEffect(() => {
    setAnsweredIds({});
    setSessionHadMisses(false);
    setMarkedCompleteInSession(false);
    setShowChecks(lesson.kind === 'checkpoint');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [lesson.id, lesson.kind]);

  const handleAnswered = (questionId: string, isCorrect: boolean) => {
    recordAnswer(questionId, isCorrect, 'lesson');
    const nextHadMisses = sessionHadMisses || !isCorrect;
    if (!isCorrect) {
      setSessionHadMisses(true);
    }
    const next = { ...answeredIds, [questionId]: true };
    setAnsweredIds(next);
    const allAnswered = lesson.checks.every((q) => next[q.id]);
    if (allAnswered && !markedCompleteInSession) {
      completeLesson(lesson.id, lesson.xpReward, nextHadMisses);
      setMarkedCompleteInSession(true);
    }
  };

  return (
    <main id="main" className="jc-chapter">
      <nav className="jm-breadcrumbs" aria-label="Breadcrumb" style={{ marginBottom: 'var(--jm-space-4)' }}>
        <ol>
          <li>
            <a
              href="#contents"
              onClick={(e) => {
                e.preventDefault();
                onClose();
              }}
            >
              Contents
            </a>
          </li>
          {unit && (
            <li>
              <a
                href="#contents"
                onClick={(e) => {
                  e.preventDefault();
                  onClose();
                }}
              >
                <span className="jc-crumb-full">
                  Part {unit.number}: {unit.title}
                </span>
                <span className="jc-crumb-short">Part {unit.number}</span>
              </a>
            </li>
          )}
          <li aria-current="page">Chapter {lesson.dayNumber}</li>
        </ol>
      </nav>

      <article>
        <header className="jc-chapter__header">
          <div className="jc-chapter__kicker">
            <span>
              Chapter {lesson.dayNumber} of {ALL_LESSONS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>{readingMinutes(lesson)} min read</span>
            {lesson.kind === 'incident' && (
              <span className="jm-tag jm-tag--error">Incident</span>
            )}
            {lesson.kind === 'checkpoint' && (
              <span className="jm-tag jm-tag--info">Checkpoint</span>
            )}
            {storedStatus === 'mastered' ? (
              <span className="jm-tag jm-tag--success">
                <Check size={12} aria-hidden="true" /> Mastered
              </span>
            ) : isCompleted ? (
              <span className="jm-tag jm-tag--info">
                <Check size={12} aria-hidden="true" /> Read
              </span>
            ) : null}
          </div>
          <h1 style={{ margin: 0 }}>{lesson.title}</h1>
          <p className="jc-chapter__deck">{renderInlineCode(lesson.subtitle)}</p>
        </header>

        {(() => {
          const firstStoryIdx = lesson.cards.findIndex((c) => c.type === 'story');
          const firstVisualIdx = lesson.cards.findIndex(
            (c) => c.type === 'diagram' || c.type === 'comparison'
          );
          const firstStoryCard = firstStoryIdx >= 0 ? lesson.cards[firstStoryIdx] : undefined;
          const firstVisualCard = firstVisualIdx >= 0 ? lesson.cards[firstVisualIdx] : undefined;
          const canInterleave =
            firstStoryCard?.type === 'story' &&
            firstVisualCard !== undefined &&
            splitIntoShortParagraphs(firstStoryCard.body).length >= 3;

          return lesson.cards.map((card, idx) => {
            if (canInterleave && idx === firstVisualIdx) {
              return null;
            }
            return (
              <LessonCardView
                key={`${lesson.id}-card-${idx}`}
                card={card}
                interleavedVisual={
                  canInterleave && idx === firstStoryIdx ? (
                    <LessonCardView card={firstVisualCard} />
                  ) : undefined
                }
              />
            );
          });
        })()}

        <section className="jc-check-section" aria-labelledby="jc-check-heading">
          {!showChecks ? (
            <div className="jc-check-gate">
              <div>
                <h2 id="jc-check-heading" style={{ margin: 0 }}>
                  Ready to check your understanding?
                </h2>
                <p
                  className="jm-secondary-text"
                  style={{ margin: 'var(--jm-space-1) 0 0', fontSize: 'var(--jm-font-size-md)' }}
                >
                  One quick scenario to mark this chapter as read.
                </p>
              </div>
              <button
                type="button"
                className="jm-button"
                onClick={() => setShowChecks(true)}
              >
                Start check <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 'var(--jm-space-4)' }}>
                <h2 id="jc-check-heading" style={{ margin: 0 }}>
                  {lesson.checks.length > 1
                    ? `Check your understanding (${lesson.checks.length} questions)`
                    : 'Check your understanding'}
                </h2>
                <p
                  className="jm-secondary-text"
                  style={{ margin: 'var(--jm-space-1) 0 0', fontSize: 'var(--jm-font-size-md)' }}
                >
                  Answer {lesson.checks.length > 1 ? 'each question' : 'the question'} below to
                  mark this chapter as read.
                </p>
              </div>

              {lesson.checks.map((question, qIdx) => (
                <div key={question.id} className="jc-check-item">
                  {lesson.checks.length > 1 && (
                    <p
                      className="jm-secondary-text jm-num"
                      style={{
                        fontSize: 'var(--jm-font-size-sm)',
                        margin: '0 0 var(--jm-space-2)',
                      }}
                    >
                      Question {qIdx + 1} of {lesson.checks.length}
                    </p>
                  )}
                  <QuestionRunner
                    question={question}
                    hideTopicTag
                    primarySubmit={lesson.checks.length === 1}
                    onAnswered={(ok) => handleAnswered(question.id, ok)}
                  />
                </div>
              ))}

              {isCompleted && (
                <div
                  className={`jm-banner ${
                    storedStatus === 'mastered' ? 'jm-banner--success' : 'jm-banner--info'
                  }`}
                  role="status"
                  style={{ marginTop: 'var(--jm-space-5)' }}
                >
                  <p className="jm-banner__title">
                    {storedStatus === 'mastered'
                      ? `Chapter ${lesson.dayNumber} mastered`
                      : `Chapter ${lesson.dayNumber} marked as read`}
                  </p>
                  <p style={{ margin: 0 }}>
                    {storedStatus !== 'mastered' &&
                      'Missed checks were scheduled in Review. '}
                    {nextLesson
                      ? `Up next: Chapter ${nextLesson.dayNumber}, ${nextLesson.title}.`
                      : 'You have reached the final chapter of Jazz Code.'}
                  </p>
                </div>
              )}
            </>
          )}
        </section>

        <nav className="jc-chapter-pager" aria-label="Chapter navigation">
          {prevLesson ? (
            <button
              type="button"
              className="jm-button jm-button--secondary"
              onClick={() => onOpenLesson(prevLesson)}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Chapter {prevLesson.dayNumber}
            </button>
          ) : (
            <button
              type="button"
              className="jm-button jm-button--ghost"
              onClick={onClose}
            >
              <ArrowLeft size={16} aria-hidden="true" /> Back to contents
            </button>
          )}

          {nextLesson ? (
            <button
              type="button"
              className="jm-button jm-button--secondary"
              onClick={() => onOpenLesson(nextLesson)}
            >
              Chapter {nextLesson.dayNumber}: {nextLesson.title}{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="jm-button jm-button--secondary" onClick={onClose}>
              Return to contents
            </button>
          )}
        </nav>
      </article>
    </main>
  );
};
