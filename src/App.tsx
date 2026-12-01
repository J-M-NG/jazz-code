import React, { useCallback, useEffect, useState } from 'react';
import type { Lesson } from './types/curriculum';
import { ALL_LESSONS, LESSON_BY_ID } from './data/units';
import { ProgressProvider } from './state/ProgressContext';
import { HeaderHUD } from './components/HeaderHUD';
import { BottomNav, type AppTab } from './components/BottomNav';
import { TrackView } from './components/TrackView';
import { DailyView } from './components/DailyView';
import { ReviewView } from './components/ReviewView';
import { PromptsView } from './components/PromptsView';
import { ProgressView } from './components/ProgressView';
import { LessonPlayer } from './components/LessonPlayer';
import { SettingsModal } from './components/SettingsModal';

function parseHash(): { tab: AppTab; lessonId: string | null } {
  const raw = window.location.hash.replace(/^#/, '');
  if (raw.startsWith('lesson/')) {
    const id = raw.slice('lesson/'.length);
    if (LESSON_BY_ID.has(id)) {
      return { tab: 'track', lessonId: id };
    }
  }
  if (
    raw === 'track' ||
    raw === 'daily' ||
    raw === 'review' ||
    raw === 'prompts' ||
    raw === 'progress'
  ) {
    return { tab: raw, lessonId: null };
  }
  return { tab: 'track', lessonId: null };
}

const AppShell: React.FC = () => {
  const initial = parseHash();
  const [activeTab, setActiveTab] = useState<AppTab>(initial.tab);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(initial.lessonId);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeLesson = activeLessonId ? LESSON_BY_ID.get(activeLessonId) ?? null : null;

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setActiveTab(next.tab);
      setActiveLessonId(next.lessonId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTab = useCallback((tab: AppTab) => {
    setActiveLessonId(null);
    setActiveTab(tab);
    window.location.hash = tab;
  }, []);

  const openLesson = useCallback((lesson: Lesson) => {
    setActiveLessonId(lesson.id);
    window.location.hash = `lesson/${lesson.id}`;
  }, []);

  const closeLesson = useCallback(() => {
    setActiveLessonId(null);
    window.location.hash = activeTab;
  }, [activeTab]);

  const nextLesson = activeLesson
    ? ALL_LESSONS.find((l) => l.dayNumber === activeLesson.dayNumber + 1) ?? null
    : null;

  return (
    <div className="jm-page">
      <a className="jm-skip-link" href="#main">
        Skip to main content
      </a>

      <HeaderHUD
        onGoHome={() => navigateTab('track')}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {!activeLesson && <BottomNav activeTab={activeTab} onSelectTab={navigateTab} />}

      {activeLesson ? (
        <LessonPlayer
          lesson={activeLesson}
          nextLesson={nextLesson}
          onClose={closeLesson}
          onOpenNext={openLesson}
        />
      ) : (
        <main id="main" className="jm-container jc-shell-main">
          {activeTab === 'track' && <TrackView onStartLesson={openLesson} />}
          {activeTab === 'daily' && <DailyView />}
          {activeTab === 'review' && <ReviewView onOpenLesson={openLesson} />}
          {activeTab === 'prompts' && <PromptsView />}
          {activeTab === 'progress' && <ProgressView />}
        </main>
      )}

      {settingsOpen && <SettingsModal onClose={() => setSettingsOpen(false)} />}
    </div>
  );
};

export function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}

export default App;
