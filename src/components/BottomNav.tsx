import React from 'react';
import { BarChart3, Compass, RotateCcw, Sparkles } from 'lucide-react';
import { useProgress } from '../state/ProgressContext';
import { getLocalDateString } from '../state/gamification';

export type AppTab = 'track' | 'daily' | 'review' | 'progress';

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
    badge?: number;
    dot?: boolean;
  }> = [
    { id: 'track', label: 'Track', icon: <Compass size={18} /> },
    { id: 'daily', label: 'Daily', icon: <Sparkles size={18} />, dot: !dailyDone },
    {
      id: 'review',
      label: 'Review',
      icon: <RotateCcw size={18} />,
      badge: missedCount > 0 ? missedCount : undefined,
    },
    { id: 'progress', label: 'Progress', icon: <BarChart3 size={18} /> },
  ];

  return (
    <>
      <nav className="jc-nav-desktop" aria-label="Primary navigation">
        <div className="jc-nav-desktop-inner">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`jc-nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => onSelectTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.dot && <span className="jc-dot-indicator" aria-label="New daily question" />}
              {tab.badge !== undefined && (
                <span className="jc-badge-count">{tab.badge}</span>
              )}
            </button>
          ))}
        </div>
      </nav>

      <nav className="jc-nav-mobile" aria-label="Mobile navigation">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`jc-nav-mobile-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.dot && <span className="jc-dot-indicator" />}
            {tab.badge !== undefined && <span className="jc-badge-count">{tab.badge}</span>}
          </button>
        ))}
      </nav>
    </>
  );
};
