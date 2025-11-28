/**
 * Countdown and UI interactions.
 */

import {
  atMidnight,
  daysBetween,
  formatDate,
  getEndSunday,
  getStartMonday,
  getWeekNumber,
} from '../lib/dates';

type BasePeriod = { start: Date; end: Date };
type QuarterPeriod = BasePeriod & { number: number };
type PeriodValue = BasePeriod | QuarterPeriod;
type PeriodKey = 'day' | 'week' | 'quarter' | 'year';
type PeriodRecord = Record<PeriodKey, PeriodValue | null>;

type CountdownFormatter = (diff: number) => string;
type PrimaryFormatter = (displayProgress: number, start: Date, end: Date, now: Date) => string;

interface PeriodCountdownConfig {
  start: Date;
  end: Date;
  valuesId: string;
  fillId: string;
  primaryId?: string | null;
  primaryFormatter?: PrimaryFormatter;
  countdownFormatter?: CountdownFormatter;
}

interface CountdownFormatOptions {
  includeMinutesSeconds?: boolean;
  includeHours?: boolean;
}

export class CountdownController {
  private selectedDay: HTMLElement | null = null;
  private countdownInterval: number | null = null;
  private readonly currentDay: Date = atMidnight(new Date());
  private hasTriggeredReload = false;
  private periods: PeriodRecord = {
    day: null,
    week: null,
    quarter: null,
    year: null,
  };

  selectDay(dayEl: HTMLElement, date: Date): void {
    if (this.selectedDay) {
      this.selectedDay.classList.remove('selected');
    }

    dayEl.classList.add('selected');
    this.selectedDay = dayEl;

    const infoPanel = document.getElementById('infoPanel');
    const infoPanelText = document.getElementById('infoPanelText');
    if (!infoPanel || !infoPanelText) {
      return;
    }

    const today = atMidnight(new Date());
    const isToday = +date === +today;

    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const dayOfYear = daysBetween(startOfYear, date) + 1;
    const weekNumber = getWeekNumber(date);

    const infoParts = [
      formatDate(date),
      ...(isToday ? ['Today'] : []),
      `Day ${dayOfYear} of ${date.getFullYear()}`,
      `Week ${weekNumber}`,
    ];

    const info = infoParts.join(' • ');

    infoPanelText.textContent = info;
    infoPanel.classList.add('active');
  }

  /**
   * Start the countdown timer to end of year
   */
  startCountdown(): void {
    this.updateCountdown();
    this.countdownInterval = window.setInterval(() => this.updateCountdown(), 1000);
  }

  /**
   * Update the countdown display
   */
  updateCountdown(): void {
    const now = new Date();
    const today = atMidnight(now);
    const startOfYear = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);

    if (!this.hasTriggeredReload && today.getTime() !== this.currentDay.getTime()) {
      this.reloadForNewDay();
      return;
    }

    const dayPeriod = this._getPeriod('day', now, () => this._buildDayPeriod(now));
    const weekPeriod = this._getPeriod('week', now, () => this._buildWeekPeriod(now));
    const quarterPeriod = this._getPeriod('quarter', now, () => this._buildQuarterPeriod(now));
    const yearPeriod = this._getPeriod('year', now, () => this._buildYearPeriod(now));
    const weekNumber = getWeekNumber(now);
    const dayOfYear = daysBetween(startOfYear, today) + 1;
    const dayProgress = this._clampPercentage(this._calculateProgress(now, dayPeriod.start, dayPeriod.end));
    const weekProgress = this._clampPercentage(this._calculateProgress(now, weekPeriod.start, weekPeriod.end));
    const quarterDetails = {
      ...quarterPeriod,
      progress: this._calculateProgress(now, quarterPeriod.start, quarterPeriod.end),
    };

    this._renderDayCountdown(now, dayPeriod);
    this._renderWeekCountdown(now, weekPeriod);
    this._renderQuarterCountdown(now, quarterDetails);
    this._renderYearCountdown(now, yearPeriod);

    const dayLabel = document.getElementById('dayCountdownLabel');
    if (dayLabel) {
      dayLabel.textContent = `Day ${dayOfYear} • ${dayProgress.toFixed(2)}%`;
    }

    const weekLabel = document.getElementById('weekCountdownLabel');
    if (weekLabel) {
      weekLabel.textContent = `Week ${weekNumber} • ${weekProgress.toFixed(2)}%`;
    }

    const quarterLabel = document.getElementById('quarterCountdownLabel');
    if (quarterLabel) {
      const quarterProgress = this._clampPercentage(quarterDetails.progress);
      quarterLabel.textContent = `Q${quarterDetails.number} • ${quarterProgress.toFixed(2)}%`;
    }

    const yearLabel = document.getElementById('yearCountdownLabel');
    if (yearLabel) {
      const yearProgress = this._clampPercentage(this._calculateProgress(now, yearPeriod.start, yearPeriod.end));
      yearLabel.textContent = `${yearPeriod.end.getFullYear()} • ${yearProgress.toFixed(2)}%`;
    }

    if (dayPeriod.rolled) {
      this.reloadForNewDay();
    }
  }

  /**
   * Render countdown for the current day
   */
  private _renderDayCountdown(now: Date, period: BasePeriod & { rolled: boolean }): void {
    this._renderPeriodCountdown(
      {
        start: period.start,
        end: period.end,
        valuesId: 'countdownDayValues',
        fillId: 'progressBarDay',
      },
      now,
    );

    const dayProgressEl = document.getElementById('dayProgressLabel');
    if (dayProgressEl) {
      dayProgressEl.textContent = '';
    }
  }

  /**
   * Render countdown for the current week
   */
  private _renderWeekCountdown(now: Date, period: BasePeriod & { rolled: boolean }): void {
    this._renderPeriodCountdown(
      {
        start: period.start,
        end: period.end,
        valuesId: 'countdownWeekValues',
        fillId: 'progressBarWeek',
        primaryId: null,
        countdownFormatter: (diff) => this._formatCountdown(diff, { includeMinutesSeconds: false }),
      },
      now,
    );

    const weekProgressEl = document.getElementById('weekProgressLabel');
    if (weekProgressEl) {
      weekProgressEl.textContent = '';
    }
  }

  /**
   * Render countdown for the current quarter
   */
  private _renderQuarterCountdown(
    now: Date,
    quarterDetails: QuarterPeriod & { rolled: boolean; progress: number },
  ): void {
    this._renderPeriodCountdown(
      {
        start: quarterDetails.start,
        end: quarterDetails.end,
        valuesId: 'countdownQuarterValues',
        fillId: 'progressBarQuarter',
        primaryId: null,
        countdownFormatter: (diff) => this._formatCountdown(diff, { includeMinutesSeconds: false, includeHours: false }),
      },
      now,
    );

    const quarterProgressEl = document.getElementById('quarterProgressLabel');
    if (quarterProgressEl) {
      quarterProgressEl.textContent = '';
    }
  }

  /**
   * Render countdown for the current year (and show quarter progress)
   */
  private _renderYearCountdown(now: Date, yearPeriod: BasePeriod & { rolled: boolean }): void {
    this._renderPeriodCountdown(
      {
        start: yearPeriod.start,
        end: yearPeriod.end,
        valuesId: 'countdownValues',
        fillId: 'progressBarFill',
        primaryId: null,
        countdownFormatter: (diff) => this._formatCountdown(diff, { includeMinutesSeconds: false, includeHours: false }),
      },
      now,
    );

    const yearProgressEl = document.getElementById('yearPercentage');
    if (yearProgressEl) {
      yearProgressEl.textContent = '';
    }
  }

  /**
   * Render a countdown block using shared formatting
   */
  private _renderPeriodCountdown(config: PeriodCountdownConfig, now: Date): void {
    const { start, end, valuesId, fillId, primaryId, primaryFormatter, countdownFormatter } = config;

    const valuesEl = document.getElementById(valuesId);
    const fillEl = document.getElementById(fillId);

    if (!(valuesEl instanceof HTMLElement) || !(fillEl instanceof HTMLElement)) {
      return;
    }

    const duration = end.getTime() - start.getTime();
    const elapsed = Math.max(0, now.getTime() - start.getTime());
    const rawProgress = duration > 0 ? (elapsed / duration) * 100 : 100;
    const displayProgress = this._clampPercentage(rawProgress);

    fillEl.style.width = `${displayProgress}%`;

    const diff = Math.max(0, end.getTime() - now.getTime());
    const formatter: CountdownFormatter = countdownFormatter ?? ((d) => this._formatCountdown(d));
    valuesEl.innerHTML = formatter(diff);

    if (primaryId && primaryFormatter) {
      const primaryEl = document.getElementById(primaryId);
      if (primaryEl) {
        primaryEl.textContent = primaryFormatter(displayProgress, start, end, now);
      }
    }
  }

  /**
   * Format a duration into human-readable countdown HTML
   */
  private _formatCountdown(diff: number, options: CountdownFormatOptions = {}): string {
    const includeMinutesSeconds = options.includeMinutesSeconds ?? true;
    const includeHours = options.includeHours ?? true;
    const totalSeconds = Math.floor(diff / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);

    const months = Math.floor(totalDays / 30);
    const remainingDaysAfterMonths = totalDays % 30;
    const weeks = Math.floor(remainingDaysAfterMonths / 7);
    const days = remainingDaysAfterMonths % 7;
    const hours = totalHours % 24;
    const minutes = totalMinutes % 60;
    const seconds = totalSeconds % 60;

    const parts: string[] = [];
    if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
    if (weeks > 0) parts.push(`${weeks} week${weeks !== 1 ? 's' : ''}`);
    if (days > 0) parts.push(`${days} day${days !== 1 ? 's' : ''}`);
    if (includeHours) {
      parts.push(`${hours} hour${hours !== 1 ? 's' : ''}`);
    }
    if (includeMinutesSeconds) {
      parts.push(`${minutes} minute${minutes !== 1 ? 's' : ''}`);
      parts.push(`${seconds} second${seconds !== 1 ? 's' : ''}`);
    }

    if (parts.length === 0) {
      parts.push('0 days');
    }

    return parts.join(' <span class="countdown-separator">•</span> ');
  }

  /**
   * Period builders
   */
  private _buildDayPeriod(now: Date): BasePeriod {
    const start = atMidnight(now);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    return { start, end };
  }

  private _buildWeekPeriod(now: Date): BasePeriod {
    const start = getStartMonday(now);
    const end = getEndSunday(now);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  private _buildQuarterPeriod(now: Date): QuarterPeriod {
    const currentMonth = now.getMonth(); // 0-11
    const number = Math.floor(currentMonth / 3) + 1; // 1-4
    const quarterStartMonth = (number - 1) * 3;
    const quarterEndMonth = quarterStartMonth + 3;

    const start = new Date(now.getFullYear(), quarterStartMonth, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), quarterEndMonth, 0, 23, 59, 59, 999);
    return { number, start, end };
  }

  private _buildYearPeriod(now: Date): BasePeriod {
    const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    return { start, end };
  }

  private _getPeriod<T extends PeriodValue>(
    key: PeriodKey,
    now: Date,
    builder: (now: Date) => T,
  ): T & { rolled: boolean } {
    const existing = this.periods[key] as T | null;
    const next = builder(now);

    if (!existing) {
      this.periods[key] = next;
      return { ...next, rolled: false };
    }

    const rolled = now.getTime() > existing.end.getTime();
    this.periods[key] = rolled ? next : existing;
    return { ...(this.periods[key] as T), rolled };
  }

  private _calculateProgress(now: Date, start: Date, end: Date): number {
    const duration = end.getTime() - start.getTime();
    if (duration <= 0) {
      return 100;
    }
    const elapsed = now.getTime() - start.getTime();
    return (elapsed / duration) * 100;
  }

  private _clampPercentage(value: number): number {
    return Math.min(Math.max(value, 0), 100);
  }

  scrollToToday(): void {
    const todayEl = document.querySelector<HTMLElement>('.day.today');
    if (!todayEl) {
      return;
    }

    requestAnimationFrame(() => {
      todayEl.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
      });
    });
  }

  reloadForNewDay(): void {
    this.hasTriggeredReload = true;
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    window.location.reload();
  }

  setupEventListeners(): void {
    const infoPanelClose = document.getElementById('infoPanelClose');
    const infoPanel = document.getElementById('infoPanel');

    if (infoPanelClose && infoPanel) {
      infoPanelClose.addEventListener('click', () => {
        infoPanel.classList.remove('active');
        if (this.selectedDay) {
          this.selectedDay.classList.remove('selected');
          this.selectedDay = null;
        }
      });
    }

    document.addEventListener('click', (e) => {
      const target = e.target instanceof HTMLElement ? e.target : null;
      const infoPanelEl = document.getElementById('infoPanel');
      if (!target || !infoPanelEl) {
        return;
      }

      if (!target.closest('.day') && !target.closest('.info-panel')) {
        infoPanelEl.classList.remove('active');
        if (this.selectedDay) {
          this.selectedDay.classList.remove('selected');
          this.selectedDay = null;
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const infoPanelEl = document.getElementById('infoPanel');
        if (infoPanelEl && infoPanelEl.classList.contains('active')) {
          infoPanelEl.classList.remove('active');
          if (this.selectedDay) {
            this.selectedDay.classList.remove('selected');
            this.selectedDay = null;
          }
        }
      }
    });
  }
}
