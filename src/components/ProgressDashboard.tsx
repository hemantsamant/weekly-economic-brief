import React, { useMemo } from 'react';
import { ArrowUpRight, CheckCircle2, Clock, Minus } from 'lucide-react';
import { EDEXCEL_THEMES_META } from '../data/loadSummaries';
import { isReflectionComplete } from '../hooks/useJournalStore';
import { EdexcelTheme, UserProfiles, WeekEntryData, WeeklySummary } from '../types/journal';

interface ProgressDashboardProps {
  summaries: WeeklySummary[];
  getWeekEntry: (weekId: string) => WeekEntryData;
  profiles: UserProfiles;
  onSelectWeek: (weekId: string) => void;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  summaries,
  getWeekEntry,
  profiles,
  onSelectWeek,
}) => {
  const analytics = useMemo(() => {
    let completedWeeks = 0;
    let obsWords = 0;
    let lpWords = 0;
    let evalWords = 0;
    let parent1Comments = 0;
    let parent2Comments = 0;
    let ucasReadyCount = 0;

    const confidenceCounts = {
      developing: 0,
      secure: 0,
      'exam-ready': 0,
    };

    const themeStats: Record<
      EdexcelTheme,
      { total: number; completed: number; started: number }
    > = {
      'Theme 1': { total: 0, completed: 0, started: 0 },
      'Theme 2': { total: 0, completed: 0, started: 0 },
      'Theme 3': { total: 0, completed: 0, started: 0 },
      'Theme 4': { total: 0, completed: 0, started: 0 },
    };

    for (const week of summaries) {
      const entry = getWeekEntry(week.id);
      const r = entry.reflection;
      const complete = isReflectionComplete(r);
      const started = Boolean(
        r.observations.trim() || r.learningPoints.trim() || r.evaluation.trim()
      );

      themeStats[week.edexcelTheme].total += 1;
      if (complete) {
        completedWeeks += 1;
        themeStats[week.edexcelTheme].completed += 1;
      }
      if (started) {
        themeStats[week.edexcelTheme].started += 1;
        confidenceCounts[r.confidenceLevel] += 1;
      }

      obsWords += countWords(r.observations);
      lpWords += countWords(r.learningPoints);
      evalWords += countWords(r.evaluation);

      if (r.ucasLinked) ucasReadyCount += 1;

      for (const c of entry.comments) {
        if (c.authorRole === 'parent1') parent1Comments += 1;
        else parent2Comments += 1;
      }
    }

    const totalWords = obsWords + lpWords + evalWords;
    const totalComments = parent1Comments + parent2Comments;
    const completionPct =
      summaries.length > 0 ? Math.round((completedWeeks / summaries.length) * 100) : 0;

    // Days to Sept 2027 matriculation
    const targetDate = new Date(profiles.matriculationTarget || '2027-09-20');
    const now = new Date();
    const diffDays = Math.max(
      0,
      Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    );
    const diffMonths = Math.max(0, Math.round(diffDays / 30.4));

    return {
      completedWeeks,
      completionPct,
      obsWords,
      lpWords,
      evalWords,
      totalWords,
      parent1Comments,
      parent2Comments,
      totalComments,
      ucasReadyCount,
      confidenceCounts,
      themeStats,
      diffDays,
      diffMonths,
    };
  }, [summaries, getWeekEntry, profiles.matriculationTarget]);

  const maxSectionWords = Math.max(
    analytics.obsWords,
    analytics.lpWords,
    analytics.evalWords,
    1
  );

  return (
    <div className="space-y-10">
      <header className="border-b border-stone-200 pb-6">
        <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
          Progress Analytics &amp; Family Review
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917] text-balance">
          Learning Progress Dashboard
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
          Tracking {profiles.studentName || 'Student'}&apos;s weekly Edexcel Economics &amp;
          Politics synthesis, evaluation rigor, and parent dialogue ahead of September 2027
          university entry.
        </p>
      </header>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Completion Rate</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#1C1917] tabular-nums">
            {analytics.completionPct}%
          </p>
          <p className="mt-1 text-xs text-stone-500 tabular-nums">
            {analytics.completedWeeks} of {summaries.length} weeks fully logged
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Total Reflection Words</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#1C1917] tabular-nums">
            {analytics.totalWords.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-stone-500 tabular-nums">
            {analytics.ucasReadyCount} UCAS-flagged entries
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">Parent Engagement</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#1C1917] tabular-nums">
            {analytics.totalComments}
          </p>
          <p className="mt-1 text-xs text-stone-500 tabular-nums">
            {profiles.parent1Name}: {analytics.parent1Comments} · {profiles.parent2Name}:{' '}
            {analytics.parent2Comments}
          </p>
        </div>

        <div className="rounded-lg border border-stone-200 bg-white p-5">
          <p className="text-xs font-medium text-stone-500">University Entry Target</p>
          <p className="mt-2 font-mono text-3xl font-medium text-[#1E3A8A] tabular-nums">
            {analytics.diffMonths} mo
          </p>
          <p className="mt-1 text-xs text-stone-500 tabular-nums">
            {analytics.diffDays} days to Sept 2027 start
          </p>
        </div>
      </section>

      {/* Theme Coverage & Reflection Balance */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Edexcel Theme Coverage */}
        <div className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-7">
          <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
            Edexcel A-Level Theme Coverage
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Completed 3-part reflections versus total weekly briefings per syllabus theme.
          </p>

          <div className="mt-6 space-y-5">
            {(['Theme 1', 'Theme 2', 'Theme 3', 'Theme 4'] as EdexcelTheme[]).map((theme) => {
              const stat = analytics.themeStats[theme];
              const meta = EDEXCEL_THEMES_META[theme];
              const pct = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;

              return (
                <div key={theme} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#1C1917]">
                      {theme}: {meta.name}
                    </span>
                    <span className="font-mono text-stone-600 tabular-nums">
                      {stat.completed}/{stat.total} complete ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-sm bg-stone-100">
                    <div
                      className="h-full bg-[#1E3A8A] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reflection Depth & AO4 Balance */}
        <div className="rounded-lg border border-stone-200 bg-white p-6 lg:col-span-5">
          <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
            Reflection Depth by Section
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            Balanced word distribution ensures strong AO4 evaluation alongside knowledge.
          </p>

          <div className="mt-6 space-y-4">
            {[
              { label: 'Observations', words: analytics.obsWords, color: 'bg-stone-700' },
              { label: 'Learning Points', words: analytics.lpWords, color: 'bg-stone-500' },
              { label: 'Evaluation (AO4)', words: analytics.evalWords, color: 'bg-[#1E3A8A]' },
            ].map((row) => {
              const widthPct = Math.round((row.words / maxSectionWords) * 100);
              return (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-stone-700">{row.label}</span>
                    <span className="font-mono text-stone-600 tabular-nums">
                      {row.words} words
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-sm bg-stone-100">
                    <div
                      className={`h-full ${row.color} transition-all duration-300`}
                      style={{ width: `${row.words > 0 ? Math.max(widthPct, 6) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 border-t border-stone-200 pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Self-Assessed Confidence (Started Weeks)
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-md border border-stone-200 bg-[#FBFBF9] p-3">
                <p className="font-mono text-lg font-medium text-[#1C1917] tabular-nums">
                  {analytics.confidenceCounts.developing}
                </p>
                <p className="text-[11px] text-stone-500">Developing</p>
              </div>
              <div className="rounded-md border border-stone-200 bg-[#FBFBF9] p-3">
                <p className="font-mono text-lg font-medium text-[#1C1917] tabular-nums">
                  {analytics.confidenceCounts.secure}
                </p>
                <p className="text-[11px] text-stone-500">Secure</p>
              </div>
              <div className="rounded-md border border-stone-200 bg-[#FBFBF9] p-3">
                <p className="font-mono text-lg font-medium text-[#1E3A8A] tabular-nums">
                  {analytics.confidenceCounts['exam-ready']}
                </p>
                <p className="text-[11px] text-stone-500">Exam-Ready</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Completion Ledger Table */}
      <section className="rounded-lg border border-stone-200 bg-white overflow-hidden">
        <div className="border-b border-stone-200 px-6 py-4">
          <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
            Weekly Completion Ledger
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
              <tr>
                <th className="px-6 py-3">Week</th>
                <th className="px-4 py-3">Briefing Title</th>
                <th className="px-4 py-3">Theme</th>
                <th className="px-4 py-3">Observations</th>
                <th className="px-4 py-3">Learning</th>
                <th className="px-4 py-3">Evaluation</th>
                <th className="px-4 py-3 text-right">Parent Notes</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {summaries.map((week) => {
                const entry = getWeekEntry(week.id);
                const r = entry.reflection;
                const hasObs = Boolean(r.observations.trim());
                const hasLp = Boolean(r.learningPoints.trim());
                const hasEval = Boolean(r.evaluation.trim());

                const renderCellStatus = (done: boolean) =>
                  done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Done
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                      <Minus className="h-3.5 w-3.5" />
                      Pending
                    </span>
                  );

                return (
                  <tr key={week.id} className="hover:bg-stone-50/70 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-xs font-medium text-[#1E3A8A] tabular-nums whitespace-nowrap">
                      W{String(week.weekNumber).padStart(2, '0')}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#1C1917] max-w-xs truncate">
                      {week.title}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-stone-600 whitespace-nowrap">
                      {week.edexcelTheme}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{renderCellStatus(hasObs)}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{renderCellStatus(hasLp)}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{renderCellStatus(hasEval)}</td>
                    <td className="px-4 py-3.5 text-right font-mono text-xs text-stone-600 tabular-nums">
                      {entry.comments.length}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectWeek(week.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {summaries.length > 0 && analytics.completedWeeks === 0 && (
          <div className="flex items-center gap-2 border-t border-stone-200 bg-stone-50 px-6 py-3 text-xs text-stone-600">
            <Clock className="h-3.5 w-3.5 text-stone-500" />
            <span>
              Complete Observations, Learning Points, and Evaluation on any briefing to mark it
              fully complete.
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
