
export enum AppState {
  AUTH = 'AUTH',
  PROFILE = 'PROFILE',
  MODE_SELECT = 'MODE_SELECT',
  TYPE_SELECT = 'TYPE_SELECT',
  UPLOAD = 'UPLOAD',
  FORMAT_SELECT = 'FORMAT_SELECT',
  PROCESSING = 'PROCESSING',
  DASHBOARD = 'DASHBOARD',
  QUIZ = 'QUIZ',
}

export enum StudyMode {
  MATERIAL_ANALYSIS = 'MATERIAL_ANALYSIS',
  VOCABULARY_PRACTICE = 'VOCABULARY_PRACTICE',
}

export enum MaterialType {
  BOOK = 'BOOK',
  ARTICLE = 'ARTICLE',
  LECTURE = 'LECTURE',
  TICKETS = 'TICKETS'
}

export enum LinguisticFocus {
  VOCABULARY = 'VOCABULARY',
  SPEAKING = 'SPEAKING'
}

export interface User {
  id: string;
  name: string;
  email: string;
  joinedDate: string;
  xp: number;
  avatar: string;
}

export interface LevelInfo {
  rank: string;
  minXp: number;
  nextLevelXp: number | null; // null if max level
  level: number;
}

export const LEVEL_SYSTEM: LevelInfo[] = [
  { level: 1, rank: "Абитуриент", minXp: 0, nextLevelXp: 100 },
  { level: 2, rank: "Первокурсник", minXp: 100, nextLevelXp: 300 },
  { level: 3, rank: "Студент", minXp: 300, nextLevelXp: 600 },
  { level: 4, rank: "Бакалавр", minXp: 600, nextLevelXp: 1000 },
  { level: 5, rank: "Магистр", minXp: 1000, nextLevelXp: 2000 },
  { level: 6, rank: "Аспирант", minXp: 2000, nextLevelXp: 5000 },
  { level: 7, rank: "Профессор", minXp: 5000, nextLevelXp: null },
];

export const AVAILABLE_AVATARS = [
  "🎓", "🦊", "🤖", "🦁", "🦉", "🐯", "🦄", "👽", "🧑‍💻", "👩‍🔬", "🚀", "🧠"
];

export interface HistoryItem {
  id: string;
  fileName: string;
  date: string;
  summaryTitle: string;
  quizScore?: number;
  totalQuestions?: number;
  xpGained?: number;
  mode?: StudyMode;
}

export interface UploadedFile {
  name: string;
  content: string;
  size: number;
  type: string;
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface SummaryData {
  title: string;
  overview: string;
  keyPoints: string[];
  glossary: KeyTerm[];
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  SHORT_ANSWER = 'SHORT_ANSWER',
  MATCHING = 'MATCHING',
  SPEAKING = 'SPEAKING',
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface QuizQuestion {
  id: number;
  type: QuestionType;
  question: string;
  explanation: string;
  // For Multiple Choice
  options?: string[];
  correctAnswerIndex?: number;
  // For Short Answer & Speaking
  correctAnswerText?: string;
  // For Matching
  matchingPairs?: MatchingPair[];
}

export interface QuizData {
  questions: QuizQuestion[];
}

export interface AnalysisResult {
  id: string; // Unique ID for history
  timestamp: string;
  fileName: string;
  summary: SummaryData;
  quiz: QuizData;
}

export enum PrepFormat {
  QUICK_REVIEW = 'QUICK_REVIEW',
  DEEP_DIVE = 'DEEP_DIVE',
  EXAM_PREP = 'EXAM_PREP'
}
