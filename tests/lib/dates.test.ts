import { describe, expect, it } from 'vitest';
import { atMidnight, daysBetween, getEndSunday, getStartMonday, getWeekNumber } from '../../src/lib/dates';

describe('date utilities', () => {
  it('normalizes to midnight without mutating the original date', () => {
    const original = new Date(2024, 0, 2, 15, 30, 10, 500);
    const normalized = atMidnight(original);

    expect(normalized.getHours()).toBe(0);
    expect(normalized.getMinutes()).toBe(0);
    expect(normalized.getSeconds()).toBe(0);
    expect(normalized.getMilliseconds()).toBe(0);
    expect(original.getHours()).toBe(15);
  });

  it('finds the Monday and Sunday surrounding a given date', () => {
    const wednesday = new Date(2024, 4, 15); // May 15, 2024 (Wednesday)
    const monday = getStartMonday(wednesday);
    const sunday = getEndSunday(wednesday);

    expect(monday.getFullYear()).toBe(2024);
    expect(monday.getMonth()).toBe(4);
    expect(monday.getDate()).toBe(13);

    expect(sunday.getFullYear()).toBe(2024);
    expect(sunday.getMonth()).toBe(4);
    expect(sunday.getDate()).toBe(19);
  });

  it('calculates ISO week numbers', () => {
    expect(getWeekNumber(new Date(2024, 0, 1))).toBe(1); // Monday, Jan 1, 2024
    expect(getWeekNumber(new Date(2024, 0, 8))).toBe(2); // Monday, Jan 8, 2024
    expect(getWeekNumber(new Date(2024, 2, 4))).toBe(10); // Monday, Mar 4, 2024
  });

  it('calculates days between dates', () => {
    const start = new Date(2024, 0, 1);
    const end = new Date(2024, 0, 10);
    expect(daysBetween(start, end)).toBe(9);
  });
});
