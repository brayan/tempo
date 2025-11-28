import { CountdownController } from './countdown';
import { atMidnight, formatDate, getEndSunday, getStartMonday } from '../lib/dates';

export class GridBuilder {
  private readonly today: Date;

  constructor(private readonly ui: CountdownController) {
    this.today = atMidnight(new Date());
  }


  build(): void {
    const yearsContainer = document.getElementById('years');
    if (!yearsContainer) {
      return;
    }
    yearsContainer.innerHTML = '';

    const currentYear = this.today.getFullYear();
    this._buildYearBlock(currentYear, yearsContainer);
  }

  /**
   * Build a single year block
   */
  private _buildYearBlock(year: number, container: HTMLElement): void {
    const yearBlock = document.createElement('div');
    yearBlock.className = 'year-block';
    yearBlock.dataset.year = String(year);

    const yearHeader = this._createYearHeader(year);
    yearBlock.appendChild(yearHeader);

    const graphWrapper = this._createGraphWrapper();
    yearBlock.appendChild(graphWrapper);

    container.appendChild(yearBlock);

    const weeksEl = graphWrapper.querySelector('.weeks');
    const yearSummary = yearHeader.querySelector('.year-summary');
    if (!weeksEl || !(weeksEl instanceof HTMLElement) || !yearSummary) {
      return;
    }

    const counts = this._buildYearGrid(year, weeksEl);

    yearSummary.textContent = `Remaining: ${counts.future} days`;
  }

  /**
   * Create year header
   */
  private _createYearHeader(year: number): HTMLDivElement {
    const yearHeader = document.createElement('div');
    yearHeader.className = 'year-header';

    const yearTitle = document.createElement('div');
    yearTitle.className = 'year-title';
    yearTitle.textContent = year.toString();

    const yearSummary = document.createElement('div');
    yearSummary.className = 'year-summary';

    yearHeader.appendChild(yearTitle);
    yearHeader.appendChild(yearSummary);

    return yearHeader;
  }

  /**
   * Create graph wrapper with weekday labels
   */
  private _createGraphWrapper(): HTMLDivElement {
    const graphWrapper = document.createElement('div');
    graphWrapper.className = 'graph-wrapper';

    const weekdaysCol = document.createElement('div');
    weekdaysCol.className = 'weekdays';
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    labels.forEach((label, idx) => {
      const span = document.createElement('span');
      span.textContent = label;
      if (idx === 0 || idx === 2 || idx === 4 || idx === 6) {
        span.classList.add('label-visible');
      }
      weekdaysCol.appendChild(span);
    });

    const graph = document.createElement('div');
    graph.className = 'graph';

    const weeksEl = document.createElement('div');
    weeksEl.className = 'weeks';
    graph.appendChild(weeksEl);

    graphWrapper.appendChild(weekdaysCol);
    graphWrapper.appendChild(graph);

    return graphWrapper;
  }

  /**
   * Build the grid for a specific year
   */
  private _buildYearGrid(year: number, weeksContainer: HTMLElement): { lived: number; future: number } {
    const yearStart = atMidnight(new Date(year, 0, 1));
    const yearEnd = atMidnight(new Date(year, 11, 31));
    const firstMonday = getStartMonday(yearStart);
    const lastSunday = getEndSunday(yearEnd);

    let current = new Date(firstMonday.getTime());
    let yearLived = 0;
    let yearFuture = 0;

    while (current <= lastSunday) {
      const weekEl = document.createElement('div');
      weekEl.className = 'week';

      for (let i = 0; i < 7; i++) {
        const dayEl = this._createDayCell(current, year);

        const belongsToYear = current.getFullYear() === year;

        if (belongsToYear) {
          if (current < this.today) {
            yearLived++;
          } else if (+current === +this.today) {
            yearLived++;
          } else {
            yearFuture++;
          }
        }

        weekEl.appendChild(dayEl);
        current.setDate(current.getDate() + 1);
      }

      weeksContainer.appendChild(weekEl);
    }

    return {
      lived: yearLived,
      future: yearFuture,
    };
  }

  /**
   * Create a single day cell
   */
  private _createDayCell(date: Date, year: number): HTMLDivElement {
    const dayEl = document.createElement('div');
    dayEl.className = 'day';

    const current = new Date(date.getTime());
    const belongsToYear = current.getFullYear() === year;
    const isToday = +current === +this.today;

    if (!belongsToYear) {
      dayEl.classList.add('outside-range');
    } else {
      if (current < this.today) {
        dayEl.classList.add('past');
      } else if (isToday) {
        dayEl.classList.add('today');
      } else {
        dayEl.classList.add('future');
      }

      const titleText = formatDate(current);

      dayEl.title = titleText;
      dayEl.setAttribute('aria-label', titleText);
      dayEl.setAttribute('role', 'button');
      dayEl.setAttribute('tabindex', '0');

      const currentDate = new Date(current);
      dayEl.addEventListener('click', (e) => {
        e.stopPropagation();
        this.ui.selectDay(dayEl, currentDate);
      });

      dayEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.ui.selectDay(dayEl, currentDate);
        }
      });
    }

    return dayEl;
  }
}
