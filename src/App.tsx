import React, { Suspense, useCallback, useEffect, useState } from 'react';
import type { Lesson } from './types/curriculum';
import { ALL_LESSONS, LESSON_BY_ID } from './data/units';
import { ProgressProvider } from './state/ProgressContext';
import { HeaderHUD, type AppTab } from './components/HeaderHUD';
import { TrackView } from './components/TrackView';
import { GLOSSARY_BY_ID } from './data/glossary';
import { LessonPlayer } from './components/LessonPlayer';
import { SettingsModal } from './components/SettingsModal';

const SparkNoteMap = React.lazy(() =>
  import('./components/SparkNoteMap').then((m) => ({ default: m.SparkNoteMap })),
);
const DailyView = React.lazy(() =>
  import('./components/DailyView').then((m) => ({ default: m.DailyView })),
);
const ReviewView = React.lazy(() =>
  import('./components/ReviewView').then((m) => ({ default: m.ReviewView })),
);
const PromptsView = React.lazy(() =>
  import('./components/PromptsView').then((m) => ({ default: m.PromptsView })),
);
const GlossaryView = React.lazy(() =>
  import('./components/GlossaryView').then((m) => ({ default: m.GlossaryView })),
);

function parseHash(): { tab: AppTab; lessonId: string | null; glossaryTermId: string | null } {
  const raw = window.location.hash.replace(/^#/, '');
  if (raw.startsWith('lesson/')) {
    const id = raw.slice('lesson/'.length);
    if (LESSON_BY_ID.has(id)) {
      return { tab: 'contents', lessonId: id, glossaryTermId: null };
    }
  }
  if (raw.startsWith('glossary/')) {
    const termId = raw.slice('glossary/'.length);
    if (GLOSSARY_BY_ID.has(termId)) {
      return { tab: 'glossary', lessonId: null, glossaryTermId: termId };
    }
  }
  if (raw === 'map' || raw === 'daily' || raw === 'review' || raw === 'prompts' || raw === 'glossary') {
    return { tab: raw, lessonId: null, glossaryTermId: null };
  }
  return { tab: 'contents', lessonId: null, glossaryTermId: null };
}

const AppShell: React.FC = () => {
  const initial = parseHash();
  const [activeTab, setActiveTab] = useState<AppTab>(initial.tab);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(initial.lessonId);
  const [glossaryTermId, setGlossaryTermId] = useState<string | null>(initial.glossaryTermId);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeLesson = activeLessonId ? LESSON_BY_ID.get(activeLessonId) ?? null : null;

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHash();
      setActiveTab(next.tab);
      setActiveLessonId(next.lessonId);
      setGlossaryTermId(next.glossaryTermId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTab = useCallback((tab: AppTab) => {
    setActiveLessonId(null);
    setGlossaryTermId(null);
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

      <Suspense
        fallback={
          <main id="main" className="jm-container">
            <p className="jm-secondary-text">Loading…</p>
          </main>
        }
      >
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
            {activeTab === 'glossary' && (
              <GlossaryView selectedTermId={glossaryTermId} onOpenLesson={openLesson} />
            )}
          </>
        )}
      </Suspense>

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
