import { useCallback, useEffect, useMemo, useState } from 'react';
import { getBundledWeeklySummaries } from '../data/loadSummaries';
import {
  JournalStorageState,
  ParentComment,
  StudentReflection,
  UserProfiles,
  UserRole,
  WeekEntryData,
  WeeklySummary,
} from '../types/journal';

const STORAGE_KEY = 'economics_weekly_learning_journal_v1';

export const EMPTY_REFLECTION: StudentReflection = {
  observations: '',
  learningPoints: '',
  evaluation: '',
  confidenceLevel: 'developing',
  ucasLinked: false,
  updatedAt: null,
};

const INITIAL_STATE: JournalStorageState = {
  activeRole: 'student',
  profiles: {
    studentName: 'Student',
    parent1Name: 'Parent 1',
    parent2Name: 'Parent 2',
    targetCourses: 'BSc / BA Economics & Politics (UCAS 2027 Entry)',
    matriculationTarget: '2027-09-20',
  },
  entries: {
    'week-06': {
      reflection: {
        observations:
          'Housing price-to-earnings ratios remain persistently elevated in commuter belts because planning approvals fluctuate slowly even when mortgage rates rise, keeping UK housing supply price inelastic (PES < 1).',
        learningPoints:
          '1. Demand-side housing subsidies (e.g. stamp duty holidays) shift demand right against an inelastic supply curve, raising equilibrium price rather than quantity.\n2. Mancur Olson’s collective action problem explains why concentrated local homeowners out-lobby dispersed prospective buyers.',
        evaluation:
          'Centralised planning targets near rail stations can raise long-run PES and improve geographical labour mobility, yet short-run construction bottlenecks (skilled bricklayers, grid connections) mean supply responses take 3–5 years. Pairing planning reform with infrastructure funding avoids overburdening local services.',
        confidenceLevel: 'exam-ready',
        ucasLinked: true,
        updatedAt: '2026-11-29T18:20:00.000Z',
      },
      comments: [
        {
          id: 'c-seed-1',
          authorRole: 'parent1',
          text: 'Connecting Mancur Olson’s collective action theory to housing supply elasticity is great Politics & Economics crossover for university interviews.',
          createdAt: '2026-11-29T20:05:00.000Z',
        },
        {
          id: 'c-seed-2',
          authorRole: 'parent2',
          text: 'Consider adding a diagram note showing how demand subsidies capitalise into land values when PES is close to zero.',
          createdAt: '2026-11-30T08:15:00.000Z',
        },
      ],
    },
    'week-07': {
      reflection: {
        observations:
          'Sovereign debt restructurings now take significantly longer because bilateral lenders outside the Paris Club and private Eurobond holders have competing seniority incentives.',
        learningPoints:
          'High US interest rates tighten global dollar liquidity, causing currency depreciation in emerging markets and raising the local-currency cost of servicing dollar-denominated debt.',
        evaluation: '',
        confidenceLevel: 'secure',
        ucasLinked: false,
        updatedAt: '2026-12-06T16:30:00.000Z',
      },
      comments: [
        {
          id: 'c-seed-3',
          authorRole: 'parent1',
          text: 'Great observation on creditor coordination. Try adding an evaluation paragraph on IMF conditionality trade-offs.',
          createdAt: '2026-12-06T19:10:00.000Z',
        },
      ],
    },
  },
  customSummaries: [],
};

function loadInitialState(): JournalStorageState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<JournalStorageState>;
    const entries = { ...(parsed.entries ?? INITIAL_STATE.entries) };

    // If week-08 still holds the old initial seed comment, clear it so the new 12 Dec 2026 brief starts fresh
    const w8 = entries['week-08'];
    if (w8?.comments?.some((c) => c.id === 'c-seed-1')) {
      delete entries['week-08'];
      if (!entries['week-06']) {
        entries['week-06'] = INITIAL_STATE.entries['week-06'];
      }
    }

    return {
      activeRole: parsed.activeRole ?? INITIAL_STATE.activeRole,
      profiles: {
        ...INITIAL_STATE.profiles,
        ...(parsed.profiles ?? {}),
      },
      entries,
      customSummaries: Array.isArray(parsed.customSummaries) ? parsed.customSummaries : [],
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function isReflectionStarted(reflection: StudentReflection): boolean {
  return Boolean(
    reflection.observations.trim() ||
      reflection.learningPoints.trim() ||
      reflection.evaluation.trim()
  );
}

export function isReflectionComplete(reflection: StudentReflection): boolean {
  return Boolean(
    reflection.observations.trim() &&
      reflection.learningPoints.trim() &&
      reflection.evaluation.trim()
  );
}

export function getCompletedFieldCount(reflection: StudentReflection): number {
  let count = 0;
  if (reflection.observations.trim()) count += 1;
  if (reflection.learningPoints.trim()) count += 1;
  if (reflection.evaluation.trim()) count += 1;
  return count;
}

export function useJournalStore() {
  const [state, setState] = useState<JournalStorageState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const summaries: WeeklySummary[] = useMemo(() => {
    const bundled = getBundledWeeklySummaries();
    const mergedMap = new Map<string, WeeklySummary>();
    for (const item of bundled) {
      mergedMap.set(item.id, item);
    }
    for (const item of state.customSummaries) {
      mergedMap.set(item.id, { ...item, isCustom: true });
    }
    return Array.from(mergedMap.values()).sort((a, b) => b.weekNumber - a.weekNumber);
  }, [state.customSummaries]);

  const getWeekEntry = useCallback(
    (weekId: string): WeekEntryData => {
      return (
        state.entries[weekId] ?? {
          reflection: { ...EMPTY_REFLECTION },
          comments: [],
        }
      );
    },
    [state.entries]
  );

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const updateProfiles = useCallback((profiles: UserProfiles) => {
    setState((prev) => ({ ...prev, profiles }));
  }, []);

  const saveReflection = useCallback((weekId: string, reflection: StudentReflection) => {
    setState((prev) => {
      const existing = prev.entries[weekId] ?? {
        reflection: { ...EMPTY_REFLECTION },
        comments: [],
      };
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [weekId]: {
            ...existing,
            reflection: {
              ...reflection,
              updatedAt: new Date().toISOString(),
            },
          },
        },
      };
    });
  }, []);

  const addParentComment = useCallback(
    (weekId: string, authorRole: 'parent1' | 'parent2', text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newComment: ParentComment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        authorRole,
        text: trimmed,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const existing = prev.entries[weekId] ?? {
          reflection: { ...EMPTY_REFLECTION },
          comments: [],
        };
        return {
          ...prev,
          entries: {
            ...prev.entries,
            [weekId]: {
              ...existing,
              comments: [...existing.comments, newComment],
            },
          },
        };
      });
    },
    []
  );

  const editParentComment = useCallback((weekId: string, commentId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => {
      const existing = prev.entries[weekId];
      if (!existing) return prev;
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [weekId]: {
            ...existing,
            comments: existing.comments.map((c) =>
              c.id === commentId ? { ...c, text: trimmed, updatedAt: new Date().toISOString() } : c
            ),
          },
        },
      };
    });
  }, []);

  const deleteParentComment = useCallback((weekId: string, commentId: string) => {
    setState((prev) => {
      const existing = prev.entries[weekId];
      if (!existing) return prev;
      return {
        ...prev,
        entries: {
          ...prev.entries,
          [weekId]: {
            ...existing,
            comments: existing.comments.filter((c) => c.id !== commentId),
          },
        },
      };
    });
  }, []);

  const addCustomSummary = useCallback((summary: WeeklySummary) => {
    setState((prev) => ({
      ...prev,
      customSummaries: [
        ...prev.customSummaries.filter((s) => s.id !== summary.id),
        { ...summary, isCustom: true },
      ],
    }));
  }, []);

  const deleteCustomSummary = useCallback((summaryId: string) => {
    setState((prev) => ({
      ...prev,
      customSummaries: prev.customSummaries.filter((s) => s.id !== summaryId),
    }));
  }, []);

  const importJournalData = useCallback((jsonText: string): { ok: boolean; error?: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<JournalStorageState>;
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON structure.' };
      }
      setState((prev) => ({
        activeRole: parsed.activeRole ?? prev.activeRole,
        profiles: {
          ...prev.profiles,
          ...(parsed.profiles ?? {}),
        },
        entries: parsed.entries ?? prev.entries,
        customSummaries: Array.isArray(parsed.customSummaries)
          ? parsed.customSummaries
          : prev.customSummaries,
      }));
      return { ok: true };
    } catch {
      return { ok: false, error: 'Could not parse JSON file.' };
    }
  }, []);

  const clearAllEntries = useCallback(() => {
    setState((prev) => ({
      ...prev,
      entries: {},
      customSummaries: [],
    }));
  }, []);

  const restoreSampleEntries = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  const getRoleDisplayName = useCallback(
    (role: UserRole): string => {
      if (role === 'student') return state.profiles.studentName || 'Student';
      if (role === 'parent1') return state.profiles.parent1Name || 'Parent 1';
      return state.profiles.parent2Name || 'Parent 2';
    },
    [state.profiles]
  );

  return {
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
    getRoleDisplayName,
  };
}
