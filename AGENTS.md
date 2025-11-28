# Repository Guidelines

## Project Structure & Module Organization
- Vite + TypeScript entrypoint in `src/main.ts`; UI built from classes in `src/components/` (`grid.ts` for the day grid, `countdown.ts` for timers and interactions).
- Date/period utilities live in `src/lib/dates.ts`; keep new helpers small and side-effect free.
- Global styles are in `src/styles/index.css`; prefer CSS variables already defined near the top of the file.
- Tests mirror code under `tests/components/` and `tests/lib/` with `*.test.ts` naming. Static output for hosting lives in `docs/`; `dist/` is the default build target.

## Build, Test, and Development Commands
- `npm install` — install dependencies (Node 18+).
- `npm run dev` — start the Vite dev server.
- `npm run build` — production build to `dist/`.
- `npm run preview` — serve the production build locally.
- `npm test` — run Vitest (jsdom) test suite.
- `npm run build:clean` — wipe `docs/` and rebuild for publishing/GitHub Pages.

## Coding Style & Naming Conventions
- TypeScript ESM with 2-space indentation and semicolons; prefer `const`/`readonly` and explicit return types.
- Use named exports for modules; classes follow `PascalCase`, file names remain `kebab-case` where possible.
- Private helpers often use a leading underscore (`_renderDayCountdown`); keep methods cohesive and narrow.
- Avoid `any`; lean on existing date utilities before adding new calculations.
- CSS: reuse CSS variables, keep class names hyphenated, and avoid inline styles in templates.

## Testing Guidelines
- Vitest with jsdom backs DOM and date logic. Add colocated tests under `tests/` mirroring the module path (`src/lib/foo.ts` → `tests/lib/foo.test.ts`).
- Favor deterministic dates by stubbing `Date`/`performance` where needed; test time rollovers (day/week/quarter/year) explicitly.
- Fast feedback: run `npm test` before submitting; add regression tests for any bug fix touching calculations or UI state.

## Commit & Pull Request Guidelines
- No history yet; use Conventional Commit-style subjects (`feat: add quarter roll detection`, `fix: correct week number display`) in present tense.
- Keep PRs small, include context: what changed, why, and how to verify (commands run, screenshots for UI deltas).
- Link issues when available and note any follow-up tasks. If the build output in `docs/` changes, mention how it was produced.
