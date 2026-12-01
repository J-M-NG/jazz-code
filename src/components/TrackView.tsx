import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Lock,
  Play,
  Trophy,
} from 'lucide-react';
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
    <div className="jc-animate-in">
      <div className="jc-card jc-hero-summary">
        <div className="jc-hero-top">
          <div>
            <div className="jc-hero-rank-title">
              Level {currentRank.level}: {currentRank.title}
            </div>
            <div className="jc-hero-sub">
              {nextRank
                ? `${xpToNext} XP to ${nextRank.title} · ${progress.completedLessonIds.length} of ${ALL_LESSONS.length} lessons done`
                : `Max rank reached · ${progress.completedLessonIds.length} of ${ALL_LESSONS.length} lessons done`}
            </div>
          </div>
          <button
            type="button"
            className="jc-btn jc-btn-primary"
            onClick={() => onStartLesson(nextRecommendedLesson)}
          >
            <Play size={16} />
            Continue Day {nextRecommendedLesson.dayNumber}
          </button>
        </div>

        <div className="jc-progress-track" aria-label="Rank progress">
          <div className="jc-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <div className="jc-jump-bar">
          <div className="jc-jump-text">
            <strong>Jump Anywhere</strong>
            Skip ahead to any topic when you hit it while vibecoding
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={progress.jumpAnywhereEnabled}
            aria-label="Toggle Jump Anywhere"
            className="jc-switch"
            onClick={toggleJumpAnywhere}
          >
            <span className="jc-switch-thumb" />
          </button>
        </div>
      </div>

      <div className="jc-units-list">
        {ALL_UNITS.map((unit) => {
          const completedInUnit = unit.lessons.filter((l) =>
            progress.completedLessonIds.includes(l.id)
          ).length;
          const isExpanded = Boolean(expandedUnits[unit.id]);

          return (
            <section key={unit.id} className="jc-unit-card">
              <button
                type="button"
                className="jc-unit-header"
                data-accent={unit.accentColor}
                aria-expanded={isExpanded}
                onClick={() => toggleUnit(unit.id)}
              >
                <div>
                  <div className="jc-unit-eyebrow">Unit {unit.number}</div>
                  <h2 className="jc-unit-title">{unit.title}</h2>
                  <p className="jc-unit-desc">{unit.description}</p>
                </div>
                <div className="jc-unit-meta">
                  <span>
                    {completedInUnit}/{unit.lessons.length}
                  </span>
                  {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                </div>
              </button>

              {isExpanded && (
                <div className="jc-lessons-list">
                  {unit.lessons.map((lesson) => {
                    const completed = progress.completedLessonIds.includes(lesson.id);
                    const unlocked = isLessonUnlocked(lesson);
                    const isCurrent = lesson.id === nextRecommendedLesson.id;

                    let rowCls = 'jc-lesson-row';
                    if (completed) rowCls += ' completed';
                    else if (isCurrent) rowCls += ' current';
                    if (!unlocked) rowCls += ' locked';

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className={rowCls}
                        disabled={!unlocked}
                        onClick={() => onStartLesson(lesson)}
                      >
                        <div className="jc-lesson-status-icon">
                          {completed ? (
                            <Check size={16} />
                          ) : !unlocked ? (
                            <Lock size={15} />
                          ) : (
                            <Play size={15} />
                          )}
                        </div>

                        <div className="jc-lesson-info">
                          <div className="jc-lesson-title-line">
                            <span className="jc-lesson-day">Day {lesson.dayNumber}</span>
                            <span className="jc-lesson-name">{lesson.title}</span>
                            {lesson.kind === 'incident' && (
                              <span className="jc-tag jc-tag-incident">
                                <AlertTriangle size={11} /> Incident
                              </span>
                            )}
                            {lesson.kind === 'checkpoint' && (
                              <span className="jc-tag jc-tag-checkpoint">
                                <Trophy size={11} /> Checkpoint
                              </span>
                            )}
                          </div>
                          <div className="jc-lesson-sub">{lesson.subtitle}</div>
                        </div>

                        <div className="jc-lesson-right">
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={13} /> {lesson.estimatedMinutes}m
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
