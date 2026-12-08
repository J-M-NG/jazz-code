import React, { useEffect, useRef } from 'react';
import { Monitor, Moon, Settings, Sun } from 'lucide-react';
import { ALL_LESSONS } from '../data/units';
import { getDueReviewIds, useProgress } from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';

export type AppTab = 'contents' | 'map' | 'daily' | 'review' | 'prompts' | 'glossary';

interface HeaderHUDProps {
  activeTab: AppTab;
  inChapter: boolean;
  onSelectTab: (tab: AppTab) => void;
  onOpenSettings: () => void;
}

export const HeaderHUD: React.FC<HeaderHUDProps> = ({
  activeTab,
  inChapter,
  onSelectTab,
  onOpenSettings,
}) => {
  const { progress, cycleTheme } = useProgress();
  const navRef = useRef<HTMLElement>(null);
  const dueCount = getDueReviewIds(progress.reviewSchedule, getLocalDateString()).length;
  const masteredCount = ALL_LESSONS.filter(
    (l) => progress.lessonStatus[l.id] === 'mastered'
  ).length;

  useEffect(() => {
    const activeLink = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    activeLink?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  }, [activeTab, inChapter]);

  const themeLabel =
    progress.theme === 'system'
      ? 'System theme (click for light)'
      : progress.theme === 'light'
        ? 'Light theme (click for dark)'
        : 'Dark theme (click for system)';

  return (
    <header className="jm-header">
      <div className="jm-header__inner">
        <button
          type="button"
          className="jc-brand-button"
          onClick={() => onSelectTab('contents')}
        >
          Jazz Code
        </button>

        <nav ref={navRef} className="jm-header__nav" aria-label="Primary">
          <ul>
            <li>
              <button
                type="button"
                className="jc-nav-link"
                aria-current={!inChapter && activeTab === 'contents' ? 'page' : undefined}
                onClick={() => onSelectTab('contents')}
              >
                Contents
              </button>
            </li>
            <li>
              <button
                type="button"
                className="jc-nav-link"
                aria-current={!inChapter && activeTab === 'map' ? 'page' : undefined}
                onClick={() => onSelectTab('map')}
              >
                Map
              </button>
            </li>
            <li>
              <button
                type="button"
                className="jc-nav-link"
                aria-current={!inChapter && activeTab === 'daily' ? 'page' : undefined}
                onClick={() => onSelectTab('daily')}
              >
                Daily
              </button>
            </li>
            <li>
              <button
                type="button"
                className="jc-nav-link"
                aria-current={!inChapter && activeTab === 'review' ? 'page' : undefined}
                onClick={() => onSelectTab('review')}
              >
                Review
                {dueCount > 0 && (
                  <span className="jc-nav-count jm-num">({dueCount})</span>
                )}
              </button>
            </li>
            <li>
              <button
                type="button"
                className="jc-nav-link"
                aria-current={!inChapter && activeTab === 'prompts' ? 'page' : undefined}
                onClick={() => onSelectTab('prompts')}
              >
                Prompts
              </button>
            </li>
            <li>
              <button
                type="button"
                className="jc-nav-link"
                aria-current={!inChapter && activeTab === 'glossary' ? 'page' : undefined}
                onClick={() => onSelectTab('glossary')}
              >
                Glossary
              </button>
            </li>
          </ul>
        </nav>

        <div className="jc-header-actions">
          <span
            className="jm-secondary-text jm-num jc-header-progress"
            aria-label={`${masteredCount} of ${ALL_LESSONS.length} chapters mastered`}
          >
            {masteredCount} / {ALL_LESSONS.length} mastered
          </span>

          <button
            type="button"
            className="jm-button jm-button--ghost jc-icon-btn"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={cycleTheme}
          >
            {progress.theme === 'system' ? (
              <Monitor size={16} aria-hidden="true" />
            ) : progress.theme === 'light' ? (
              <Sun size={16} aria-hidden="true" />
            ) : (
              <Moon size={16} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="jm-button jm-button--ghost jc-icon-btn"
            aria-label="Backup and settings"
            title="Backup and settings"
            onClick={onOpenSettings}
          >
            <Settings size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
};
