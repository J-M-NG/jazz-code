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
    <header className="jc-header">
      <div className="jc-header-inner">
        <button type="button" className="jc-brand" onClick={onGoHome}>
          <div className="jc-brand-logo">
            <Music2 size={18} />
          </div>
          <div>
            <span className="jc-brand-name">Jazz Code</span>
            <span className="jc-brand-tag">System design for vibecoders</span>
          </div>
        </button>

        <div className="jc-hud-actions">
          <span className="jc-pill jc-pill-streak" title="Current streak">
            <Flame size={14} />
            <span>{progress.streakCount}</span>
          </span>

          <span className="jc-pill jc-pill-xp" title={`Rank: ${currentRank.title}`}>
            <Zap size={14} />
            <span>{progress.xp} XP</span>
            <span className="jc-rank-label">· {currentRank.title}</span>
          </span>

          <button
            type="button"
            className="jc-icon-btn"
            aria-label={`Switch to ${progress.theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={toggleTheme}
          >
            {progress.theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            type="button"
            className="jc-icon-btn"
            aria-label="Open settings and backup"
            onClick={onOpenSettings}
          >
            <Settings size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
