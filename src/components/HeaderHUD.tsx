import React from 'react';
import { Flame, Moon, Music2, Settings, Sun, Zap } from 'lucide-react';
import { useProgress } from '../state/ProgressContext';
import { getRankInfo } from '../state/gamification';

interface HeaderHUDProps {
  onGoHome: () => void;
  onOpenSettings: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({ onGoHome, onOpenSettings }) => {
  const { progress, toggleTheme } = useProgress();
  const { currentRank } = getRankInfo(progress.xp);

  return (
    <header className="jm-header">
      <div className="jm-header__inner">
        <div className="jc-header-bar">
          <button type="button" className="jc-brand-btn" onClick={onGoHome}>
            <span className="jc-brand-mark" aria-hidden="true">
              <Music2 size={18} />
            </span>
            <span>Jazz Code</span>
          </button>

          <div className="jc-hud-group">
            <span className="jc-hud-stat" title="Current streak">
              <Flame size={14} aria-hidden="true" />
              <span className="jm-num">{progress.streakCount}d</span>
            </span>

            <span className="jc-hud-stat" title={`Rank: ${currentRank.title}`}>
              <Zap size={14} aria-hidden="true" />
              <span className="jm-num">{progress.xp} XP</span>
              <span className="jc-rank-inline">({currentRank.title})</span>
            </span>

            <button
              type="button"
              className="jm-button jm-button--ghost"
              aria-label={`Switch to ${progress.theme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={toggleTheme}
              style={{ padding: 'var(--jm-space-1) var(--jm-space-2)' }}
            >
              {progress.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              className="jm-button jm-button--ghost"
              aria-label="Open settings and backup"
              onClick={onOpenSettings}
              style={{ padding: 'var(--jm-space-1) var(--jm-space-2)' }}
            >
              <Settings size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
