export type EdexcelTheme = 'Theme 1' | 'Theme 2' | 'Theme 3' | 'Theme 4';

export interface BriefStoryKaaChain {
  cause: string;
  mechanism: string;
  transmission: string;
  outcome: string;
  diagram: string;
}

export interface BriefStoryExamDrill {
  question: string;
  marksAndPaper: string;
  skeletonPlan: string[];
}

export interface BriefStory {
  storyNumber: number;
  title: string;
  contextData: string;
  paperTag: string;
  specLink: string;
  kaaChain: BriefStoryKaaChain;
  level4Evaluation: string[];
  examDrill: BriefStoryExamDrill;
}

export interface WeeklySummary {
  id: string;
  weekNumber: number;
  dateRange: string;
  publishedDate: string;
  edexcelTheme: EdexcelTheme;
  title: string;
  summary: string;
  economicsTopics: string[];
  politicsIntersection: string;
  evaluationPrompts: string[];
  readingTimeMinutes: number;
  sourcePdfUrl?: string;
  sourcePdfLabel?: string;
  stories?: BriefStory[];
  isCustom?: boolean;
}

export type UserRole = 'student' | 'parent1' | 'parent2';

export type ConfidenceLevel = 'developing' | 'secure' | 'exam-ready';

export interface StudentReflection {
  observations: string;
  learningPoints: string;
  evaluation: string;
  confidenceLevel: ConfidenceLevel;
  ucasLinked: boolean;
  updatedAt: string | null;
}

export interface ParentComment {
  id: string;
  authorRole: 'parent1' | 'parent2';
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export interface WeekEntryData {
  reflection: StudentReflection;
  comments: ParentComment[];
}

export interface UserProfiles {
  studentName: string;
  parent1Name: string;
  parent2Name: string;
  targetCourses: string;
  matriculationTarget: string;
}

export interface JournalStorageState {
  activeRole: UserRole;
  profiles: UserProfiles;
  entries: Record<string, WeekEntryData>;
  customSummaries: WeeklySummary[];
}
