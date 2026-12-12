import React, { useRef, useState } from 'react';
import { X, Download, Upload, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { EdexcelTheme, JournalStorageState, UserProfiles, WeeklySummary } from '../types/journal';

interface SettingsDataModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: JournalStorageState;
  onUpdateProfiles: (profiles: UserProfiles) => void;
  onAddCustomSummary: (summary: WeeklySummary) => void;
  onImportData: (jsonText: string) => { ok: boolean; error?: string };
  onRestoreSamples: () => void;
  onClearEntries: () => void;
  nextWeekNumber: number;
}

export const SettingsDataModal: React.FC<SettingsDataModalProps> = ({
  isOpen,
  onClose,
  state,
  onUpdateProfiles,
  onAddCustomSummary,
  onImportData,
  onRestoreSamples,
  onClearEntries,
  nextWeekNumber,
}) => {
  const [activeTab, setActiveTab] = useState<'profiles' | 'add-week' | 'backup'>('profiles');
  const [profilesForm, setProfilesForm] = useState<UserProfiles>(state.profiles);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );
  const [confirmClear, setConfirmClear] = useState(false);

  // Add weekly summary JSON form
  const [weekNum, setWeekNum] = useState<number>(nextWeekNumber);
  const [dateRange, setDateRange] = useState('14 Dec – 20 Dec 2026');
  const [theme, setTheme] = useState<EdexcelTheme>('Theme 2');
  const [title, setTitle] = useState('');
  const [summaryText, setSummaryText] = useState('');
  const [topicsInput, setTopicsInput] = useState('');
  const [politicsInput, setPoliticsInput] = useState('');
  const [promptsInput, setPromptsInput] = useState('');

  const backupFileInputRef = useRef<HTMLInputElement>(null);
  const summaryJsonInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSaveProfiles = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfiles(profilesForm);
    setSaveMessage('Family profiles updated.');
    setTimeout(() => setSaveMessage(null), 2500);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `economics-journal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBackupFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = onImportData(String(reader.result ?? ''));
      if (result.ok) {
        setImportFeedback({ type: 'ok', msg: 'Journal backup restored successfully.' });
      } else {
        setImportFeedback({ type: 'err', msg: result.error || 'Import failed.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleSummaryJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? '')) as Partial<WeeklySummary>;
        if (!parsed.title || !parsed.summary || !Array.isArray(parsed.economicsTopics)) {
          setImportFeedback({
            type: 'err',
            msg: 'Summary JSON must include title, summary, and economicsTopics array.',
          });
          return;
        }
        const wn = Number(parsed.weekNumber) || nextWeekNumber;
        const newSummary: WeeklySummary = {
          id: parsed.id || `week-custom-${Date.now()}`,
          weekNumber: wn,
          dateRange: parsed.dateRange || 'Custom Week',
          publishedDate: parsed.publishedDate || new Date().toISOString().slice(0, 10),
          edexcelTheme: (parsed.edexcelTheme as EdexcelTheme) || 'Theme 2',
          title: parsed.title,
          summary: parsed.summary,
          economicsTopics: parsed.economicsTopics,
          politicsIntersection:
            parsed.politicsIntersection || 'Political-economy context and institutional incentives.',
          evaluationPrompts: Array.isArray(parsed.evaluationPrompts)
            ? parsed.evaluationPrompts
            : ['Evaluate the short-run versus long-run trade-offs of this policy.'],
          readingTimeMinutes: Number(parsed.readingTimeMinutes) || 5,
          isCustom: true,
        };
        onAddCustomSummary(newSummary);
        setImportFeedback({ type: 'ok', msg: `Added "${newSummary.title}" to weekly briefs.` });
      } catch {
        setImportFeedback({ type: 'err', msg: 'Invalid JSON file format.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCreateWeek = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summaryText.trim()) return;
    const topics = topicsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const prompts = promptsInput
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const created: WeeklySummary = {
      id: `week-custom-${Date.now()}`,
      weekNumber: weekNum,
      dateRange: dateRange.trim() || `Week ${weekNum}`,
      publishedDate: new Date().toISOString().slice(0, 10),
      edexcelTheme: theme,
      title: title.trim(),
      summary: summaryText.trim(),
      economicsTopics: topics.length > 0 ? topics : ['Macroeconomic policy analysis'],
      politicsIntersection:
        politicsInput.trim() || 'Institutional constraints and distributional impacts.',
      evaluationPrompts:
        prompts.length > 0
          ? prompts
          : ['Evaluate the key policy trade-offs and unintended consequences.'],
      readingTimeMinutes: Math.max(3, Math.ceil(summaryText.trim().split(/\s+/).length / 180)),
      isCustom: true,
    };

    onAddCustomSummary(created);
    setTitle('');
    setSummaryText('');
    setTopicsInput('');
    setPoliticsInput('');
    setPromptsInput('');
    setWeekNum(weekNum + 1);
    setSaveMessage(`Added Week ${created.weekNumber} briefing.`);
    setTimeout(() => setSaveMessage(null), 3000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-stone-200 bg-[#FBFBF9] shadow-xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 id="settings-modal-title" className="font-serif text-xl font-semibold text-[#1C1917]">
            Family Profiles &amp; Journal Data
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="flex h-9 w-9 items-center justify-center rounded-md text-stone-500 hover:bg-stone-200/70 hover:text-[#1C1917] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-stone-200 px-6">
          <div className="flex items-center gap-6 overflow-x-auto">
            {[
              { id: 'profiles', label: 'Family & University' },
              { id: 'add-week', label: 'Add Weekly JSON' },
              { id: 'backup', label: 'Local Storage Backup' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id as typeof activeTab);
                  setImportFeedback(null);
                  setSaveMessage(null);
                }}
                className={`relative py-3 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'text-[#1E3A8A] font-semibold'
                    : 'text-stone-500 hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-0.5 bg-[#1E3A8A]" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {saveMessage && (
            <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
              {saveMessage}
            </div>
          )}

          {importFeedback && (
            <div
              className={`mb-4 rounded-md border px-4 py-2.5 text-sm ${
                importFeedback.type === 'ok'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900'
              }`}
            >
              {importFeedback.msg}
            </div>
          )}

          {activeTab === 'profiles' && (
            <form onSubmit={handleSaveProfiles} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Student Name
                  </label>
                  <input
                    type="text"
                    value={profilesForm.studentName}
                    onChange={(e) =>
                      setProfilesForm({ ...profilesForm, studentName: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Parent 1 Name
                  </label>
                  <input
                    type="text"
                    value={profilesForm.parent1Name}
                    onChange={(e) =>
                      setProfilesForm({ ...profilesForm, parent1Name: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Parent 2 Name
                  </label>
                  <input
                    type="text"
                    value={profilesForm.parent2Name}
                    onChange={(e) =>
                      setProfilesForm({ ...profilesForm, parent2Name: e.target.value })
                    }
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Target University Course &amp; Entry Year
                </label>
                <input
                  type="text"
                  value={profilesForm.targetCourses}
                  onChange={(e) =>
                    setProfilesForm({ ...profilesForm, targetCourses: e.target.value })
                  }
                  className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  University Start Date (September 2027)
                </label>
                <input
                  type="date"
                  value={profilesForm.matriculationTarget}
                  onChange={(e) =>
                    setProfilesForm({ ...profilesForm, matriculationTarget: e.target.value })
                  }
                  className="w-full sm:w-56 rounded-md border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="min-h-[40px] rounded-md bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] cursor-pointer"
                >
                  Save Profiles
                </button>
              </div>
            </form>
          )}

          {activeTab === 'add-week' && (
            <div className="space-y-6">
              <div className="rounded-md border border-stone-200 bg-white p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#1C1917]">
                      Import a Weekly Summary JSON File
                    </h3>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Upload a `.json` file containing title, summary, and economicsTopics.
                    </p>
                  </div>
                  <input
                    ref={summaryJsonInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleSummaryJsonUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => summaryJsonInputRef.current?.click()}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Import Summary JSON
                  </button>
                </div>
              </div>

              <form onSubmit={handleCreateWeek} className="space-y-4 border-t border-stone-200 pt-5">
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  Or Create a New Weekly Briefing Manually
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Week Number
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={weekNum}
                      onChange={(e) => setWeekNum(Number(e.target.value))}
                      className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 font-mono text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Date Range
                    </label>
                    <input
                      type="text"
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      placeholder="14 Dec – 20 Dec 2026"
                      className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1">
                      Edexcel Theme
                    </label>
                    <select
                      value={theme}
                      onChange={(e) => setTheme(e.target.value as EdexcelTheme)}
                      className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="Theme 1">Theme 1</option>
                      <option value="Theme 2">Theme 2</option>
                      <option value="Theme 3">Theme 3</option>
                      <option value="Theme 4">Theme 4</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., UK Productivity Puzzle and Industrial Strategy"
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Weekly Economics &amp; Politics Summary
                  </label>
                  <textarea
                    rows={4}
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                    placeholder="Write the weekly synthesis connecting current events to Edexcel theory..."
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm leading-relaxed"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Economics Topics (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={topicsInput}
                    onChange={(e) => setTopicsInput(e.target.value)}
                    placeholder="Supply-side policies, Labour productivity, Human capital"
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Politics Intersection
                  </label>
                  <input
                    type="text"
                    value={politicsInput}
                    onChange={(e) => setPoliticsInput(e.target.value)}
                    placeholder="Devolution, Treasury priorities, and parliamentary scrutiny"
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Evaluation Prompts (one per line)
                  </label>
                  <textarea
                    rows={2}
                    value={promptsInput}
                    onChange={(e) => setPromptsInput(e.target.value)}
                    placeholder="To what extent can regional devolution resolve UK productivity disparities?"
                    className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white hover:bg-[#172D6B] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    Add Weekly Briefing
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-5">
              <p className="text-sm text-stone-600 leading-relaxed">
                All student reflections, parent comments, profiles, and custom briefings are stored
                locally in your browser&apos;s <span className="font-mono text-xs">localStorage</span>.
                Export a JSON backup whenever you want to transfer records across devices.
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-stone-100 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Export Full Backup (.json)
                </button>

                <input
                  ref={backupFileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleBackupFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => backupFileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#1C1917] hover:bg-stone-100 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  Restore From Backup
                </button>
              </div>

              <div className="border-t border-stone-200 pt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSamples();
                    setSaveMessage('Starter example entries restored.');
                    setConfirmClear(false);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Starter Examples
                </button>

                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-800 hover:bg-red-100 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear All Journal Entries
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearEntries();
                        setConfirmClear(false);
                        setSaveMessage('All reflections and comments cleared.');
                      }}
                      className="min-h-[40px] rounded-md bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="min-h-[40px] rounded-md border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
