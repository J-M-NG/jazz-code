import React from 'react';
import { Award, CheckCircle2, Flame, Target, Zap } from 'lucide-react';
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
    <div className="jc-animate-in">
      <div className="jc-section-header">
        <h1 className="jc-section-title">Your Progress</h1>
        <p className="jc-section-subtitle">
          Every concept you master makes your prompts sharper and your apps sturdier.
        </p>
      </div>

      <div className="jc-stats-grid">
        <div className="jc-stat-card">
          <div className="jc-stat-label">
            <Zap size={14} style={{ verticalAlign: 'text-bottom' }} /> Total XP
          </div>
          <div className="jc-stat-value">{progress.xp}</div>
        </div>
        <div className="jc-stat-card">
          <div className="jc-stat-label">
            <Flame size={14} style={{ verticalAlign: 'text-bottom' }} /> Best Streak
          </div>
          <div className="jc-stat-value">{progress.longestStreak}d</div>
        </div>
        <div className="jc-stat-card">
          <div className="jc-stat-label">
            <CheckCircle2 size={14} style={{ verticalAlign: 'text-bottom' }} /> Lessons
          </div>
          <div className="jc-stat-value">
            {progress.completedLessonIds.length}/{ALL_LESSONS.length}
          </div>
        </div>
        <div className="jc-stat-card">
          <div className="jc-stat-label">
            <Target size={14} style={{ verticalAlign: 'text-bottom' }} /> Accuracy
          </div>
          <div className="jc-stat-value">{accuracy}%</div>
        </div>
      </div>

      <div className="jc-card" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>Unit Mastery</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {ALL_UNITS.map((unit) => {
            const done = unit.lessons.filter((l) =>
              progress.completedLessonIds.includes(l.id)
            ).length;
            const pct = Math.round((done / unit.lessons.length) * 100);
            return (
              <div key={unit.id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.84rem',
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontWeight: 600 }}>
                    Unit {unit.number}: {unit.title}
                  </span>
                  <span style={{ color: 'var(--jc-text-muted)' }}>
                    {done}/{unit.lessons.length}
                  </span>
                </div>
                <div className="jc-progress-track">
                  <div className="jc-progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="jc-card">
        <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 14 }}>
          Vibecoder Rank Ladder
        </h2>
        <div className="jc-rank-ladder">
          {RANKS.map((rank) => {
            const achieved = progress.xp >= rank.minXp;
            const isCurrent = rank.level === currentRank.level;
            return (
              <div
                key={rank.level}
                className={`jc-rank-row ${achieved ? 'achieved' : ''}`}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                    Lv {rank.level} · {rank.title}{' '}
                    {isCurrent && (
                      <span className="jc-tag jc-tag-lesson" style={{ marginLeft: 6 }}>
                        Current
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--jc-text-muted)' }}>
                    {rank.description}
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: achieved ? 'var(--jc-primary)' : 'var(--jc-text-muted)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Award size={14} /> {rank.minXp} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
