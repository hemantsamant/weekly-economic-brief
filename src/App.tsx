import { useState } from 'react';
import { AppView, HeaderBar } from './components/HeaderBar';
import { ProgressDashboard } from './components/ProgressDashboard';
import { RoleToolbar } from './components/RoleToolbar';
import { SettingsDataModal } from './components/SettingsDataModal';
import { SyllabusMapView } from './components/SyllabusMapView';
import { WeekDetailView } from './components/WeekDetailView';
import { WeeklyBriefsHome } from './components/WeeklyBriefsHome';
import { useJournalStore } from './hooks/useJournalStore';

export default function App() {
  const {
    state,
    summaries,
    getWeekEntry,
    setActiveRole,
    updateProfiles,
    saveReflection,
    addParentComment,
    editParentComment,
    deleteParentComment,
    addCustomSummary,
    deleteCustomSummary,
    importJournalData,
    clearAllEntries,
    restoreSampleEntries,
  } = useJournalStore();

  const [activeView, setActiveView] = useState<AppView>('briefs');
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const selectedIndex = selectedWeekId
    ? summaries.findIndex((w) => w.id === selectedWeekId)
    : -1;
  const selectedWeek = selectedIndex >= 0 ? summaries[selectedIndex] : null;

  const handleSelectView = (view: AppView) => {
    setActiveView(view);
    setSelectedWeekId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWeek = (weekId: string) => {
    setSelectedWeekId(weekId);
    setActiveView('briefs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextWeekNumber =
    summaries.length > 0 ? Math.max(...summaries.map((s) => s.weekNumber)) + 1 : 1;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBFBF9] text-[#1C1917]">
      <HeaderBar
        activeView={activeView}
        onSelectView={handleSelectView}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <RoleToolbar
        activeRole={state.activeRole}
        profiles={state.profiles}
        onSelectRole={setActiveRole}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        {selectedWeek ? (
          <WeekDetailView
            week={selectedWeek}
            entry={getWeekEntry(selectedWeek.id)}
            activeRole={state.activeRole}
            profiles={state.profiles}
            hasPrevious={selectedIndex > 0}
            hasNext={selectedIndex < summaries.length - 1}
            onBack={() => setSelectedWeekId(null)}
            onNavigatePrevious={() => {
              if (selectedIndex > 0) {
                setSelectedWeekId(summaries[selectedIndex - 1].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onNavigateNext={() => {
              if (selectedIndex < summaries.length - 1) {
                setSelectedWeekId(summaries[selectedIndex + 1].id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onSwitchRole={setActiveRole}
            onSaveReflection={saveReflection}
            onAddComment={addParentComment}
            onEditComment={editParentComment}
            onDeleteComment={deleteParentComment}
            onDeleteCustomWeek={
              selectedWeek.isCustom
                ? (id) => {
                    deleteCustomSummary(id);
                    setSelectedWeekId(null);
                  }
                : undefined
            }
          />
        ) : activeView === 'dashboard' ? (
          <ProgressDashboard
            summaries={summaries}
            getWeekEntry={getWeekEntry}
            profiles={state.profiles}
            onSelectWeek={handleOpenWeek}
          />
        ) : activeView === 'syllabus' ? (
          <SyllabusMapView
            summaries={summaries}
            getWeekEntry={getWeekEntry}
            profiles={state.profiles}
            onSelectWeek={handleOpenWeek}
          />
        ) : (
          <WeeklyBriefsHome
            summaries={summaries}
            getWeekEntry={getWeekEntry}
            onSelectWeek={handleOpenWeek}
            onOpenDashboard={() => handleSelectView('dashboard')}
            studentName={state.profiles.studentName || 'Student'}
          />
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>
            Economics Weekly Learning Journal · Edexcel A-Level (9EC0) &amp; Politics 2027 Entry
          </span>
          <span>All student reflections and parent comments are stored locally in this browser.</span>
        </div>
      </footer>

      <SettingsDataModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        state={state}
        onUpdateProfiles={updateProfiles}
        onAddCustomSummary={addCustomSummary}
        onImportData={importJournalData}
        onRestoreSamples={restoreSampleEntries}
        onClearEntries={clearAllEntries}
        nextWeekNumber={nextWeekNumber}
      />
    </div>
  );
}
