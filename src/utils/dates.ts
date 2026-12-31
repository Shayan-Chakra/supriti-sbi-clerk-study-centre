export const KOLKATA_TZ = 'Asia/Kolkata';
export const PLAN_START_DATE = '2027-01-04'; // Monday, 4 January 2027

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function parseDateKey(dateKey: string): { y: number; m: number; d: number } {
  const [y, m, d] = dateKey.split('-').map(Number);
  return { y, m, d };
}

export function formatDateKey(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

export function addDays(dateKey: string, delta: number): string {
  const { y, m, d } = parseDateKey(dateKey);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return formatDateKey(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
}

export function daysBetween(fromKey: string, toKey: string): number {
  const a = parseDateKey(fromKey);
  const b = parseDateKey(toKey);
  const utcA = Date.UTC(a.y, a.m - 1, a.d);
  const utcB = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((utcB - utcA) / 86400000);
}

/** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
export function getDayOfWeek(dateKey: string): number {
  const { y, m, d } = parseDateKey(dateKey);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function getMondayOfWeek(dateKey: string): string {
  const dow = getDayOfWeek(dateKey);
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  return addDays(dateKey, diffToMon);
}

export function getWeekDays(mondayKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayKey, i));
}

export function getKolkataTodayKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: KOLKATA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2027';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '04';
  return `${year}-${month}-${day}`;
}

export function getKolkataNowMinutes(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: KOLKATA_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
  return (hour % 24) * 60 + minute;
}

export function getKolkataClockString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: KOLKATA_TZ,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);
}

export function getInitialSelectedDate(now: Date = new Date()): string {
  const today = getKolkataTodayKey(now);
  return today >= PLAN_START_DATE ? today : PLAN_START_DATE;
}

function toUtcNoonDate(dateKey: string): Date {
  const { y, m, d } = parseDateKey(dateKey);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function formatWeekdayLong(dateKey: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    timeZone: 'UTC',
  }).format(toUtcNoonDate(dateKey));
}

export function formatWeekdayShort(dateKey: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(toUtcNoonDate(dateKey));
}

export function formatFullDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(toUtcNoonDate(dateKey));
}

export function formatShortDate(dateKey: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(toUtcNoonDate(dateKey));
}

export function formatDayMonth(dateKey: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(toUtcNoonDate(dateKey));
}

export function formatWeekRange(mondayKey: string): string {
  const sundayKey = addDays(mondayKey, 6);
  const a = parseDateKey(mondayKey);
  const b = parseDateKey(sundayKey);
  if (a.y === b.y && a.m === b.m) {
    const monthYear = new Intl.DateTimeFormat('en-IN', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(toUtcNoonDate(mondayKey));
    return `${a.d}–${b.d} ${monthYear}`;
  }
  return `${formatDayMonth(mondayKey)} – ${formatShortDate(sundayKey)}`;
}

/**
 * Returns the next upcoming Saturday and Sunday (including today if weekend).
 */
export function getUpcomingWeekendDates(referenceDateKey: string): {
  saturday: string;
  sunday: string;
} {
  const dow = getDayOfWeek(referenceDateKey);
  if (dow === 6) {
    return { saturday: referenceDateKey, sunday: addDays(referenceDateKey, 1) };
  }
  if (dow === 0) {
    return { saturday: addDays(referenceDateKey, -1), sunday: referenceDateKey };
  }
  const daysUntilSat = 6 - dow;
  const sat = addDays(referenceDateKey, daysUntilSat);
  return { saturday: sat, sunday: addDays(sat, 1) };
}
