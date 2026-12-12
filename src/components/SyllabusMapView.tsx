import React from 'react';
import { ArrowRight, BookmarkCheck, CheckCircle2 } from 'lucide-react';
import { EDEXCEL_THEMES_META } from '../data/loadSummaries';
import { isReflectionComplete } from '../hooks/useJournalStore';
import { EdexcelTheme, UserProfiles, WeekEntryData, WeeklySummary } from '../types/journal';

interface SyllabusMapViewProps {
  summaries: WeeklySummary[];
  getWeekEntry: (weekId: string) => WeekEntryData;
  profiles: UserProfiles;
  onSelectWeek: (weekId: string) => void;
}

export const SyllabusMapView: React.FC<SyllabusMapViewProps> = ({
  summaries,
  getWeekEntry,
  profiles,
  onSelectWeek,
}) => {
  const ucasHighlightedWeeks = summaries.filter(
    (week) => getWeekEntry(week.id).reflection.ucasLinked
  );

  return (
    <div className="space-y-12">
      <header className="border-b border-stone-200 pb-6">
        <p className="text-xs font-medium tracking-wider text-stone-500 uppercase">
          Specification Mapping &amp; University Preparation
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold text-[#1C1917] text-balance">
          Edexcel 9EC0 Syllabus &amp; UCAS 2027 Bank
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
          Cross-reference every weekly Economics &amp; Politics summary against the four Edexcel
          A-Level themes, and review highlighted reflections curated for {profiles.targetCourses}.
        </p>
      </header>

      {/* UCAS 2027 Interview & Personal Statement Bank */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-[#1E3A8A]" />
            <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
              UCAS 2027 Interview &amp; Essay Bank
            </h2>
          </div>
          <span className="font-mono text-xs text-stone-500 tabular-nums">
            {ucasHighlightedWeeks.length} flagged{' '}
            {ucasHighlightedWeeks.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {ucasHighlightedWeeks.length === 0 ? (
          <div className="rounded-lg border border-stone-200 bg-white p-6 text-sm text-stone-600">
            No weeks are flagged yet. Open any weekly briefing and check{' '}
            <strong className="font-semibold text-[#1C1917]">
              Flag for UCAS 2027 Interview Bank
            </strong>{' '}
            to curate your strongest Economics &amp; Politics talking points here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {ucasHighlightedWeeks.map((week) => {
              const entry = getWeekEntry(week.id);
              return (
                <article
                  key={week.id}
                  className="rounded-lg border border-stone-200 bg-white p-6 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
                    <span className="font-mono font-medium text-[#1E3A8A] tabular-nums">
                      Week {String(week.weekNumber).padStart(2, '0')} · {week.edexcelTheme}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectWeek(week.id)}
                      className="inline-flex items-center gap-1 font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
                    >
                      Open Briefing
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-[#1C1917]">{week.title}</h3>

                  {entry.reflection.evaluation.trim() && (
                    <div className="rounded-md border border-stone-200 bg-[#FBFBF9] p-4">
                      <p className="text-xs font-semibold text-stone-600 mb-1">
                        Student AO4 Evaluation
                      </p>
                      <p className="text-sm leading-relaxed text-stone-700">
                        {entry.reflection.evaluation}
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-stone-500">
                    <strong className="font-semibold text-stone-700">Politics Angle:</strong>{' '}
                    {week.politicsIntersection}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Edexcel Themes 1–4 Grid */}
      <section className="space-y-5 border-t border-stone-200 pt-10">
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
          Edexcel Themes 1–4 Breakdown
        </h2>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {(['Theme 1', 'Theme 2', 'Theme 3', 'Theme 4'] as EdexcelTheme[]).map((themeKey) => {
            const meta = EDEXCEL_THEMES_META[themeKey];
            const themeWeeks = summaries.filter((s) => s.edexcelTheme === themeKey);

            return (
              <div
                key={themeKey}
                className="flex flex-col justify-between rounded-lg border border-stone-200 bg-white p-6"
              >
                <div>
                  <p className="font-mono text-xs font-medium text-[#1E3A8A]">{meta.code}</p>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-[#1C1917]">
                    {meta.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-stone-500">{meta.focus}</p>

                  <div className="mt-5 divide-y divide-stone-100 border-t border-stone-100">
                    {themeWeeks.length === 0 ? (
                      <p className="py-4 text-xs italic text-stone-400">
                        No briefings logged for {themeKey} yet.
                      </p>
                    ) : (
                      themeWeeks.map((week) => {
                        const entry = getWeekEntry(week.id);
                        const complete = isReflectionComplete(entry.reflection);
                        return (
                          <div
                            key={week.id}
                            className="flex items-start justify-between gap-3 py-3.5"
                          >
                            <div className="space-y-1">
                              <button
                                type="button"
                                onClick={() => onSelectWeek(week.id)}
                                className="text-left text-sm font-semibold text-[#1C1917] hover:text-[#1E3A8A] transition-colors cursor-pointer"
                              >
                                Week {String(week.weekNumber).padStart(2, '0')}: {week.title}
                              </button>
                              <p className="text-xs text-stone-500">
                                {week.economicsTopics.join(' · ')}
                              </p>
                            </div>
                            <span
                              className={`mt-0.5 inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                                complete ? 'text-emerald-800' : 'text-stone-400'
                              }`}
                            >
                              {complete && <CheckCircle2 className="h-3.5 w-3.5" />}
                              {complete ? 'Complete' : 'Pending'}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
