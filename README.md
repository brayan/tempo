# Tempo

Lightweight year progress tracker with GitHub‑style daily grid and countdowns for the current year, quarter, week, and day. Built with Vite + TypeScript and vanilla CSS.

## Features
- Countdown cards for year → quarter → week plus a dedicated day card
- GitHub-style day grid with past/today/future states and keyboard support
- Responsive layout and accessible semantics (ARIA roles/labels, focusable cells)
- Zero runtime dependencies; ships as static assets

## Stack
- Vite (ESM build)
- TypeScript
- Vanilla CSS
- Vitest (jsdom) for unit tests

## Getting Started
Requirements: Node 18+ and npm.

```bash
npm install
npm run dev        # starts Vite dev server
```

Open the URL Vite prints (defaults to http://localhost:5173).

## Tests
```bash
npm test
```

## Build / Publish
```bash
npm run build      # outputs static assets to dist/
npm run preview    # serves the production build locally
```

Deploy the contents of `dist/` to any static host/CDN. If deploying under a subpath, set `base` in `vite.config.ts` before building.

## Project Structure
```
src/
  components/
    countdown.ts      # countdown rendering + UI interactions
    grid.ts           # year grid creation and day selection hooks
  lib/
    dates.ts          # date/period utilities
  styles/
    index.css         # global styles
  main.ts             # app entrypoint wiring components together
tests/
  components/         # countdown-related tests
  lib/                # date utility tests
index.html            # Vite-served HTML shell
vite.config.ts
vitest.config.ts
tsconfig*.json
```

## Notes
- The app currently has no user-configurable settings; the configuration module was removed for simplicity.
- The grid focuses on the current year only and scrolls to today on load.
