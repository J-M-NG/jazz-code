import React from 'react';
import { RANKS } from '../data/ranks';
import { ALL_LESSONS, ALL_UNITS } from '../data/units';
import { useProgress } from '../state/ProgressContext';
import { getRankInfo } from '../state/gamification';

export const ProgressView: React.FC = () => {
  const { progress } = useProgress();
  const { currentRank } = getRankInfo(progress.xp);
  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  return (
    <div className="jm-stack">
      <div>
        <h1>Your progress</h1>
        <p className="jm-secondary-text" style={{ marginTop: 'var(--jm-space-1)' }}>
          Every concept you master makes your prompts sharper and your apps sturdier.
        </p>
      </div>

      <dl className="jm-figures">
        <div>
          <dt>Total XP</dt>
          <dd className="jm-num">{progress.xp}</dd>
        </div>
        <div>
          <dt>Best streak</dt>
          <dd className="jm-num">{progress.longestStreak}d</dd>
        </div>
        <div>
          <dt>Lessons done</dt>
          <dd className="jm-num">
            {progress.completedLessonIds.length}/{ALL_LESSONS.length}
          </dd>
        </div>
        <div>
          <dt>Accuracy</dt>
          <dd className="jm-num">{accuracy}%</dd>
        </div>
      </dl>

      <section className="jm-panel">
        <div className="jm-panel__header">
          <h2 className="jm-panel__title">Unit mastery</h2>
        </div>
        <div className="jm-panel__body">
          <ul className="jm-bars">
            {ALL_UNITS.map((unit) => {
              const done = unit.lessons.filter((l) =>
                progress.completedLessonIds.includes(l.id)
              ).length;
              const pct = Math.round((done / unit.lessons.length) * 100);
              return (
                <li
                  key={unit.id}
                  style={{ '--jm-bar': `${pct}%` } as React.CSSProperties}
                >
                  <span>
                    Unit {unit.number}: {unit.title}
                  </span>
                  <span className="jm-bars__track">
                    <span className="jm-bars__fill" />
                  </span>
                  <span className="jm-bars__value jm-num">
                    {done}/{unit.lessons.length}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="jm-panel">
        <div className="jm-panel__header">
          <h2 className="jm-panel__title">Vibecoder rank ladder</h2>
        </div>
        <div className="jm-panel__body">
          <dl className="jm-summary-list jm-summary-list--no-actions">
            {RANKS.map((rank) => {
              const achieved = progress.xp >= rank.minXp;
              const isCurrent = rank.level === currentRank.level;
              return (
                <div key={rank.level} className="jm-summary-list__row">
                  <dt>
                    Level {rank.level}: {rank.title}
                    {isCurrent && (
                      <span
                        className="jm-tag jm-tag--success"
                        style={{ marginLeft: 'var(--jm-space-2)' }}
                      >
                        Current
                      </span>
                    )}
                  </dt>
                  <dd>
                    <div>{rank.description}</div>
                    <div
                      className="jm-num"
                      style={{
                        fontSize: 'var(--jm-font-size-xs)',
                        color: achieved
                          ? 'var(--jm-colour-success-text)'
                          : 'var(--jm-colour-text-secondary)',
                        marginTop: 'var(--jm-space-1)',
                      }}
                    >
                      {rank.minXp} XP {achieved ? '(Unlocked)' : ''}
                    </div>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>
    </div>
  );
};
