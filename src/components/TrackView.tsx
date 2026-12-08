import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { ALL_LESSONS, ALL_UNITS } from '../data/units';
import { getDueReviewIds, useProgress } from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';
import { findActiveUnitNumber } from '../utils/scrollSpy';
import { readingMinutes } from '../utils/readingTime';

interface TrackViewProps {
  onStartLesson: (lesson: Lesson) => void;
  onOpenFullMap: () => void;
}

export const TrackView: React.FC<TrackViewProps> = ({ onStartLesson, onOpenFullMap }) => {
  const { progress } = useProgress();
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const [currentPartTitle, setCurrentPartTitle] = useState<string>(
    `Part 1: ${ALL_UNITS[0].title}`
  );

  const getLessonStatus = (lessonId: string): 'unread' | 'read' | 'mastered' =>
    progress.lessonStatus[lessonId] ??
    (progress.completedLessonIds.includes(lessonId) ? 'read' : 'unread');

  const nextUnreadLesson =
    ALL_LESSONS.find((l) => getLessonStatus(l.id) === 'unread') ?? ALL_LESSONS[0];

  const readCount = ALL_LESSONS.filter((l) => getLessonStatus(l.id) !== 'unread').length;
  const masteredCount = ALL_LESSONS.filter((l) => getLessonStatus(l.id) === 'mastered').length;
  const dueCount = getDueReviewIds(progress.reviewSchedule, getLocalDateString()).length;

  useEffect(() => {
    const sections = ALL_UNITS.map((u) => ({
      unit: u,
      el: document.getElementById(`part-${u.number}`),
    })).filter(
      (item): item is { unit: (typeof ALL_UNITS)[number]; el: HTMLElement } =>
        item.el !== null
    );

    if (sections.length === 0) return;

    let rafId = 0;

    const updateActivePart = () => {
      rafId = 0;
      const thresholdTop = Math.min(Math.max(140, Math.round(window.innerHeight * 0.25)), 240);
      const docHeight = document.documentElement.scrollHeight;
      const canScroll = docHeight > window.innerHeight + 4;
      const atBottom =
        canScroll && window.innerHeight + window.scrollY >= docHeight - 4;

      const activeNumber = findActiveUnitNumber(
        sections.map(({ unit, el }) => ({
          unitNumber: unit.number,
          top: el.getBoundingClientRect().top,
        })),
        { thresholdTop, atBottom }
      );

      const activeUnit = ALL_UNITS.find((u) => u.number === activeNumber);
      if (activeUnit) {
        const nextTitle = `Part ${activeUnit.number}: ${activeUnit.title}`;
        setCurrentPartTitle((prev) => (prev === nextTitle ? prev : nextTitle));
      }
    };

    const onScrollOrResize = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActivePart);
    };

    updateActivePart();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  const scrollToPart = (unitNumber: number, title: string) => {
    const el = document.getElementById(`part-${unitNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setCurrentPartTitle(`Part ${unitNumber}: ${title}`);
    }
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  };

  return (
    <main id="main" className="jm-container jm-with-toc" style={{ paddingBottom: 'var(--jm-space-9)' }}>
      <div className="jm-with-toc__intro">
        <h1>System design for vibecoders</h1>
        <p className="jc-manual-lead">
          Forty short chapters on how web apps work, where AI tools cut corners, and what to
          tell your AI before you ship.
        </p>

        <div className="jc-continue-strip">
          <div>
            <div style={{ fontWeight: 'var(--jm-font-weight-semibold)', fontSize: 'var(--jm-font-size-lg)' }}>
              {readCount === 0 ? 'Start with Chapter 1: ' : `Up next, Chapter ${nextUnreadLesson.dayNumber}: `}
              {nextUnreadLesson.title}
            </div>
            <div
              className="jm-secondary-text jm-num"
              style={{ fontSize: 'var(--jm-font-size-md)', marginTop: 'var(--jm-space-1)' }}
            >
              {readCount} of {ALL_LESSONS.length} chapters read · {masteredCount} mastered
              {dueCount > 0 ? ` · ${dueCount} due today` : ''}
            </div>
          </div>
          <div className="jm-cluster">
            <button
              type="button"
              className="jm-button jm-button--secondary"
              onClick={onOpenFullMap}
            >
              Architecture map
            </button>
            <button
              type="button"
              className="jm-button"
              onClick={() => onStartLesson(nextUnreadLesson)}
            >
              Read Chapter {nextUnreadLesson.dayNumber}{' '}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <nav className="jm-toc" aria-label="Parts">
        <details ref={detailsRef} className="jm-toc__details">
          <summary className="jm-toc__summary">
            Parts <span className="jm-toc__current">{currentPartTitle}</span>
          </summary>
          <p className="jm-toc__title">Parts</p>
          <ol className="jm-toc__list">
            {ALL_UNITS.map((unit) => {
              const label = `Part ${unit.number}: ${unit.title}`;
              const isActive = currentPartTitle === label;
              return (
                <li key={unit.id}>
                  <a
                    href={`#part-${unit.number}`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToPart(unit.number, unit.title);
                    }}
                  >
                    Part {unit.number}: {unit.title}
                  </a>
                </li>
              );
            })}
          </ol>
        </details>
      </nav>

      <div className="jm-with-toc__main">
        {ALL_UNITS.map((unit) => {
          const masteredInUnit = unit.lessons.filter(
            (l) => getLessonStatus(l.id) === 'mastered'
          ).length;

          return (
            <section
              key={unit.id}
              id={`part-${unit.number}`}
              className="jc-part-section"
              style={{ scrollMarginTop: 'var(--jm-toc-offset)' }}
            >
              <div className="jc-part-header">
                <h2 style={{ margin: 0 }}>
                  Part {unit.number}: {unit.title}
                </h2>
                <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-md)' }}>
                  {masteredInUnit} / {unit.lessons.length} mastered
                </span>
              </div>

              <ol className="jc-chapter-index">
                {unit.lessons.map((lesson) => {
                  const status = getLessonStatus(lesson.id);
                  const isNext = lesson.id === nextUnreadLesson.id;

                  return (
                    <li key={lesson.id} className="jc-chapter-index__item">
                      <button
                        type="button"
                        className={`jc-chapter-link ${isNext ? 'jc-chapter-link--next' : ''}`}
                        onClick={() => onStartLesson(lesson)}
                      >
                        <span className="jc-chapter-num">{lesson.dayNumber}.</span>
                        <span className="jc-chapter-title">{lesson.title}</span>

                        <span className="jc-chapter-meta">
                          {lesson.kind === 'incident' && (
                            <span className="jm-tag jm-tag--error">Incident</span>
                          )}
                          {lesson.kind === 'checkpoint' && (
                            <span className="jm-status jm-status--info">Checkpoint</span>
                          )}
                          {status === 'mastered' ? (
                            <span className="jm-status jm-status--success">Mastered</span>
                          ) : status === 'read' ? (
                            <span className="jm-status jm-status--info">Read</span>
                          ) : (
                            <span className="jm-secondary-text">Unread</span>
                          )}
                          <span>{readingMinutes(lesson)} min</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </main>
  );
};
