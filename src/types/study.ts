export type RouteId = 'today' | 'weekly' | 'syllabus' | 'mocks' | 'backlog';

export type SubjectId = 'quant' | 'reasoning' | 'english' | 'banking';

export type ChapterStatus = 'not_started' | 'in_progress' | 'completed';

export type MockStatus = 'completed' | 'missed' | 'pending';

export type SlotCategory = 'routine' | 'teaching' | 'study' | 'mock' | 'practice' | 'backlog' | 'rest';

export interface TimetableSlot {
  id: string;
  timeLabel: string;
  activity: string;
  startMinutes: number; // minutes from 00:00 (e.g., 420 = 7:00 AM, 1440 = 12:00 AM sleep)
  endMinutes: number;   // exclusive end in minutes (1440 for midnight)
  category: SlotCategory;
  subject?: SubjectId;
  isPointInTime?: boolean; // true for 12:00 AM Sleep
}

export interface SyllabusChapter {
  id: string;
  subject: SubjectId;
  order: number;
  title: string;
  durationDays: number; // 2 for Quant, 3 for Reasoning, 1 for English, 1 (weekly) for Banking
  weekdayIndex?: number; // 1=Mon ... 6=Sat, 0=Sun for Banking Awareness
}

export interface ChapterProgress {
  status: ChapterStatus;
  notes: string;
  updatedAt?: string;
}

export interface MockTestRecord {
  id: string;
  date: string; // YYYY-MM-DD (Asia/Kolkata)
  status: MockStatus;
  totalScore: number | null;
  correct: number | null;
  incorrect: number | null;
  unattempted: number | null;
  weakTopics: string[];
  mistakes: string;
  analysisNotes: string;
  updatedAt: string;
}

export interface BacklogItem {
  id: string;
  title: string;
  subject: SubjectId | 'general';
  notes: string;
  completed: boolean;
  createdAt: string; // YYYY-MM-DD
  completedAt?: string; // YYYY-MM-DD
  linkedChapterId?: string;
}

export interface DayChecklist {
  completedSlotIds: Record<string, boolean>;
  notes: string;
}

export interface StudyData {
  version: number;
  theme: 'light' | 'dark';
  chapterProgress: Record<string, ChapterProgress>;
  mocks: MockTestRecord[];
  backlog: BacklogItem[];
  days: Record<string, DayChecklist>;
}
