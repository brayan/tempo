import { describe, expect, it } from 'vitest';
import { CountdownController } from '../../src/components/countdown';

describe('CountdownController helpers', () => {
  const controller = new CountdownController();

  it('calculates progress between two dates', () => {
    const start = new Date(2024, 0, 1);
    const end = new Date(2024, 0, 11);
    const midpoint = new Date(2024, 0, 6);

    const progress = (controller as any)._calculateProgress(midpoint, start, end) as number;
    expect(progress).toBeCloseTo(50, 4);
  });

  it('formats countdown strings with custom options', () => {
    const dayMs = 24 * 60 * 60 * 1000;
    const diff = (30 + 14 + 3) * dayMs; // 1 month, 2 weeks, 3 days

    const formatted = (controller as any)._formatCountdown(diff, {
      includeHours: false,
      includeMinutesSeconds: false,
    }) as string;

    expect(formatted).toBe(
      '1 month <span class="countdown-separator">•</span> 2 weeks <span class="countdown-separator">•</span> 3 days',
    );
  });
});
