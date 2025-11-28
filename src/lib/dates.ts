/**
 * Date utilities for period calculations and formatting.
 */
export function atMidnight(d: Date): Date {
  const nd = new Date(d.getTime());
  nd.setHours(0, 0, 0, 0);
  return nd;
}

export function getStartMonday(date: Date): Date {
  const d = new Date(date.getTime());
  const day = d.getDay();
  const diff = (day + 6) % 7; // days since Monday
  d.setDate(d.getDate() - diff);
  return atMidnight(d);
}

export function getEndSunday(date: Date): Date {
  const d = new Date(date.getTime());
  const day = d.getDay();
  const diff = (7 - day) % 7; // days until Sunday (inclusive)
  d.setDate(d.getDate() + diff);
  return atMidnight(d);
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function daysBetween(start: Date, end: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay);
}

export function getWeekNumber(date: Date): number {
  const target = atMidnight(date);

  const day = (target.getDay() + 6) % 7; // 0 = Monday
  target.setDate(target.getDate() + 3 - day);

  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const firstDay = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() + 3 - firstDay);

  const diff = target.getTime() - firstThursday.getTime();
  return 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000));
}
