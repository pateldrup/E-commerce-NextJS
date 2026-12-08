export interface DateRange {
  start: Date;
  end: Date;
}

// Asia/Kolkata is fixed at UTC+05:30 with no daylight saving transitions.
const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Returns a shifted Date whose UTC getters match the Asia/Kolkata wall clock. */
function toIstWallClock(date: Date): Date {
  return new Date(date.getTime() + IST_OFFSET_MS);
}

/** Converts an Asia/Kolkata wall-clock YYYY-MM-DD 00:00:00 back to a UTC Date. */
function istStartOfDayUtc(year: number, monthIndex: number, day: number): Date {
  return new Date(Date.UTC(year, monthIndex, day, 0, 0, 0, 0) - IST_OFFSET_MS);
}

/** Today: from 00:00:00 IST today until `now`. */
export function getTodayRange(now: Date = new Date()): DateRange {
  const ist = toIstWallClock(now);
  const start = istStartOfDayUtc(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  return { start, end: now };
}

/** Yesterday: from 00:00:00 IST yesterday to 00:00:00 IST today (exclusive upper bound). */
export function getYesterdayRange(now: Date = new Date()): DateRange {
  const { start: todayStart } = getTodayRange(now);
  return {
    start: new Date(todayStart.getTime() - DAY_MS),
    end: todayStart,
  };
}

/** This week: from Monday 00:00:00 IST of the current week until `now`. */
export function getThisWeekRange(now: Date = new Date()): DateRange {
  const ist = toIstWallClock(now);
  const todayStart = istStartOfDayUtc(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate());
  // JS getUTCDay(): Sun=0, Mon=1, ..., Sat=6 -> days since Monday:
  const daysSinceMonday = (ist.getUTCDay() + 6) % 7;
  const mondayStart = new Date(todayStart.getTime() - daysSinceMonday * DAY_MS);
  return { start: mondayStart, end: now };
}

/** Last week: full previous Monday 00:00:00 IST through Sunday 23:59:59.999 IST (end = this week's Monday 00:00). */
export function getLastWeekRange(now: Date = new Date()): DateRange {
  const { start: thisWeekStart } = getThisWeekRange(now);
  return {
    start: new Date(thisWeekStart.getTime() - 7 * DAY_MS),
    end: thisWeekStart,
  };
}

/** This month: from the 1st of the current IST month 00:00:00 until `now`. */
export function getThisMonthRange(now: Date = new Date()): DateRange {
  const ist = toIstWallClock(now);
  const start = istStartOfDayUtc(ist.getUTCFullYear(), ist.getUTCMonth(), 1);
  return { start, end: now };
}

/** Returns 7 daily ranges (oldest to today) in Asia/Kolkata along with YYYY-MM-DD labels. */
export function getLast7DaysWindow(now: Date = new Date()): {
  start: Date;
  end: Date;
  days: { dateKey: string; label: string }[];
} {
  const { start: todayStart } = getTodayRange(now);
  const windowStart = new Date(todayStart.getTime() - 6 * DAY_MS);
  const days: { dateKey: string; label: string }[] = [];

  for (let i = 6; i >= 0; i--) {
    const dayUtc = new Date(todayStart.getTime() - i * DAY_MS);
    const ist = toIstWallClock(dayUtc);
    const y = ist.getUTCFullYear();
    const m = String(ist.getUTCMonth() + 1).padStart(2, "0");
    const d = String(ist.getUTCDate()).padStart(2, "0");
    days.push({
      dateKey: `${y}-${m}-${d}`,
      label: `${d}/${m}`,
    });
  }

  return { start: windowStart, end: now, days };
}

/** Convenience helper returning dashboard revenue date windows in Asia/Kolkata. */
export function getRevenueDateRanges(now: Date = new Date()) {
  return {
    today: getTodayRange(now),
    yesterday: getYesterdayRange(now),
    thisWeek: getThisWeekRange(now),
    lastWeek: getLastWeekRange(now),
    thisMonth: getThisMonthRange(now),
  };
}
