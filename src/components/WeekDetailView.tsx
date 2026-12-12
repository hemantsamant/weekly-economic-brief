import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  MessageSquare,
  Pencil,
  Trash2,
  BookmarkCheck,
  FileText,
  Eye,
  EyeOff,
} from 'lucide-react';
import { EDEXCEL_THEMES_META } from '../data/loadSummaries';
import {
  ConfidenceLevel,
  StudentReflection,
  UserProfiles,
  UserRole,
  WeekEntryData,
  WeeklySummary,
} from '../types/journal';

interface WeekDetailViewProps {
  week: WeeklySummary;
  entry: WeekEntryData;
  activeRole: UserRole;
  profiles: UserProfiles;
  hasPrevious: boolean;
  hasNext: boolean;
  onBack: () => void;
  onNavigatePrevious: () => void;
  onNavigateNext: () => void;
  onSwitchRole: (role: UserRole) => void;
  onSaveReflection: (weekId: string, reflection: StudentReflection) => void;
  onAddComment: (weekId: string, authorRole: 'parent1' | 'parent2', text: string) => void;
  onEditComment: (weekId: string, commentId: string, text: string) => void;
  onDeleteComment: (weekId: string, commentId: string) => void;
  onDeleteCustomWeek?: (weekId: string) => void;
}

function formatDateTime(isoString: string | null): string {
  if (!isoString) return '';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export const WeekDetailView: React.FC<WeekDetailViewProps> = ({
  week,
  entry,
  activeRole,
  profiles,
  hasPrevious,
  hasNext,
  onBack,
  onNavigatePrevious,
  onNavigateNext,
  onSwitchRole,
  onSaveReflection,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onDeleteCustomWeek,
}) => {
  const [formState, setFormState] = useState<StudentReflection>(entry.reflection);
  const [saveNotice, setSaveNotice] = useState(false);

  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');

  // Story selector and skeleton plan visibility for structured Edexcel briefs
  const [selectedStoryIdx, setSelectedStoryIdx] = useState<number>(0);
  const [revealedDrills, setRevealedDrills] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setFormState(entry.reflection);
    setSaveNotice(false);
    setCommentText('');
    setEditingCommentId(null);
    setSelectedStoryIdx(0);
    setRevealedDrills({});
  }, [week.id, entry.reflection]);

  const isStudent = activeRole === 'student';
  const isParent = activeRole === 'parent1' || activeRole === 'parent2';
  const themeMeta = EDEXCEL_THEMES_META[week.edexcelTheme];
  const hasStories = Boolean(week.stories && week.stories.length > 0);
  const activeStory = hasStories ? week.stories![selectedStoryIdx] ?? week.stories![0] : null;

  const handleReflectionChange = <K extends keyof StudentReflection>(
    field: K,
    value: StudentReflection[K]
  ) => {
    const updated = { ...formState, [field]: value };
    setFormState(updated);
    onSaveReflection(week.id, updated);
  };

  const handleExplicitSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveReflection(week.id, formState);
    setSaveNotice(true);
    setTimeout(() => setSaveNotice(false), 2500);
  };

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isParent || !commentText.trim()) return;
    onAddComment(week.id, activeRole, commentText);
    setCommentText('');
  };

  const handleSaveEditedComment = (commentId: string) => {
    if (!editingText.trim()) return;
    onEditComment(week.id, commentId, editingText);
    setEditingCommentId(null);
    setEditingText('');
  };

  const toggleDrillReveal = (storyNumber: number) => {
    setRevealedDrills((prev) => ({ ...prev, [storyNumber]: !prev[storyNumber] }));
  };

  const paragraphs = week.summary.split('\n\n').filter(Boolean);

  const getAuthorLabel = (role: 'parent1' | 'parent2') => {
    return role === 'parent1'
      ? profiles.parent1Name || 'Parent 1'
      : profiles.parent2Name || 'Parent 2';
  };

  return (
    <div className="space-y-8">
      {/* Top Breadcrumb & Week Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-stone-600 hover:text-[#1C1917] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Weekly Briefs
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {week.sourcePdfUrl && (
            <a
              href={week.sourcePdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1E3A8A] hover:bg-stone-100 whitespace-nowrap shrink-0"
            >
              <FileText className="h-3.5 w-3.5" />
              {week.sourcePdfLabel || 'Open Original PDF'}
            </a>
          )}
          {week.isCustom && onDeleteCustomWeek && (
            <button
              type="button"
              onClick={() => onDeleteCustomWeek(week.id)}
              className="min-h-[38px] rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 cursor-pointer"
            >
              Remove Custom Week
            </button>
          )}
          <button
            type="button"
            disabled={!hasPrevious}
            onClick={onNavigatePrevious}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] disabled:opacity-40 hover:bg-stone-100 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Newer Week
          </button>
          <button
            type="button"
            disabled={!hasNext}
            onClick={onNavigateNext}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-[#1C1917] disabled:opacity-40 hover:bg-stone-100 cursor-pointer disabled:cursor-not-allowed"
          >
            Older Week
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main 2-Column Editorial Briefing + Reflection Workspace */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left Column: Weekly Summary from JSON */}
        <article className="space-y-7 lg:col-span-6">
          <header className="space-y-3 border-b border-stone-200 pb-6">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-stone-500">
              <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                Week {String(week.weekNumber).padStart(2, '0')}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{week.dateRange}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-stone-700">
                {week.edexcelTheme}: {themeMeta.name}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{week.readingTimeMinutes} min read</span>
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-tight text-[#1C1917] sm:text-4xl text-balance">
              {week.title}
            </h1>
          </header>

          {/* Editorial prose overview */}
          <div className="max-w-prose space-y-5 text-[15.5px] leading-[1.75] text-stone-800">
            {paragraphs.map((para, idx) => (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:leading-none first-letter:text-[#1E3A8A]'
                    : undefined
                }
              >
                {para}
              </p>
            ))}
          </div>

          {/* Interactive Story Deep-Dives (when structured PDF stories are present) */}
          {hasStories && activeStory && (
            <section className="space-y-5 border-t border-stone-200 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Edexcel 9EC0 Story Breakdowns
                </h2>
                <div
                  role="tablist"
                  aria-label="Select briefing story"
                  className="inline-flex items-center rounded-lg border border-stone-200 bg-stone-100 p-1"
                >
                  {week.stories!.map((st, idx) => (
                    <button
                      key={st.storyNumber}
                      role="tab"
                      aria-selected={selectedStoryIdx === idx}
                      type="button"
                      onClick={() => setSelectedStoryIdx(idx)}
                      className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedStoryIdx === idx
                          ? 'bg-white text-[#1E3A8A] font-semibold shadow-xs'
                          : 'text-stone-600 hover:text-[#1C1917]'
                      }`}
                    >
                      Story {st.storyNumber}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-5 rounded-lg border border-stone-200 bg-white p-6">
                <div className="space-y-2 border-b border-stone-100 pb-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                    <span className="font-mono font-medium text-[#1E3A8A]">
                      Story 0{activeStory.storyNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeStory.paperTag}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#1C1917] text-balance">
                    {activeStory.title}
                  </h3>
                  <p className="text-xs text-stone-600">
                    <strong className="font-semibold text-stone-800">Specification Link:</strong>{' '}
                    {activeStory.specLink}
                  </p>
                </div>

                {/* Context & Quantitative Data (AO2) */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    1. Context &amp; Quantitative Data (AO2)
                  </h4>
                  <p className="text-sm leading-relaxed text-stone-800">
                    {activeStory.contextData}
                  </p>
                </div>

                {/* KAA Chain of Analysis */}
                <div className="space-y-3 rounded-md border border-stone-200 bg-[#FBFBF9] p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    2. KAA Chain of Analysis (AO1 / AO3)
                  </h4>
                  <dl className="space-y-2.5 text-sm leading-relaxed">
                    <div>
                      <dt className="inline font-semibold text-[#1C1917]">Cause: </dt>
                      <dd className="inline text-stone-700">{activeStory.kaaChain.cause}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-[#1C1917]">Mechanism: </dt>
                      <dd className="inline text-stone-700">{activeStory.kaaChain.mechanism}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-[#1C1917]">Transmission: </dt>
                      <dd className="inline text-stone-700">
                        {activeStory.kaaChain.transmission}
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold text-[#1C1917]">Economic Outcome: </dt>
                      <dd className="inline text-stone-700">{activeStory.kaaChain.outcome}</dd>
                    </div>
                    <div className="border-t border-stone-200 pt-2.5">
                      <dt className="inline font-semibold text-[#1E3A8A]">Required Diagram: </dt>
                      <dd className="inline text-stone-700">{activeStory.kaaChain.diagram}</dd>
                    </div>
                  </dl>
                </div>

                {/* Level 4 Evaluation */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    3. Level 4 Evaluation (AO4)
                  </h4>
                  <ul className="space-y-2 text-sm leading-relaxed text-stone-700">
                    {activeStory.level4Evaluation.map((point, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="font-mono text-xs text-[#1E3A8A] pt-1" aria-hidden="true">
                          —
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Exam Question Drill with Revealable Skeleton Plan */}
                <div className="rounded-md border border-stone-200 bg-stone-100/70 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1E3A8A]">
                      Edexcel Exam Question Drill
                    </h4>
                    <span className="font-mono text-xs text-stone-600 tabular-nums">
                      {activeStory.examDrill.marksAndPaper}
                    </span>
                  </div>

                  <p className="font-serif text-base italic text-[#1C1917]">
                    &ldquo;{activeStory.examDrill.question}&rdquo;
                  </p>

                  <div>
                    <button
                      type="button"
                      onClick={() => toggleDrillReveal(activeStory.storyNumber)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-stone-50 cursor-pointer"
                    >
                      {revealedDrills[activeStory.storyNumber] ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide Skeleton Plan
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Reveal Skeleton Plan
                        </>
                      )}
                    </button>
                  </div>

                  {revealedDrills[activeStory.storyNumber] && (
                    <ul className="space-y-2 border-t border-stone-200 pt-3 text-xs leading-relaxed text-stone-700">
                      {activeStory.examDrill.skeletonPlan.map((step, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-mono font-medium text-[#1E3A8A]" aria-hidden="true">
                            0{idx + 1}.
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Economics Topics Box */}
          <section className="rounded-lg border border-stone-200 bg-white p-5">
            <h2 className="font-serif text-base font-semibold text-[#1C1917]">
              Edexcel Economics Topics Covered
            </h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {week.economicsTopics.map((topic) => (
                <li
                  key={topic}
                  className="flex items-baseline gap-2 text-sm text-stone-700 leading-snug"
                >
                  <span className="font-mono text-xs text-[#1E3A8A]" aria-hidden="true">
                    —
                  </span>
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Politics & Institutional Intersection */}
          <section className="rounded-lg border border-stone-200 bg-stone-100/70 p-5">
            <h2 className="font-serif text-base font-semibold text-[#1C1917]">
              Politics &amp; Institutional Intersection
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-700">
              {week.politicsIntersection}
            </p>
          </section>

          {/* AO4 & University Interview Prompts */}
          <section className="space-y-3 border-t border-stone-200 pt-5">
            <h2 className="font-serif text-base font-semibold text-[#1C1917]">
              Evaluation &amp; University Discussion Prompts
            </h2>
            <ol className="space-y-2.5 text-sm leading-relaxed text-stone-700">
              {week.evaluationPrompts.map((prompt, index) => (
                <li key={index} className="flex gap-3">
                  <span className="font-mono text-xs font-medium text-[#1E3A8A] pt-0.5 tabular-nums">
                    0{index + 1}.
                  </span>
                  <span>{prompt}</span>
                </li>
              ))}
            </ol>
          </section>
        </article>

        {/* Right Column: Student Reflection + Parent Commentary */}
        <div className="space-y-8 lg:col-span-6">
          {/* Student Reflection Workspace */}
          <section className="rounded-lg border border-stone-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                  {profiles.studentName || 'Student'}&apos;s Learning Log
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  {entry.reflection.updatedAt
                    ? `Last saved ${formatDateTime(entry.reflection.updatedAt)}`
                    : 'Not yet completed for this week'}
                </p>
              </div>

              {!isStudent && (
                <button
                  type="button"
                  onClick={() => onSwitchRole('student')}
                  className="min-h-[36px] rounded-md border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Switch to {profiles.studentName || 'Student'} to Edit
                </button>
              )}
            </div>

            {isStudent ? (
              <form onSubmit={handleExplicitSave} className="mt-5 space-y-5">
                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label
                      htmlFor="observations-input"
                      className="text-sm font-semibold text-[#1C1917]"
                    >
                      Observations
                    </label>
                    <span className="text-xs text-stone-400">
                      Real-world data, trends &amp; political dynamics
                    </span>
                  </div>
                  <textarea
                    id="observations-input"
                    rows={4}
                    value={formState.observations}
                    onChange={(e) => handleReflectionChange('observations', e.target.value)}
                    placeholder="What economic data points (e.g. 0.0% GDP, 3.6% CPI, -6.2% housing), policy shifts, or political incentives stood out?"
                    className="w-full rounded-md border border-stone-300 bg-[#FBFBF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#1C1917] placeholder:text-stone-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label
                      htmlFor="learning-points-input"
                      className="text-sm font-semibold text-[#1C1917]"
                    >
                      Learning Points
                    </label>
                    <span className="text-xs text-stone-400">
                      Edexcel definitions, KAA chains &amp; diagrams
                    </span>
                  </div>
                  <textarea
                    id="learning-points-input"
                    rows={4}
                    value={formState.learningPoints}
                    onChange={(e) => handleReflectionChange('learningPoints', e.target.value)}
                    placeholder="Summarise the core Edexcel KAA chains, AD/AS or externality diagrams, and political-economy concepts learned..."
                    className="w-full rounded-md border border-stone-300 bg-[#FBFBF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#1C1917] placeholder:text-stone-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <label
                      htmlFor="evaluation-input"
                      className="text-sm font-semibold text-[#1C1917]"
                    >
                      Evaluation (AO4)
                    </label>
                    <span className="text-xs text-stone-400">
                      Trade-offs, time lags, assumptions &amp; judgement
                    </span>
                  </div>
                  <textarea
                    id="evaluation-input"
                    rows={5}
                    value={formState.evaluation}
                    onChange={(e) => handleReflectionChange('evaluation', e.target.value)}
                    placeholder="Weigh both sides: short-run vs long-run impacts, 18–24 month transmission lags, unintended consequences, and your reasoned judgement..."
                    className="w-full rounded-md border border-stone-300 bg-[#FBFBF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#1C1917] placeholder:text-stone-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                  />
                </div>

                {/* Confidence & UCAS Prep Options */}
                <div className="flex flex-col gap-4 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="block text-xs font-semibold text-stone-600 mb-1.5">
                      Topic Confidence
                    </span>
                    <div className="inline-flex rounded-lg border border-stone-200 bg-stone-100 p-0.5">
                      {(
                        [
                          { id: 'developing', label: 'Developing' },
                          { id: 'secure', label: 'Secure' },
                          { id: 'exam-ready', label: 'Exam-Ready' },
                        ] as { id: ConfidenceLevel; label: string }[]
                      ).map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() => handleReflectionChange('confidenceLevel', lvl.id)}
                          className={`min-h-[32px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            formState.confidenceLevel === lvl.id
                              ? 'bg-white text-[#1E3A8A] font-semibold shadow-xs'
                              : 'text-stone-600 hover:text-[#1C1917]'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2.5 text-xs font-medium text-stone-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formState.ucasLinked}
                      onChange={(e) => handleReflectionChange('ucasLinked', e.target.checked)}
                      className="h-4 w-4 rounded border-stone-300 accent-[#1E3A8A]"
                    />
                    <span>Flag for UCAS 2027 Interview Bank</span>
                  </label>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-stone-500">
                    {saveNotice ? (
                      <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                        <Check className="h-3.5 w-3.5" />
                        Saved to browser storage
                      </span>
                    ) : (
                      'Changes auto-save locally'
                    )}
                  </span>
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-md bg-[#1E3A8A] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Save Reflection
                  </button>
                </div>
              </form>
            ) : (
              /* Read-only view when Parent 1 or Parent 2 is active */
              <div className="mt-5 space-y-5">
                {[
                  { label: 'Observations', value: entry.reflection.observations },
                  { label: 'Learning Points', value: entry.reflection.learningPoints },
                  { label: 'Evaluation (AO4)', value: entry.reflection.evaluation },
                ].map((section) => (
                  <div key={section.label} className="space-y-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      {section.label}
                    </h3>
                    {section.value.trim() ? (
                      <p className="whitespace-pre-line rounded-md border border-stone-200 bg-[#FBFBF9] p-3.5 text-sm leading-relaxed text-stone-800">
                        {section.value}
                      </p>
                    ) : (
                      <p className="rounded-md border border-dashed border-stone-200 bg-stone-50/70 p-3.5 text-xs italic text-stone-400">
                        {profiles.studentName || 'Student'} has not added {section.label.toLowerCase()}{' '}
                        yet.
                      </p>
                    )}
                  </div>
                ))}

                <div className="flex flex-wrap items-center gap-4 border-t border-stone-100 pt-3 text-xs text-stone-600">
                  <span>
                    Confidence:{' '}
                    <strong className="font-semibold text-[#1C1917] capitalize">
                      {entry.reflection.confidenceLevel.replace('-', ' ')}
                    </strong>
                  </span>
                  {entry.reflection.ucasLinked && (
                    <span className="inline-flex items-center gap-1 font-medium text-[#1E3A8A]">
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      Flagged for UCAS 2027 Interview Bank
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Parent Commentary Thread */}
          <section className="rounded-lg border border-stone-200 bg-white p-6">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#1E3A8A]" />
                <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
                  Parent Commentary
                </h2>
              </div>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                {entry.comments.length} {entry.comments.length === 1 ? 'note' : 'notes'}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {entry.comments.length === 0 ? (
                <p className="text-sm text-stone-500 py-2">
                  No parent comments yet for this week. Parents can discuss real-world context,
                  challenge assumptions, or suggest university reading links.
                </p>
              ) : (
                entry.comments.map((comment) => {
                  const canManage = activeRole === comment.authorRole;
                  const isEditing = editingCommentId === comment.id;

                  return (
                    <div
                      key={comment.id}
                      className="rounded-md border border-stone-200 bg-[#FBFBF9] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#1C1917]">
                            {getAuthorLabel(comment.authorRole)}
                          </span>
                          <span aria-hidden="true" className="text-stone-400">
                            ·
                          </span>
                          <span className="text-stone-500 tabular-nums">
                            {formatDateTime(comment.updatedAt || comment.createdAt)}
                            {comment.updatedAt ? ' (edited)' : ''}
                          </span>
                        </div>

                        {canManage && !isEditing && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCommentId(comment.id);
                                setEditingText(comment.text);
                              }}
                              aria-label="Edit comment"
                              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-[#1E3A8A] cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteComment(week.id, comment.id)}
                              aria-label="Delete comment"
                              className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-3 space-y-2">
                          <textarea
                            rows={3}
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-[#1C1917] focus:border-[#1E3A8A] focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingCommentId(null)}
                              className="min-h-[34px] rounded-md border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-600 cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEditedComment(comment.id)}
                              className="min-h-[34px] rounded-md bg-[#1E3A8A] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-stone-700">
                          {comment.text}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {isParent ? (
              <form onSubmit={handleSubmitComment} className="mt-5 border-t border-stone-200 pt-5">
                <label
                  htmlFor="parent-comment-input"
                  className="block text-xs font-semibold text-stone-700 mb-2"
                >
                  Add Comment as {getAuthorLabel(activeRole)}
                </label>
                <textarea
                  id="parent-comment-input"
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share feedback on the student's evaluation, ask a follow-up question, or suggest an economics/politics connection..."
                  className="w-full rounded-md border border-stone-300 bg-[#FBFBF9] px-3.5 py-2.5 text-sm leading-relaxed text-[#1C1917] placeholder:text-stone-400 focus:border-[#1E3A8A] focus:bg-white focus:outline-none"
                  required
                />
                <div className="mt-3 flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-md bg-[#1E3A8A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Post Parent Comment
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs text-stone-500">
                <span>Switch reader role to post parent comments:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSwitchRole('parent1')}
                    className="min-h-[34px] rounded-md border border-stone-300 bg-stone-50 px-3 py-1 font-medium text-[#1C1917] hover:bg-stone-100 cursor-pointer"
                  >
                    {profiles.parent1Name || 'Parent 1'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitchRole('parent2')}
                    className="min-h-[34px] rounded-md border border-stone-300 bg-stone-50 px-3 py-1 font-medium text-[#1C1917] hover:bg-stone-100 cursor-pointer"
                  >
                    {profiles.parent2Name || 'Parent 2'}
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
