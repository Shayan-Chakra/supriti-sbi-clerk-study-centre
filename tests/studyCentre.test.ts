import { describe, expect, it } from 'vitest';
import {
  BANKING_WEEKLY_TOPICS,
  ENGLISH_CHAPTERS,
  QUANT_CHAPTERS,
  REASONING_CHAPTERS,
} from '../src/data/syllabus';
import {
  getActiveSlotId,
  getTimetableForDate,
  WEEKDAY_TIMETABLE,
  WEEKEND_TIMETABLE,
} from '../src/data/timetable';
import { addDays, PLAN_START_DATE } from '../src/utils/dates';
import {
  getChapterScheduleWindow,
  getDailyStudyPlan,
  getMockAnalytics,
  getPendingBacklogCount,
  getSubjectStats,
  getUnfinishedScheduledChapters,
  getWeeklyPlans,
} from '../src/utils/schedule';
import {
  buildBackupJson,
  createInitialStudyData,
  loadStudyData,
  parseAndValidateBackup,
  saveStudyData,
} from '../src/utils/storage';

describe('Exact Daily & Weekend Timetables (Asia/Kolkata)', () => {
  it('matches the exact Monday–Friday timetable slots and timings', () => {
    const expected: Array<[string, string]> = [
      ['7:00–7:30 AM', 'Wake up and get ready'],
      ['7:30–9:30 AM', 'Teaching'],
      ['9:30–11:00 AM', 'Breakfast, Bath and Food'],
      ['11:00 AM–12:00 PM', 'Quantitative Aptitude'],
      ['12:00–1:30 PM', 'Reasoning'],
      ['1:30–2:30 PM', 'Full Mock Test'],
      ['2:30–3:30 PM', 'Lunch'],
      ['3:30–4:45 PM', 'Rest'],
      ['4:45–6:30 PM', 'Free Time / Refresh'],
      ['6:30–7:30 PM', 'English'],
      ['7:30–8:30 PM', 'Banking Awareness'],
      ['8:30–9:15 PM', 'Quant Practice'],
      ['9:15–9:45 PM', 'Reasoning Practice'],
      ['9:45–10:00 PM', 'Mock Test Analysis'],
      ['10:00–10:30 PM', 'English Practice'],
      ['10:30–11:00 PM', 'Banking Awareness Practice / Notes'],
      ['11:00 PM–12:00 AM', 'Dinner and Personal Time'],
      ['12:00 AM', 'Sleep'],
    ];

    expect(WEEKDAY_TIMETABLE.map((s) => [s.timeLabel, s.activity])).toEqual(expected);
  });

  it('matches the exact Saturday & Sunday timetable with no Teaching and 7:45–9:30 AM Backlog Completion', () => {
    expect(WEEKEND_TIMETABLE.slice(0, 3).map((s) => [s.timeLabel, s.activity])).toEqual([
      ['7:30–7:45 AM', 'Wake up and get ready'],
      ['7:45–9:30 AM', 'Backlog Completion'],
      ['9:30–11:00 AM', 'Breakfast, Bath and Food'],
    ]);

    expect(WEEKEND_TIMETABLE.some((s) => s.activity === 'Teaching')).toBe(false);
    expect(WEEKEND_TIMETABLE.slice(3)).toEqual(WEEKDAY_TIMETABLE.slice(3));
    expect(WEEKEND_TIMETABLE.some((s) => s.timeLabel === '1:30–2:30 PM' && s.activity === 'Full Mock Test')).toBe(true);
  });

  it('selects weekday vs weekend timetable accurately and highlights active slot', () => {
    const mondaySlots = getTimetableForDate('2027-01-04'); // Monday
    const saturdaySlots = getTimetableForDate('2027-01-09'); // Saturday
    const sundaySlots = getTimetableForDate('2027-01-10'); // Sunday

    expect(mondaySlots[1].activity).toBe('Teaching');
    expect(saturdaySlots[1].activity).toBe('Backlog Completion');
    expect(sundaySlots[1].activity).toBe('Backlog Completion');

    // 1:45 PM = 825 min -> Full Mock Test
    expect(getActiveSlotId(mondaySlots, 13 * 60 + 45)).toBe('slot-1330-mock');
    // 8:00 AM = 480 min -> Backlog Completion on Saturday
    expect(getActiveSlotId(saturdaySlots, 8 * 60)).toBe('slot-0745-backlog');
    // 2:00 AM = 120 min -> Sleep
    expect(getActiveSlotId(mondaySlots, 120)).toBe('slot-0000-sleep');
  });
});

describe('Syllabus Order & Automatic Chapter Scheduling (Starting 4 Jan 2027)', () => {
  it('contains exact chapter counts and durations for all four subjects', () => {
    expect(QUANT_CHAPTERS).toHaveLength(18);
    expect(QUANT_CHAPTERS.reduce((s, c) => s + c.durationDays, 0)).toBe(36);

    expect(REASONING_CHAPTERS).toHaveLength(28);
    expect(REASONING_CHAPTERS.reduce((s, c) => s + c.durationDays, 0)).toBe(84);

    expect(ENGLISH_CHAPTERS).toHaveLength(38);
    expect(BANKING_WEEKLY_TOPICS).toHaveLength(7);

    expect(QUANT_CHAPTERS[0].title).toBe('Ratio & Proportion');
    expect(QUANT_CHAPTERS[17].title).toBe('Probability');
    expect(REASONING_CHAPTERS[0].title).toBe('Syllogism – 1');
    expect(REASONING_CHAPTERS[27].title).toBe('Scheduling-Based Puzzles');
    expect(ENGLISH_CHAPTERS[0].title).toBe('Grammar Foundation – 1');
    expect(ENGLISH_CHAPTERS[37].title).toBe('Para Jumbles: Basic Sets');
  });

  it('assigns Quant for 2 consecutive days and Reasoning for 3 consecutive days in Week 1 (4–10 Jan 2027)', () => {
    const week1 = getWeeklyPlans(PLAN_START_DATE);
    expect(week1).toHaveLength(7);
    expect(week1[0].dateKey).toBe('2027-01-04');
    expect(week1[6].dateKey).toBe('2027-01-10');
    expect(week1[0].weekNumber).toBe(1);

    // Quant: 2 days each
    expect(week1[0].quant.chapter?.title).toBe('Ratio & Proportion');
    expect(week1[0].quant.dayNumber).toBe(1);
    expect(week1[1].quant.chapter?.title).toBe('Ratio & Proportion');
    expect(week1[1].quant.dayNumber).toBe(2);
    expect(week1[2].quant.chapter?.title).toBe('CI & SI');
    expect(week1[2].quant.dayNumber).toBe(1);

    // Reasoning: 3 days each
    expect(week1[0].reasoning.chapter?.title).toBe('Syllogism – 1');
    expect(week1[0].reasoning.dayNumber).toBe(1);
    expect(week1[1].reasoning.chapter?.title).toBe('Syllogism – 1');
    expect(week1[1].reasoning.dayNumber).toBe(2);
    expect(week1[2].reasoning.chapter?.title).toBe('Syllogism – 1');
    expect(week1[2].reasoning.dayNumber).toBe(3);
    expect(week1[3].reasoning.chapter?.title).toBe('Syllogism – 2');
    expect(week1[3].reasoning.dayNumber).toBe(1);

    // Banking Awareness weekly topics Mon–Sun
    expect(week1[0].banking.topicTitle).toBe('Banking Basics, Types of Banks and Functions');
    expect(week1[6].banking.topicTitle).toBe('Weekly Revision and MCQ Practice');
    expect(week1[0].banking.includesCurrentAffairs).toBe(true);
  });

  it('completes Quant in 36 days and Reasoning in 84 days', () => {
    const quantLastDay = getDailyStudyPlan(addDays(PLAN_START_DATE, 35));
    const quantAfterLast = getDailyStudyPlan(addDays(PLAN_START_DATE, 36));
    expect(quantLastDay.quant.chapter?.title).toBe('Probability');
    expect(quantLastDay.quant.dayNumber).toBe(2);
    expect(quantAfterLast.quant.isCycleComplete).toBe(true);

    const reasoningLastDay = getDailyStudyPlan(addDays(PLAN_START_DATE, 83));
    const reasoningAfterLast = getDailyStudyPlan(addDays(PLAN_START_DATE, 84));
    expect(reasoningLastDay.reasoning.chapter?.title).toBe('Scheduling-Based Puzzles');
    expect(reasoningLastDay.reasoning.dayNumber).toBe(3);
    expect(reasoningAfterLast.reasoning.isCycleComplete).toBe(true);
  });

  it('never silently marks chapters completed and surfaces unfinished past-due chapters in backlog', () => {
    const data = createInitialStudyData();
    // On 2027-01-08 (Day 5), Quant #1 (4–5 Jan) and #2 (6–7 Jan) have passed, Reasoning #1 (4–6 Jan) has passed
    const unfinished = getUnfinishedScheduledChapters(data.chapterProgress, '2027-01-08');
    const ids = unfinished.map((u) => u.chapter.id);

    expect(ids).toContain('quant-01');
    expect(ids).toContain('quant-02');
    expect(ids).toContain('reasoning-01');
    expect(getSubjectStats(data.chapterProgress, 'quant').completed).toBe(0);

    // Manually completing quant-01 removes it from unfinished backlog
    data.chapterProgress['quant-01'] = { status: 'completed', notes: '' };
    const afterManualComplete = getUnfinishedScheduledChapters(data.chapterProgress, '2027-01-08');
    expect(afterManualComplete.map((u) => u.chapter.id)).not.toContain('quant-01');
    expect(getPendingBacklogCount(data, '2027-01-08')).toBe(afterManualComplete.length);

    // Verify exact schedule window for Reasoning #1
    const r1Window = getChapterScheduleWindow(REASONING_CHAPTERS[0]);
    expect(r1Window?.startDate).toBe('2027-01-04');
    expect(r1Window?.endDate).toBe('2027-01-06');
  });
});

describe('Mock Test Analytics & Zero Fabricated Data', () => {
  it('starts with empty mock records and computes real metrics accurately', () => {
    const initial = createInitialStudyData();
    expect(initial.mocks).toHaveLength(0);
    expect(initial.backlog).toHaveLength(0);

    const emptyStats = getMockAnalytics(initial.mocks, '2027-01-06');
    expect(emptyStats.totalCompleted).toBe(0);
    expect(emptyStats.averageScore).toBeNull();

    const populated = getMockAnalytics(
      [
        {
          id: 'm1',
          date: '2027-01-04',
          status: 'completed',
          totalScore: 62.5,
          correct: 65,
          incorrect: 10,
          unattempted: 25,
          weakTopics: ['Syllogism', 'CI & SI'],
          mistakes: 'Calculation error',
          analysisNotes: 'Revise formulas',
          updatedAt: '2027-01-04',
        },
        {
          id: 'm2',
          date: '2027-01-05',
          status: 'completed',
          totalScore: 68.5,
          correct: 71,
          incorrect: 10,
          unattempted: 19,
          weakTopics: ['syllogism', 'Para Jumbles'],
          mistakes: 'Rushed RC',
          analysisNotes: 'Better accuracy',
          updatedAt: '2027-01-05',
        },
      ],
      '2027-01-06'
    );

    expect(populated.totalCompleted).toBe(2);
    expect(populated.weeklyCompleted).toBe(2);
    expect(populated.averageScore).toBe(65.5);
    expect(populated.bestScore).toBe(68.5);
    expect(populated.commonWeakTopics[0]).toEqual({ topic: 'Syllogism', count: 2 });
  });
});

describe('LocalStorage Persistence & JSON Backup Validation', () => {
  it('persists and restores study data via storage interface', () => {
    const mem = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    };

    const data = createInitialStudyData();
    data.chapterProgress['quant-01'] = { status: 'in_progress', notes: 'Formulas done' };
    data.backlog.push({
      id: 'bl-1',
      title: 'Revise Ratio & Proportion',
      subject: 'quant',
      notes: 'Timed set',
      completed: false,
      createdAt: '2027-01-05',
    });
    data.days['2027-01-04'] = {
      completedSlotIds: { 'slot-1100-quant': true },
      notes: 'Good start',
    };

    expect(saveStudyData(data, fakeStorage)).toBe(true);
    const loaded = loadStudyData(fakeStorage);
    expect(loaded.chapterProgress['quant-01'].status).toBe('in_progress');
    expect(loaded.backlog).toHaveLength(1);
    expect(loaded.days['2027-01-04'].completedSlotIds['slot-1100-quant']).toBe(true);
  });

  it('exports valid JSON and rejects malformed or unrelated JSON safely', () => {
    const data = createInitialStudyData();
    data.chapterProgress['english-01'] = { status: 'completed', notes: 'Done' };

    const exported = buildBackupJson(data);
    const okRes = parseAndValidateBackup(exported);
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.data.chapterProgress['english-01'].status).toBe('completed');
      expect(okRes.summary.chaptersTracked).toBe(1);
    }

    expect(parseAndValidateBackup('').ok).toBe(false);
    expect(parseAndValidateBackup('{not valid json').ok).toBe(false);
    expect(parseAndValidateBackup('{"hello":"world"}').ok).toBe(false);
    expect(parseAndValidateBackup('{"mocks":"not-an-array"}').ok).toBe(false);
  });
});
