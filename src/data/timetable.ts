import { TimetableSlot } from '../types/study';
import { getDayOfWeek } from '../utils/dates';

const SHARED_FROM_11AM: TimetableSlot[] = [
  {
    id: 'slot-1100-quant',
    timeLabel: '11:00 AM–12:00 PM',
    activity: 'Quantitative Aptitude',
    startMinutes: 11 * 60,
    endMinutes: 12 * 60,
    category: 'study',
    subject: 'quant',
  },
  {
    id: 'slot-1200-reasoning',
    timeLabel: '12:00–1:30 PM',
    activity: 'Reasoning',
    startMinutes: 12 * 60,
    endMinutes: 13 * 60 + 30,
    category: 'study',
    subject: 'reasoning',
  },
  {
    id: 'slot-1330-mock',
    timeLabel: '1:30–2:30 PM',
    activity: 'Full Mock Test',
    startMinutes: 13 * 60 + 30,
    endMinutes: 14 * 60 + 30,
    category: 'mock',
  },
  {
    id: 'slot-1430-lunch',
    timeLabel: '2:30–3:30 PM',
    activity: 'Lunch',
    startMinutes: 14 * 60 + 30,
    endMinutes: 15 * 60 + 30,
    category: 'routine',
  },
  {
    id: 'slot-1530-rest',
    timeLabel: '3:30–4:45 PM',
    activity: 'Rest',
    startMinutes: 15 * 60 + 30,
    endMinutes: 16 * 60 + 45,
    category: 'rest',
  },
  {
    id: 'slot-1645-free',
    timeLabel: '4:45–6:30 PM',
    activity: 'Free Time / Refresh',
    startMinutes: 16 * 60 + 45,
    endMinutes: 18 * 60 + 30,
    category: 'rest',
  },
  {
    id: 'slot-1830-english',
    timeLabel: '6:30–7:30 PM',
    activity: 'English',
    startMinutes: 18 * 60 + 30,
    endMinutes: 19 * 60 + 30,
    category: 'study',
    subject: 'english',
  },
  {
    id: 'slot-1930-banking',
    timeLabel: '7:30–8:30 PM',
    activity: 'Banking Awareness',
    startMinutes: 19 * 60 + 30,
    endMinutes: 20 * 60 + 30,
    category: 'study',
    subject: 'banking',
  },
  {
    id: 'slot-2030-quant-practice',
    timeLabel: '8:30–9:15 PM',
    activity: 'Quant Practice',
    startMinutes: 20 * 60 + 30,
    endMinutes: 21 * 60 + 15,
    category: 'practice',
    subject: 'quant',
  },
  {
    id: 'slot-2115-reasoning-practice',
    timeLabel: '9:15–9:45 PM',
    activity: 'Reasoning Practice',
    startMinutes: 21 * 60 + 15,
    endMinutes: 21 * 60 + 45,
    category: 'practice',
    subject: 'reasoning',
  },
  {
    id: 'slot-2145-mock-analysis',
    timeLabel: '9:45–10:00 PM',
    activity: 'Mock Test Analysis',
    startMinutes: 21 * 60 + 45,
    endMinutes: 22 * 60,
    category: 'mock',
  },
  {
    id: 'slot-2200-english-practice',
    timeLabel: '10:00–10:30 PM',
    activity: 'English Practice',
    startMinutes: 22 * 60,
    endMinutes: 22 * 60 + 30,
    category: 'practice',
    subject: 'english',
  },
  {
    id: 'slot-2230-banking-practice',
    timeLabel: '10:30–11:00 PM',
    activity: 'Banking Awareness Practice / Notes',
    startMinutes: 22 * 60 + 30,
    endMinutes: 23 * 60,
    category: 'practice',
    subject: 'banking',
  },
  {
    id: 'slot-2300-dinner',
    timeLabel: '11:00 PM–12:00 AM',
    activity: 'Dinner and Personal Time',
    startMinutes: 23 * 60,
    endMinutes: 24 * 60,
    category: 'routine',
  },
  {
    id: 'slot-0000-sleep',
    timeLabel: '12:00 AM',
    activity: 'Sleep',
    startMinutes: 24 * 60,
    endMinutes: 24 * 60,
    category: 'rest',
    isPointInTime: true,
  },
];

export const WEEKDAY_TIMETABLE: TimetableSlot[] = [
  {
    id: 'slot-0700-wake',
    timeLabel: '7:00–7:30 AM',
    activity: 'Wake up and get ready',
    startMinutes: 7 * 60,
    endMinutes: 7 * 60 + 30,
    category: 'routine',
  },
  {
    id: 'slot-0730-teaching',
    timeLabel: '7:30–9:30 AM',
    activity: 'Teaching',
    startMinutes: 7 * 60 + 30,
    endMinutes: 9 * 60 + 30,
    category: 'teaching',
  },
  {
    id: 'slot-0930-breakfast',
    timeLabel: '9:30–11:00 AM',
    activity: 'Breakfast, Bath and Food',
    startMinutes: 9 * 60 + 30,
    endMinutes: 11 * 60,
    category: 'routine',
  },
  ...SHARED_FROM_11AM,
];

export const WEEKEND_TIMETABLE: TimetableSlot[] = [
  {
    id: 'slot-0730-wake-weekend',
    timeLabel: '7:30–7:45 AM',
    activity: 'Wake up and get ready',
    startMinutes: 7 * 60 + 30,
    endMinutes: 7 * 60 + 45,
    category: 'routine',
  },
  {
    id: 'slot-0745-backlog',
    timeLabel: '7:45–9:30 AM',
    activity: 'Backlog Completion',
    startMinutes: 7 * 60 + 45,
    endMinutes: 9 * 60 + 30,
    category: 'backlog',
  },
  {
    id: 'slot-0930-breakfast',
    timeLabel: '9:30–11:00 AM',
    activity: 'Breakfast, Bath and Food',
    startMinutes: 9 * 60 + 30,
    endMinutes: 11 * 60,
    category: 'routine',
  },
  ...SHARED_FROM_11AM,
];

export function isWeekendDate(dateKey: string): boolean {
  const dow = getDayOfWeek(dateKey);
  return dow === 0 || dow === 6;
}

export function getTimetableForDate(dateKey: string): TimetableSlot[] {
  return isWeekendDate(dateKey) ? WEEKEND_TIMETABLE : WEEKDAY_TIMETABLE;
}

/**
 * Returns the active slot id for a given time-of-day in minutes (Asia/Kolkata),
 * or null if outside active range.
 */
export function getActiveSlotId(slots: TimetableSlot[], currentMinutes: number): string | null {
  const firstStart = slots[0]?.startMinutes ?? 420;
  if (currentMinutes < firstStart) {
    const sleepSlot = slots.find((s) => s.isPointInTime);
    return sleepSlot ? sleepSlot.id : null;
  }
  for (const slot of slots) {
    if (slot.isPointInTime) continue;
    if (currentMinutes >= slot.startMinutes && currentMinutes < slot.endMinutes) {
      return slot.id;
    }
  }
  return null;
}

/**
 * Returns upcoming slots whose start time is strictly after currentMinutes.
 */
export function getUpcomingSlots(slots: TimetableSlot[], currentMinutes: number): TimetableSlot[] {
  return slots.filter((slot) => slot.startMinutes > currentMinutes);
}
