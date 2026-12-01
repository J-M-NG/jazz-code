import React from 'react';
import { BarChart3, BookOpen, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { useProgress } from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';

export type AppTab = 'track' | 'daily' | 'review' | 'prompts' | 'progress';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { progress } = useProgress();
  const missedCount = Object.keys(progress.missedQueue).length;
  const today = getLocalDateString();
  const dailyDone = progress.dailyCompletedDates.includes(today);

  const tabs: Array<{
    id: AppTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    { id: 'track', label: 'Track', icon: <Compass size={17} aria-hidden="true" /> },
    {
      id: 'daily',
      label: 'Daily',
      icon: <Sparkles size={17} aria-hidden="true" />,
      badge: !dailyDone ? 'New' : undefined,
    },
    {
      id: 'review',
      label: 'Review',
      icon: <RotateCcw size={17} aria-hidden="true" />,
      badge: missedCount > 0 ? `${missedCount}` : undefined,
    },
    { id: 'prompts', label: 'Prompts', icon: <BookOpen size={17} aria-hidden="true" /> },
    { id: 'progress', label: 'Progress', icon: <BarChart3 size={17} aria-hidden="true" /> },
  ];

  return (
    <>
      <nav className="jc-nav-desktop" aria-label="Primary navigation">
        <div className="jm-container jc-nav-desktop__inner">
          <div className="jm-tabs__list" role="tablist" style={{ borderBottom: 0 }}>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                className="jm-tabs__tab"
                onClick={() => onSelectTab(tab.id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--jm-space-2)' }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`jm-tag ${
                      tab.id === 'review' ? 'jm-tag--error' : 'jm-tag--info'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </nav>

      <nav className="jc-nav-mobile" aria-label="Mobile navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={activeTab === tab.id ? 'page' : undefined}
            className="jc-nav-mobile__btn"
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
