import {
  BacklogItem,
  ChapterProgress,
  ChapterStatus,
  DayChecklist,
  MockStatus,
  MockTestRecord,
  StudyData,
  SubjectId,
} from '../types/study';
import { isValidDateKey } from './dates';

export const STORAGE_KEY = 'sbi-clerk-study-command-centre-v1';
export const SCHEMA_VERSION = 1;

const VALID_STATUSES: ChapterStatus[] = ['not_started', 'in_progress', 'completed'];
const VALID_MOCK_STATUSES: MockStatus[] = ['completed', 'missed', 'pending'];
const VALID_BACKLOG_SUBJECTS: Array<SubjectId | 'general'> = [
  'quant',
  'reasoning',
  'english',
  'banking',
  'general',
];

export function createInitialStudyData(): StudyData {
  return {
    version: SCHEMA_VERSION,
    theme: 'light',
    chapterProgress: {},
    mocks: [],
    backlog: [],
    days: {},
  };
}

function asStr(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback;
}

function asBool(v: unknown, fallback = false): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function asNullableNum(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v && typeof v === 'object' && !Array.isArray(v));
}

export function normalizeStudyData(raw: unknown): StudyData | null {
  if (!isPlainObject(raw)) return null;

  // Reject arbitrary unrelated JSON objects
  const hasKnownKey =
    'chapterProgress' in raw ||
    'mocks' in raw ||
    'backlog' in raw ||
    'days' in raw;
  if (!hasKnownKey) return null;

  if (raw.version !== undefined && typeof raw.version !== 'number') {
    return null;
  }

  // Validate major collection types if present
  if (raw.chapterProgress !== undefined && !isPlainObject(raw.chapterProgress)) return null;
  if (raw.mocks !== undefined && !Array.isArray(raw.mocks)) return null;
  if (raw.backlog !== undefined && !Array.isArray(raw.backlog)) return null;
  if (raw.days !== undefined && !isPlainObject(raw.days)) return null;

  const theme = raw.theme === 'dark' ? 'dark' : 'light';

  const chapterProgress: Record<string, ChapterProgress> = {};
  if (isPlainObject(raw.chapterProgress)) {
    for (const [chapterId, entry] of Object.entries(raw.chapterProgress)) {
      if (!chapterId || !isPlainObject(entry)) continue;
      const status = VALID_STATUSES.includes(entry.status as ChapterStatus)
        ? (entry.status as ChapterStatus)
        : 'not_started';
      chapterProgress[chapterId] = {
        status,
        notes: asStr(entry.notes, ''),
        updatedAt: typeof entry.updatedAt === 'string' ? entry.updatedAt : undefined,
      };
    }
  }

  const seenMockIds = new Set<string>();
  const mocks: MockTestRecord[] = [];
  if (Array.isArray(raw.mocks)) {
    raw.mocks.forEach((item, idx) => {
      if (!isPlainObject(item)) return;
      const date = asStr(item.date, '');
      if (!isValidDateKey(date)) return;
      const id = asStr(item.id, `mock-imp-${idx}`).trim() || `mock-imp-${idx}`;
      if (seenMockIds.has(id)) return;
      seenMockIds.add(id);

      const status = VALID_MOCK_STATUSES.includes(item.status as MockStatus)
        ? (item.status as MockStatus)
        : 'completed';

      const weakTopics = Array.isArray(item.weakTopics)
        ? item.weakTopics
            .filter((t): t is string => typeof t === 'string')
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      mocks.push({
        id,
        date,
        status,
        totalScore: asNullableNum(item.totalScore),
        correct: asNullableNum(item.correct),
        incorrect: asNullableNum(item.incorrect),
        unattempted: asNullableNum(item.unattempted),
        weakTopics,
        mistakes: asStr(item.mistakes, ''),
        analysisNotes: asStr(item.analysisNotes, ''),
        updatedAt: asStr(item.updatedAt, date),
      });
    });
  }

  const seenBacklogIds = new Set<string>();
  const backlog: BacklogItem[] = [];
  if (Array.isArray(raw.backlog)) {
    raw.backlog.forEach((item, idx) => {
      if (!isPlainObject(item)) return;
      const title = asStr(item.title, '').trim();
      if (!title) return;
      const id = asStr(item.id, `bl-imp-${idx}`).trim() || `bl-imp-${idx}`;
      if (seenBacklogIds.has(id)) return;
      seenBacklogIds.add(id);

      const subject = VALID_BACKLOG_SUBJECTS.includes(item.subject as SubjectId | 'general')
        ? (item.subject as SubjectId | 'general')
        : 'general';

      backlog.push({
        id,
        title,
        subject,
        notes: asStr(item.notes, ''),
        completed: asBool(item.completed, false),
        createdAt: isValidDateKey(asStr(item.createdAt, ''))
          ? asStr(item.createdAt)
          : '2027-01-04',
        completedAt: isValidDateKey(asStr(item.completedAt, ''))
          ? asStr(item.completedAt)
          : undefined,
        linkedChapterId:
          typeof item.linkedChapterId === 'string' && item.linkedChapterId.trim()
            ? item.linkedChapterId.trim()
            : undefined,
      });
    });
  }

  const days: Record<string, DayChecklist> = {};
  if (isPlainObject(raw.days)) {
    for (const [dateKey, entry] of Object.entries(raw.days)) {
      if (!isValidDateKey(dateKey) || !isPlainObject(entry)) continue;
      const completedSlotIds: Record<string, boolean> = {};
      if (isPlainObject(entry.completedSlotIds)) {
        for (const [slotId, done] of Object.entries(entry.completedSlotIds)) {
          if (slotId && done === true) {
            completedSlotIds[slotId] = true;
          }
        }
      }
      days[dateKey] = {
        completedSlotIds,
        notes: asStr(entry.notes, ''),
      };
    }
  }

  return {
    version: SCHEMA_VERSION,
    theme,
    chapterProgress,
    mocks,
    backlog,
    days,
  };
}

export function loadStudyData(storage?: Pick<Storage, 'getItem'>): StudyData {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return createInitialStudyData();
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return createInitialStudyData();
    const parsed = JSON.parse(raw);
    const normalized = normalizeStudyData(parsed);
    return normalized ?? createInitialStudyData();
  } catch {
    return createInitialStudyData();
  }
}

export function saveStudyData(
  data: StudyData,
  storage?: Pick<Storage, 'setItem'>
): boolean {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
    if (!store) return false;
    store.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function buildBackupJson(data: StudyData): string {
  const payload = {
    app: 'My SBI Clerk Study Command Centre',
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(payload, null, 2);
}

export interface BackupImportSummary {
  chaptersTracked: number;
  mocksCount: number;
  backlogCount: number;
  daysLogged: number;
}

export type BackupImportResult =
  | { ok: true; data: StudyData; summary: BackupImportSummary }
  | { ok: false; error: string };

export function parseAndValidateBackup(jsonText: string): BackupImportResult {
  if (!jsonText || !jsonText.trim()) {
    return { ok: false, error: 'The selected file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please select a valid backup file.' };
  }

  const candidate =
    isPlainObject(parsed) && 'data' in parsed && isPlainObject(parsed.data)
      ? parsed.data
      : parsed;

  const normalized = normalizeStudyData(candidate);
  if (!normalized) {
    return {
      ok: false,
      error:
        'This file does not match the My SBI Clerk Study Command Centre backup format.',
    };
  }

  const chaptersTracked = Object.values(normalized.chapterProgress).filter(
    (c) => c.status !== 'not_started' || c.notes.trim().length > 0
  ).length;

  return {
    ok: true,
    data: normalized,
    summary: {
      chaptersTracked,
      mocksCount: normalized.mocks.length,
      backlogCount: normalized.backlog.length,
      daysLogged: Object.keys(normalized.days).length,
    },
  };
}
