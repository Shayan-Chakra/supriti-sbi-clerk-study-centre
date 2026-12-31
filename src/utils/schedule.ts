import {
  ALL_SYLLABUS_CHAPTERS,
  BANKING_CHAPTERS,
  BANKING_WEEKLY_TOPICS,
  CHAPTERS_BY_SUBJECT,
  ENGLISH_CHAPTERS,
  QUANT_CHAPTERS,
  QUANT_DAY_FOCUS,
  REASONING_CHAPTERS,
  REASONING_DAY_FOCUS,
} from '../data/syllabus';
import {
  ChapterProgress,
  ChapterStatus,
  MockTestRecord,
  StudyData,
  SubjectId,
  SyllabusChapter,
} from '../types/study';
import {
  addDays,
  daysBetween,
  getDayOfWeek,
  getMondayOfWeek,
  getWeekDays,
  PLAN_START_DATE,
} from './dates';

export interface ScheduledChapterAssignment {
  chapter: SyllabusChapter | null;
  dayNumber: number; // 1-based day within chapter (e.g. 1 of 2, or 2 of 3)
  totalDays: number;
  focusText: string;
  startDate: string | null;
  endDate: string | null;
  isBeforePlan: boolean;
  isCycleComplete: boolean;
}

export interface DailyStudyPlan {
  dateKey: string;
  dayOffset: number; // 0 on Monday 4 Jan 2027
  weekNumber: number; // 1 on 4–10 Jan 2027
  quant: ScheduledChapterAssignment;
  reasoning: ScheduledChapterAssignment;
  english: ScheduledChapterAssignment;
  banking: {
    chapter: SyllabusChapter;
    weekdayName: string;
    topicTitle: string;
    includesCurrentAffairs: boolean;
  };
}

export interface ChapterDateWindow {
  chapter: SyllabusChapter;
  startDate: string;
  endDate: string;
}

export function getChapterScheduleWindow(chapter: SyllabusChapter): ChapterDateWindow | null {
  if (chapter.subject === 'banking') return null;
  const zeroIdx = chapter.order - 1;
  const startOffset = zeroIdx * chapter.durationDays;
  const endOffset = startOffset + chapter.durationDays - 1;
  return {
    chapter,
    startDate: addDays(PLAN_START_DATE, startOffset),
    endDate: addDays(PLAN_START_DATE, endOffset),
  };
}

export function getWeekNumberForMonday(mondayKey: string): number {
  const diff = daysBetween(PLAN_START_DATE, mondayKey);
  if (diff >= 0) {
    return Math.floor(diff / 7) + 1;
  }
  return Math.floor(diff / 7);
}

export function getDailyStudyPlan(dateKey: string): DailyStudyPlan {
  const dayOffset = daysBetween(PLAN_START_DATE, dateKey);
  const mondayKey = getMondayOfWeek(dateKey);
  const weekNumber = getWeekNumberForMonday(mondayKey);
  const dow = getDayOfWeek(dateKey);

  // Banking Awareness repeats every week Mon–Sun regardless of date
  const bankingTopic =
    BANKING_WEEKLY_TOPICS.find((t) => t.weekdayIndex === dow) ?? BANKING_WEEKLY_TOPICS[0];
  const bankingChapter =
    BANKING_CHAPTERS.find((c) => c.id === bankingTopic.id) ?? BANKING_CHAPTERS[0];

  if (dayOffset < 0) {
    return {
      dateKey,
      dayOffset,
      weekNumber,
      quant: {
        chapter: null,
        dayNumber: 0,
        totalDays: 2,
        focusText: 'Starts Monday, 4 January 2027 (Ratio & Proportion – Day 1).',
        startDate: null,
        endDate: null,
        isBeforePlan: true,
        isCycleComplete: false,
      },
      reasoning: {
        chapter: null,
        dayNumber: 0,
        totalDays: 3,
        focusText: 'Starts Monday, 4 January 2027 (Syllogism – 1 – Day 1).',
        startDate: null,
        endDate: null,
        isBeforePlan: true,
        isCycleComplete: false,
      },
      english: {
        chapter: null,
        dayNumber: 0,
        totalDays: 1,
        focusText: 'Starts Monday, 4 January 2027 (Grammar Foundation – 1).',
        startDate: null,
        endDate: null,
        isBeforePlan: true,
        isCycleComplete: false,
      },
      banking: {
        chapter: bankingChapter,
        weekdayName: bankingTopic.weekdayName,
        topicTitle: bankingTopic.title,
        includesCurrentAffairs: true,
      },
    };
  }

  // Quantitative Aptitude: 2 consecutive calendar days per chapter (18 chapters = 36 days)
  const quantIdx = Math.floor(dayOffset / 2);
  let quant: ScheduledChapterAssignment;
  if (quantIdx < QUANT_CHAPTERS.length) {
    const ch = QUANT_CHAPTERS[quantIdx];
    const dayInChapter = ((dayOffset % 2) + 1) as 1 | 2;
    quant = {
      chapter: ch,
      dayNumber: dayInChapter,
      totalDays: 2,
      focusText: QUANT_DAY_FOCUS[dayInChapter],
      startDate: addDays(PLAN_START_DATE, quantIdx * 2),
      endDate: addDays(PLAN_START_DATE, quantIdx * 2 + 1),
      isBeforePlan: false,
      isCycleComplete: false,
    };
  } else {
    quant = {
      chapter: null,
      dayNumber: 0,
      totalDays: 2,
      focusText: '36-day Quant syllabus cycle completed. Use this slot for revision, speed drills, and backlog.',
      startDate: null,
      endDate: null,
      isBeforePlan: false,
      isCycleComplete: true,
    };
  }

  // Reasoning: 3 consecutive calendar days per unit (28 units = 84 days)
  const reasoningIdx = Math.floor(dayOffset / 3);
  let reasoning: ScheduledChapterAssignment;
  if (reasoningIdx < REASONING_CHAPTERS.length) {
    const ch = REASONING_CHAPTERS[reasoningIdx];
    const dayInUnit = ((dayOffset % 3) + 1) as 1 | 2 | 3;
    reasoning = {
      chapter: ch,
      dayNumber: dayInUnit,
      totalDays: 3,
      focusText: REASONING_DAY_FOCUS[dayInUnit],
      startDate: addDays(PLAN_START_DATE, reasoningIdx * 3),
      endDate: addDays(PLAN_START_DATE, reasoningIdx * 3 + 2),
      isBeforePlan: false,
      isCycleComplete: false,
    };
  } else {
    reasoning = {
      chapter: null,
      dayNumber: 0,
      totalDays: 3,
      focusText: '84-day Reasoning syllabus cycle completed. Use this slot for timed puzzle & seating sets.',
      startDate: null,
      endDate: null,
      isBeforePlan: false,
      isCycleComplete: true,
    };
  }

  // English: 38 sequential trackable units (1 day per unit)
  const englishIdx = dayOffset;
  let english: ScheduledChapterAssignment;
  if (englishIdx < ENGLISH_CHAPTERS.length) {
    const ch = ENGLISH_CHAPTERS[englishIdx];
    const assignedDate = addDays(PLAN_START_DATE, englishIdx);
    english = {
      chapter: ch,
      dayNumber: 1,
      totalDays: 1,
      focusText: 'Concept review and targeted practice exercises.',
      startDate: assignedDate,
      endDate: assignedDate,
      isBeforePlan: false,
      isCycleComplete: false,
    };
  } else {
    english = {
      chapter: null,
      dayNumber: 0,
      totalDays: 1,
      focusText: '38-unit English sequence completed. Use this slot for RC, Cloze Test, and revision.',
      startDate: null,
      endDate: null,
      isBeforePlan: false,
      isCycleComplete: true,
    };
  }

  return {
    dateKey,
    dayOffset,
    weekNumber,
    quant,
    reasoning,
    english,
    banking: {
      chapter: bankingChapter,
      weekdayName: bankingTopic.weekdayName,
      topicTitle: bankingTopic.title,
      includesCurrentAffairs: true,
    },
  };
}

export function getWeeklyPlans(mondayKey: string): DailyStudyPlan[] {
  return getWeekDays(mondayKey).map((dk) => getDailyStudyPlan(dk));
}

export function getChapterStatus(
  progressMap: Record<string, ChapterProgress>,
  chapterId: string
): ChapterStatus {
  return progressMap[chapterId]?.status ?? 'not_started';
}

export interface SubjectStats {
  subject: SubjectId;
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  pending: number;
  percentage: number;
}

export function getSubjectStats(
  progressMap: Record<string, ChapterProgress>,
  subject: SubjectId
): SubjectStats {
  const chapters = CHAPTERS_BY_SUBJECT[subject];
  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const ch of chapters) {
    const st = getChapterStatus(progressMap, ch.id);
    if (st === 'completed') completed += 1;
    else if (st === 'in_progress') inProgress += 1;
    else notStarted += 1;
  }

  const total = chapters.length;
  const pending = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    subject,
    total,
    completed,
    inProgress,
    notStarted,
    pending,
    percentage,
  };
}

export function getOverallSyllabusStats(progressMap: Record<string, ChapterProgress>): {
  total: number;
  completed: number;
  pending: number;
  percentage: number;
} {
  let completed = 0;
  for (const ch of ALL_SYLLABUS_CHAPTERS) {
    if (getChapterStatus(progressMap, ch.id) === 'completed') {
      completed += 1;
    }
  }
  const total = ALL_SYLLABUS_CHAPTERS.length;
  return {
    total,
    completed,
    pending: total - completed,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}

/**
 * Returns chapters whose scheduled end date is strictly before referenceDateKey
 * and that have NOT been manually marked as completed.
 * Chapters are never silently marked completed.
 */
export function getUnfinishedScheduledChapters(
  progressMap: Record<string, ChapterProgress>,
  referenceDateKey: string
): ChapterDateWindow[] {
  const unfinished: ChapterDateWindow[] = [];
  const sequentialChapters = [
    ...QUANT_CHAPTERS,
    ...REASONING_CHAPTERS,
    ...ENGLISH_CHAPTERS,
  ];

  for (const ch of sequentialChapters) {
    const win = getChapterScheduleWindow(ch);
    if (!win) continue;
    if (win.endDate < referenceDateKey) {
      const status = getChapterStatus(progressMap, ch.id);
      if (status !== 'completed') {
        unfinished.push(win);
      }
    }
  }

  return unfinished.sort((a, b) => a.endDate.localeCompare(b.endDate));
}

/**
 * Returns the next upcoming scheduled chapters after `afterDateKey` for a subject.
 */
export function getUpcomingChaptersForSubject(
  subject: 'quant' | 'reasoning' | 'english',
  afterDateKey: string,
  limit = 4
): ChapterDateWindow[] {
  const chapters = CHAPTERS_BY_SUBJECT[subject];
  const out: ChapterDateWindow[] = [];

  for (const ch of chapters) {
    const win = getChapterScheduleWindow(ch);
    if (!win) continue;
    if (win.startDate > afterDateKey) {
      out.push(win);
      if (out.length >= limit) break;
    }
  }

  return out;
}

export interface MockAnalytics {
  totalCompleted: number;
  weeklyCompleted: number;
  averageScore: number | null;
  bestScore: number | null;
  latestScore: number | null;
  scoreHistory: MockTestRecord[];
  commonWeakTopics: Array<{ topic: string; count: number }>;
}

export function getMockAnalytics(
  mocks: MockTestRecord[],
  referenceDateKey: string
): MockAnalytics {
  const sortedAsc = [...mocks].sort((a, b) => a.date.localeCompare(b.date));
  const completedMocks = sortedAsc.filter((m) => m.status === 'completed');

  const mondayKey = getMondayOfWeek(referenceDateKey);
  const sundayKey = addDays(mondayKey, 6);
  const weeklyCompleted = completedMocks.filter(
    (m) => m.date >= mondayKey && m.date <= sundayKey
  ).length;

  const scored = completedMocks.filter(
    (m): m is MockTestRecord & { totalScore: number } =>
      typeof m.totalScore === 'number' && Number.isFinite(m.totalScore)
  );

  const averageScore =
    scored.length > 0
      ? Number((scored.reduce((sum, m) => sum + m.totalScore, 0) / scored.length).toFixed(2))
      : null;

  const bestScore =
    scored.length > 0 ? Math.max(...scored.map((m) => m.totalScore)) : null;

  const latestScore = scored.length > 0 ? scored[scored.length - 1].totalScore : null;

  const topicMap = new Map<string, { label: string; count: number }>();
  for (const m of mocks) {
    for (const rawTopic of m.weakTopics) {
      const cleaned = rawTopic.trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      const existing = topicMap.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        topicMap.set(key, { label: cleaned, count: 1 });
      }
    }
  }

  const commonWeakTopics = Array.from(topicMap.values())
    .map((x) => ({ topic: x.label, count: x.count }))
    .sort((a, b) => b.count - a.count || a.topic.localeCompare(b.topic));

  return {
    totalCompleted: completedMocks.length,
    weeklyCompleted,
    averageScore,
    bestScore,
    latestScore,
    scoreHistory: sortedAsc,
    commonWeakTopics,
  };
}

export function getPendingBacklogCount(data: StudyData, referenceDateKey: string): number {
  const manualPending = data.backlog.filter((item) => !item.completed).length;
  const linkedIds = new Set(
    data.backlog.filter((item) => !item.completed && item.linkedChapterId).map((item) => item.linkedChapterId)
  );
  const autoUnfinished = getUnfinishedScheduledChapters(
    data.chapterProgress,
    referenceDateKey
  ).filter((win) => !linkedIds.has(win.chapter.id)).length;

  return manualPending + autoUnfinished;
}
