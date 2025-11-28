import './styles/index.css';

import { GridBuilder } from './components/grid';
import { CountdownController } from './components/countdown';

class YearProgressApp {
  private readonly ui: CountdownController;
  private readonly grid: GridBuilder;

  constructor() {
    this.ui = new CountdownController();
    this.grid = new GridBuilder(this.ui);
  }

  init(): void {
    this.grid.build();
    this.ui.scrollToToday();

    this.ui.setupEventListeners();
    this.ui.startCountdown();

    console.log('Year Progress Tracker initialized successfully');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new YearProgressApp();
  app.init();
});
