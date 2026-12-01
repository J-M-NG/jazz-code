import React, { useState } from 'react';
import type { Lesson } from './types/curriculum';
import { ALL_LESSONS } from './data/units';
import { ProgressProvider } from './state/ProgressContext';
import { HeaderHUD } from './components/HeaderHUD';
import { BottomNav, type AppTab } from './components/BottomNav';
import { TrackView } from './components/TrackView';
import { DailyView } from './components/DailyView';
import { ReviewView } from './components/ReviewView';
import { ProgressView } from './components/ProgressView';
import { LessonPlayer } from './components/LessonPlayer';
import { SettingsModal } from './components/SettingsModal';

const AppShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('track');
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const nextLesson = activeLesson
    ? ALL_LESSONS.find((l) => l.dayNumber === activeLesson.dayNumber + 1) ?? null
    : null;

  return (
    <div className="jc-app-shell">
      <HeaderHUD
        onGoHome={() => {
          setActiveLesson(null);
          setActiveTab('track');
        }}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {!activeLesson && (
        <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
      )}

      {activeLesson ? (
        <LessonPlayer
          lesson={activeLesson}
          nextLesson={nextLesson}
          onClose={() => setActiveLesson(null)}
          onOpenNext={(lesson) => setActiveLesson(lesson)}
        />
      ) : (
        <main className="jc-main">
          {activeTab === 'track' && <TrackView onStartLesson={setActiveLesson} />}
          {activeTab === 'daily' && <DailyView />}
          {activeTab === 'review' && <ReviewView />}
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
