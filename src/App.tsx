import React, { useCallback, useEffect, useState } from 'react';
import type { Lesson } from './types/curriculum';
import { ALL_LESSONS, LESSON_BY_ID } from './data/units';
import { ProgressProvider } from './state/ProgressContext';
import { HeaderHUD, type AppTab } from './components/HeaderHUD';
import { TrackView } from './components/TrackView';
import { SparkNoteMap } from './components/SparkNoteMap';
import { DailyView } from './components/DailyView';
import { ReviewView } from './components/ReviewView';
import { PromptsView } from './components/PromptsView';
import { LessonPlayer } from './components/LessonPlayer';
import { SettingsModal } from './components/SettingsModal';

function parseHash(): { tab: AppTab; lessonId: string | null } {
  const raw = window.location.hash.replace(/^#/, '');
  if (raw.startsWith('lesson/')) {
    const id = raw.slice('lesson/'.length);
    if (LESSON_BY_ID.has(id)) {
      return { tab: 'contents', lessonId: id };
    }
  }
  if (raw === 'map' || raw === 'daily' || raw === 'review' || raw === 'prompts') {
    return { tab: raw, lessonId: null };
  }
  return { tab: 'contents', lessonId: null };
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
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const openLesson = useCallback((lesson: Lesson) => {
    setActiveLessonId(lesson.id);
    window.location.hash = `lesson/${lesson.id}`;
  }, []);

  const closeLesson = useCallback(() => {
    setActiveLessonId(null);
    window.location.hash = 'contents';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const prevLesson = activeLesson
    ? ALL_LESSONS.find((l) => l.dayNumber === activeLesson.dayNumber - 1) ?? null
    : null;

  const nextLesson = activeLesson
    ? ALL_LESSONS.find((l) => l.dayNumber === activeLesson.dayNumber + 1) ?? null
    : null;

  return (
    <div className="jm-page">
      <a className="jm-skip-link" href="#main">
        Skip to main content
      </a>

      <HeaderHUD
        activeTab={activeTab}
        inChapter={Boolean(activeLesson)}
        onSelectTab={navigateTab}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {activeLesson ? (
        <LessonPlayer
          lesson={activeLesson}
          prevLesson={prevLesson}
          nextLesson={nextLesson}
          onClose={closeLesson}
          onOpenLesson={openLesson}
        />
      ) : (
        <>
          {activeTab === 'contents' && (
            <TrackView
              onStartLesson={openLesson}
              onOpenFullMap={() => navigateTab('map')}
            />
          )}
          {activeTab === 'map' && (
            <main id="main" className="jm-container" style={{ padding: 'var(--jm-space-6) var(--jm-space-4) var(--jm-space-9)' }}>
              <SparkNoteMap onOpenLesson={openLesson} />
            </main>
          )}
          {activeTab === 'daily' && <DailyView />}
          {activeTab === 'review' && <ReviewView onOpenLesson={openLesson} />}
          {activeTab === 'prompts' && <PromptsView onOpenLesson={openLesson} />}
        </>
      )}

      <footer className="jm-footer">
        <div className="jm-footer__inner">
          <span className="jm-secondary-text" style={{ fontSize: 'var(--jm-font-size-xs)' }}>
            Jazz Code: A field manual on system design for vibecoders. Progress is stored
            locally in your browser.
          </span>
        </div>
      </footer>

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
