import { WeeklySummary } from '../types/journal';

const summaryModules = import.meta.glob<{ default: WeeklySummary }>('./summaries/*.json', {
  eager: true,
});

export function getBundledWeeklySummaries(): WeeklySummary[] {
  const summaries = Object.values(summaryModules).map((mod) => mod.default);
  return summaries.sort((a, b) => b.weekNumber - a.weekNumber);
}

export const EDEXCEL_THEMES_META: Record<
  WeeklySummary['edexcelTheme'],
  { code: string; name: string; focus: string }
> = {
  'Theme 1': {
    code: 'Theme 1',
    name: 'Introduction to Markets & Market Failure',
    focus: 'Price mechanism, elasticities, externalities, public goods, and government failure.',
  },
  'Theme 2': {
    code: 'Theme 2',
    name: 'The UK Economy – Performance & Policies',
    focus: 'Macroeconomic objectives, AD/AS analysis, fiscal & monetary policy, and supply-side reform.',
  },
  'Theme 3': {
    code: 'Theme 3',
    name: 'Business Behaviour & the Labour Market',
    focus: 'Market structures, natural monopoly regulation, pricing strategies, and labour market dynamics.',
  },
  'Theme 4': {
    code: 'Theme 4',
    name: 'A Global Perspective',
    focus: 'International trade, protectionism, exchange rates, sovereign debt, and development economics.',
  },
};
