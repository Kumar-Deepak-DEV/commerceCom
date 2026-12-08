export interface DashboardDateRanges {
  now: Date;
  todayStart: Date;
  yesterdayStart: Date;
  thisWeekStart: Date;
  lastWeekStart: Date;
  lastWeekEnd: Date;
  thisMonthStart: Date;
  sevenDaysStart: Date;
}

/**
 * Compute consistent server-local date boundaries for RevenueEntry ledger aggregations.
 * Weeks start on Monday 00:00:00.000.
 */
export function getDashboardDateRanges(now: Date = new Date()): DashboardDateRanges {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  // Day of week with Monday = 0 ... Sunday = 6
  const dayOfWeekMondayFirst = (todayStart.getDay() + 6) % 7;
  const thisWeekStart = new Date(todayStart);
  thisWeekStart.setDate(thisWeekStart.getDate() - dayOfWeekMondayFirst);

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);

  const lastWeekEnd = new Date(thisWeekStart);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  const sevenDaysStart = new Date(todayStart);
  sevenDaysStart.setDate(sevenDaysStart.getDate() - 6);

  return {
    now,
    todayStart,
    yesterdayStart,
    thisWeekStart,
    lastWeekStart,
    lastWeekEnd,
    thisMonthStart,
    sevenDaysStart,
  };
}
