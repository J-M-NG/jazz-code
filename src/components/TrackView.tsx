import React, { useState } from 'react';
import { Check, ChevronDown, ChevronRight, Lock, Play } from 'lucide-react';
import type { Lesson } from '../types/curriculum';
import { ALL_LESSONS, ALL_UNITS } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { getRankInfo } from '../state/gamification';

interface TrackViewProps {
  onStartLesson: (lesson: Lesson) => void;
}

export const TrackView: React.FC<TrackViewProps> = ({ onStartLesson }) => {
  const { progress, toggleJumpAnywhere } = useProgress();
  const { currentRank, nextRank, progressPercent, xpToNext } = getRankInfo(progress.xp);

  const nextRecommendedLesson =
    ALL_LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ?? ALL_LESSONS[0];

  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const unit of ALL_UNITS) {
      initial[unit.id] = unit.id === nextRecommendedLesson.unitId;
    }
    return initial;
  });

  const isLessonUnlocked = (lesson: Lesson): boolean => {
    if (progress.jumpAnywhereEnabled) return true;
    if (lesson.dayNumber === 1) return true;
    if (progress.completedLessonIds.includes(lesson.id)) return true;
    const prev = ALL_LESSONS.find((l) => l.dayNumber === lesson.dayNumber - 1);
    return prev ? progress.completedLessonIds.includes(prev.id) : true;
  };

  const toggleUnit = (unitId: string) => {
    setExpandedUnits((prev) => ({ ...prev, [unitId]: !prev[unitId] }));
  };

  return (
    <div className="jm-stack">
      <section className="jm-panel">
        <div className="jm-panel__body jm-stack">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--jm-space-3)',
            }}
          >
            <div>
              <h1 style={{ margin: 0 }}>
                Level {currentRank.level}: {currentRank.title}
              </h1>
              <p className="jm-secondary-text jm-num" style={{ margin: 'var(--jm-space-1) 0 0' }}>
                {nextRank
                  ? `${xpToNext} XP to ${nextRank.title}. ${progress.completedLessonIds.length} of ${ALL_LESSONS.length} lessons complete.`
                  : `Maximum rank reached. ${progress.completedLessonIds.length} of ${ALL_LESSONS.length} lessons complete.`}
              </p>
            </div>
            <button
              type="button"
              className="jm-button"
              onClick={() => onStartLesson(nextRecommendedLesson)}
            >
              <Play size={16} aria-hidden="true" />
              Continue Day {nextRecommendedLesson.dayNumber}
            </button>
          </div>

          <ul className="jm-bars" aria-label="Rank progress">
            <li style={{ '--jm-bar': `${progressPercent}%` } as React.CSSProperties}>
              <span>Rank progress</span>
              <span className="jm-bars__track">
                <span className="jm-bars__fill" />
              </span>
              <span className="jm-bars__value jm-num">{progressPercent}%</span>
            </li>
          </ul>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--jm-space-3)',
              paddingTop: 'var(--jm-space-3)',
              borderTop: 'var(--jm-border-width) solid var(--jm-colour-border)',
            }}
          >
            <div>
              <strong>Jump anywhere</strong>
              <div className="jm-secondary-text" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
                Skip ahead to any topic when you hit it while vibecoding
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={progress.jumpAnywhereEnabled}
              aria-label="Toggle jump anywhere"
              className="jm-switch"
              onClick={toggleJumpAnywhere}
            >
              <span className="jm-switch__thumb" />
            </button>
          </div>
        </div>
      </section>

      <div className="jm-stack">
        {ALL_UNITS.map((unit) => {
          const completedInUnit = unit.lessons.filter((l) =>
            progress.completedLessonIds.includes(l.id)
          ).length;
          const isExpanded = Boolean(expandedUnits[unit.id]);

          return (
            <section key={unit.id} className="jm-panel">
              <button
                type="button"
                className="jc-unit-toggle"
                aria-expanded={isExpanded}
                onClick={() => toggleUnit(unit.id)}
              >
                <div>
                  <h2 style={{ margin: 0 }}>
                    Unit {unit.number}: {unit.title}
                  </h2>
                  <p className="jm-secondary-text" style={{ margin: 'var(--jm-space-1) 0 0' }}>
                    {unit.description}
                  </p>
                </div>
                <span className="jm-cluster jm-num" style={{ flexShrink: 0 }}>
                  <span className="jm-secondary-text">
                    {completedInUnit}/{unit.lessons.length}
                  </span>
                  {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </span>
              </button>

              {isExpanded && (
                <ul className="jc-lesson-list">
                  {unit.lessons.map((lesson) => {
                    const completed = progress.completedLessonIds.includes(lesson.id);
                    const unlocked = isLessonUnlocked(lesson);
                    const isCurrent = lesson.id === nextRecommendedLesson.id;

                    let btnCls = 'jc-lesson-btn';
                    if (completed) btnCls += ' jc-lesson-btn--done';
                    else if (isCurrent) btnCls += ' jc-lesson-btn--current';

                    return (
                      <li key={lesson.id} className="jc-lesson-list__item">
                        <button
                          type="button"
                          className={btnCls}
                          disabled={!unlocked}
                          onClick={() => onStartLesson(lesson)}
                        >
                          <span className="jc-lesson-icon" aria-hidden="true">
                            {completed ? (
                              <Check size={15} />
                            ) : !unlocked ? (
                              <Lock size={14} />
                            ) : (
                              <Play size={14} />
                            )}
                          </span>

                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="jm-cluster">
                              <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
                                Day {lesson.dayNumber}
                              </span>
                              <strong>{lesson.title}</strong>
                              {lesson.kind === 'incident' && (
                                <span className="jm-tag jm-tag--error">Incident</span>
                              )}
                              {lesson.kind === 'checkpoint' && (
                                <span className="jm-tag jm-tag--warning">Checkpoint</span>
                              )}
                            </div>
                            <div
                              className="jm-secondary-text"
                              style={{ fontSize: 'var(--jm-font-size-sm)', marginTop: 2 }}
                            >
                              {lesson.subtitle}
                            </div>
                          </div>

                          <span className="jm-secondary-text jm-num" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
                            {lesson.estimatedMinutes}m
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
