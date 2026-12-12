import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, MessageSquare, Search, CheckCircle2, Clock } from 'lucide-react';
import {
  getCompletedFieldCount,
  isReflectionComplete,
  isReflectionStarted,
} from '../hooks/useJournalStore';
import { EdexcelTheme, WeekEntryData, WeeklySummary } from '../types/journal';

interface WeeklyBriefsHomeProps {
  summaries: WeeklySummary[];
  getWeekEntry: (weekId: string) => WeekEntryData;
  onSelectWeek: (weekId: string) => void;
  onOpenDashboard: () => void;
  studentName: string;
}

const STUDY_IMAGE_SRC = './src/assets/images/editorial_economics_study_1797079246739.jpg';

export const WeeklyBriefsHome: React.FC<WeeklyBriefsHomeProps> = ({
  summaries,
  getWeekEntry,
  onSelectWeek,
  onOpenDashboard,
  studentName,
}) => {
  const [themeFilter, setThemeFilter] = useState<'ALL' | EdexcelTheme>('ALL');
  const [statusFilter, setStatusFilter] = useState<'all' | 'complete' | 'pending'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const metrics = useMemo(() => {
    let completedWeeks = 0;
    let inProgressWeeks = 0;
    let totalComments = 0;
    let ucasCount = 0;

    for (const week of summaries) {
      const entry = getWeekEntry(week.id);
      if (isReflectionComplete(entry.reflection)) {
        completedWeeks += 1;
      } else if (isReflectionStarted(entry.reflection)) {
        inProgressWeeks += 1;
      }
      totalComments += entry.comments.length;
      if (entry.reflection.ucasLinked) {
        ucasCount += 1;
      }
    }

    return {
      totalWeeks: summaries.length,
      completedWeeks,
      inProgressWeeks,
      totalComments,
      ucasCount,
    };
  }, [summaries, getWeekEntry]);

  const filteredSummaries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summaries.filter((item) => {
      if (themeFilter !== 'ALL' && item.edexcelTheme !== themeFilter) return false;
      const entry = getWeekEntry(item.id);
      const isComplete = isReflectionComplete(entry.reflection);
      if (statusFilter === 'complete' && !isComplete) return false;
      if (statusFilter === 'pending' && isComplete) return false;

      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.politicsIntersection.toLowerCase().includes(q) ||
        item.economicsTopics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [summaries, themeFilter, statusFilter, searchQuery, getWeekEntry]);

  const latestWeek = summaries[0];

  return (
    <div className="space-y-10">
      {/* Editorial Hero Split */}
      <section className="grid grid-cols-1 items-stretch gap-8 border-b border-stone-200 pb-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
              Autumn Term 2026 · University Entry September 2027
            </p>
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#1C1917] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12] text-balance">
              Economics &amp; Politics Weekly Learning Journal
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
              A shared study broadsheet for {studentName} and parents. Read each week&apos;s
              macroeconomic and political briefing, record structured Edexcel observations,
              learning points, and evaluation, and gather family discussion notes in one local
              archive.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            {latestWeek && (
              <button
                type="button"
                onClick={() => onSelectWeek(latestWeek.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#172D6B] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
              >
                Open Week {String(latestWeek.weekNumber).padStart(2, '0')} Briefing
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenDashboard}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#1C1917] transition-colors hover:bg-stone-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
            >
              View Progress Dashboard
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-56 overflow-hidden rounded-lg border border-stone-200 bg-stone-100 sm:h-64 lg:h-full lg:min-h-[260px]">
            {!imgFailed ? (
              <img
                src={STUDY_IMAGE_SRC}
                alt="Sunlit university library desk with economics notebook and financial newspaper"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 p-6 text-center">
                <BookOpen className="h-8 w-8 text-[#1E3A8A]" />
                <p className="mt-2 font-serif text-base font-medium text-[#1C1917]">
                  Edexcel Economics &amp; Politics Archive
                </p>
                <p className="mt-1 text-xs text-stone-500">Weekly Briefings &amp; Reflections</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip below hero split */}
      <section aria-label="Journal overview metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <p className="text-xs font-medium text-stone-500">Completed Weeks</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1C1917] tabular-nums">
            {metrics.completedWeeks} / {metrics.totalWeeks}
          </p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <p className="text-xs font-medium text-stone-500">In Progress</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1C1917] tabular-nums">
            {metrics.inProgressWeeks}
          </p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <p className="text-xs font-medium text-stone-500">Parent Comments</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1C1917] tabular-nums">
            {metrics.totalComments}
          </p>
        </div>
        <div className="rounded-lg border border-stone-200 bg-white p-4">
          <p className="text-xs font-medium text-stone-500">UCAS 2027 Highlights</p>
          <p className="mt-1.5 font-mono text-2xl font-medium text-[#1E3A8A] tabular-nums">
            {metrics.ucasCount}
          </p>
        </div>
      </section>

      {/* Filters & Search Toolbar */}
      <section className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter by Edexcel Theme"
              className="flex flex-wrap items-center gap-1 rounded-lg border border-stone-200 bg-stone-100 p-1"
            >
              {(['ALL', 'Theme 1', 'Theme 2', 'Theme 3', 'Theme 4'] as const).map((t) => {
                const isActive = themeFilter === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setThemeFilter(t)}
                    className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#1C1917] font-semibold shadow-xs'
                        : 'text-stone-600 hover:text-[#1C1917]'
                    }`}
                  >
                    {t === 'ALL' ? 'All Themes' : t}
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label="Filter by completion status"
              className="flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-100 p-1"
            >
              {[
                { id: 'all', label: 'All' },
                { id: 'complete', label: 'Completed' },
                { id: 'pending', label: 'Needs Entry' },
              ].map((st) => {
                const isActive = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id as typeof statusFilter)}
                    className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#1C1917] font-semibold shadow-xs'
                        : 'text-stone-600 hover:text-[#1C1917]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative w-full lg:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, policies, summaries..."
              aria-label="Search weekly summaries"
              className="min-h-[42px] w-full rounded-md border border-stone-300 bg-white pr-3 pl-9 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#1E3A8A] focus:outline-none"
            />
          </div>
        </div>

        {/* Weekly Briefs Grid */}
        {filteredSummaries.length === 0 ? (
          <div className="rounded-lg border border-stone-200 bg-white p-10 text-center">
            <p className="font-serif text-lg font-medium text-[#1C1917]">
              No weekly briefings match your filters
            </p>
            <p className="mt-1 text-sm text-stone-500">
              Try clearing your search query or switching back to All Themes.
            </p>
            <button
              type="button"
              onClick={() => {
                setThemeFilter('ALL');
                setStatusFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 min-h-[40px] rounded-md border border-stone-300 bg-stone-50 px-4 py-2 text-xs font-semibold text-[#1C1917] hover:bg-stone-100 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {filteredSummaries.map((week) => {
              const entry = getWeekEntry(week.id);
              const fieldsDone = getCompletedFieldCount(entry.reflection);
              const isComplete = isReflectionComplete(entry.reflection);
              const isStarted = isReflectionStarted(entry.reflection);
              const commentCount = entry.comments.length;

              return (
                <article
                  key={week.id}
                  className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-6 transition-colors hover:border-stone-300"
                >
                  <div>
                    {/* Quiet 1-line unboxed metadata kicker (Zero-Pill Rule) */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500">
                      <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                        Week {String(week.weekNumber).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{week.dateRange}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-stone-700">{week.edexcelTheme}</span>
                      {week.stories && week.stories.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-stone-700 tabular-nums">
                            {week.stories.length} Stories &amp; Exam Drills
                          </span>
                        </>
                      )}
                      {entry.reflection.ucasLinked && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#1E3A8A]">UCAS 2027</span>
                        </>
                      )}
                    </div>

                    <h2 className="mt-2.5 font-serif text-xl font-semibold leading-snug text-[#1C1917] text-balance">
                      <button
                        type="button"
                        onClick={() => onSelectWeek(week.id)}
                        className="text-left hover:text-[#1E3A8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
                      >
                        {week.title}
                      </button>
                    </h2>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-600">
                      {week.summary}
                    </p>

                    {/* Economics Topics rendered as clean unboxed typographic list */}
                    <div className="mt-4 border-t border-stone-100 pt-3">
                      <p className="text-xs font-semibold text-stone-700">Economics Topics</p>
                      <p className="mt-1 text-xs leading-relaxed text-stone-500">
                        {week.economicsTopics.join(' · ')}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 font-medium ${
                          isComplete
                            ? 'text-emerald-800'
                            : isStarted
                            ? 'text-amber-800'
                            : 'text-stone-500'
                        }`}
                      >
                        {isComplete ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <Clock className="h-3.5 w-3.5" />
                        )}
                        <span className="tabular-nums">
                          {isComplete
                            ? '3/3 Complete'
                            : isStarted
                            ? `${fieldsDone}/3 In Progress`
                            : '0/3 Awaiting Entry'}
                        </span>
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-stone-500 tabular-nums">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {commentCount} {commentCount === 1 ? 'Parent Note' : 'Parent Notes'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectWeek(week.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isComplete ? 'Review Entry' : 'Write Reflection'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
