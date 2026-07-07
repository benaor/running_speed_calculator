# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Campus Coach — a running race-pace / race-plan predictor. Bun monorepo, three workspaces:

- `packages/core` — shared pure domain: Riegel prediction (`riegelPredictor.ts`), training zones (`trainingPacesCalculator.ts`), per-km plan (`racePlanBuilder.ts`), orchestrated by `predictRacePlan.ts`. Branded types (`Kilometers`, `Seconds`, `Pace`) and a `Result`/`ok`/`err` type. Zero runtime deps; consumed as TypeScript source via `workspace:*` through the `index.ts` barrel.
- `apps/web` — React 19 + Tailwind v4 client, served and bundled by Bun itself (no Vite).
- `apps/api` — Hono server on Bun; generates the race-plan PDF with `@react-pdf/renderer`.

**Key invariant**: the client computes the plan locally (instant, offline UX); the server *recomputes from raw inputs* when generating the PDF (it is the authority and never trusts client results). Both call the same `core` functions — never duplicate calculation logic inside an app.

## Bun, not Node

Use Bun for everything: `bun install`, `bun run <script>`, `bun test`, `bun --hot`. No npm/node/vite/jest/eslint/prettier. Prefer Bun APIs (`Bun.serve`, `Bun.file`, `bun:test`). Source is run as native TS/TSX — no build step except the web bundle.

## Commands

- `bun run dev` — run both apps (`bun dev:web` / `bun dev:api` individually). API listens on `PORT ?? 3001`; the web app's Bun server (`apps/web/src/index.ts`) proxies `POST /api/race-plan/pdf` to `API_URL ?? http://localhost:3001` so the browser stays same-origin.
- `bun test` — run all tests **from the repo root** (root `bunfig.toml` preloads `apps/web/happydom.ts` + `testSetup.ts`, required for DOM tests).
- `bun test <path/to/file.test.ts>` — single file; `bun test -t "name"` — single test by name.
- `bun run typecheck` — `tsc --noEmit` in every workspace.
- `bun run lint` / `bun run lint:fix` / `bun run format` — Biome (config in `biome.json`).
- `cd apps/web && bun run build` — production web bundle via `build.ts` (only package with a build).

## Architecture

Hexagonal (ports & adapters) on **both** client and server. Each app organizes features under `src/modules/<feature>/` with three layers:

- `core/` — `*.entity.ts`, `*.port.ts` (interfaces for outbound deps), `*.error.ts`. Pure, framework-free.
- `application/` — CQS: `*.query.ts` / `*.command.ts` returning `*.readModel.ts` (anticorruption mapping of domain output).
- `infrastructure/` — `adapters/` (port implementations), `http/`, `pdf/`, `ui/` (pages, `viewModels/`, atomic-design `components/{atoms,molecules,organisms}`).

Web feature: `race-prediction`. API feature: `race-plan`. Errors flow as `Result` values, not exceptions.

### Dependency injection (two idioms — follow the existing one per app)

- **api**: typed dependencies bag via Hono middleware. `Dependencies.type.ts` defines the shape; `dependencies.prod.ts` / `dependencies.test-env.ts` build it; `createApp(deps)` (`src/app.ts`) wires `createDependenciesMiddleware` so routes read `c.get("dependencies")`. Entry `index.ts` calls `createApp(prodDependencies)`.
- **web**: `Main` singleton (`modules/shared/infrastructure/config/main.ts`) selects `dependencies.{prod,dev,test-env}.ts` by `NODE_ENV`; components access it through `DependenciesProvider` / `useDependencies()` (`modules/shared/infrastructure/ui/hooks/useDependencies.tsx`).

New features get the full structure above (entities, ports, adapters, DI registration) even when small — this is the established convention here.

### Main flow (reference when adding features)

Form → `useRacePrediction.viewModel.tsx` → `PredictRacePlan.query.ts` (validates via entities, calls core's `predictRacePlan`, maps to read model). PDF: `usePdfExport.viewModel.tsx` → `RaceRecapExporter` port → `HttpRaceRecapExporter.adapter.ts` → dev proxy → API `racePlan.route.ts` (Zod-validated by `racePlan.schema.ts`, `.strict()`, with a compile-time assertion that the schema matches `BuildRacePlanInput`) → `BuildRacePlan.query.ts` recomputes → `ReactPdfRacePlanExporter.adapter.tsx`.

### Conventions

- **Branded types over primitives** in the domain; validate at boundaries (Zod in API routes, entity `of`/`parse` constructors in web).
- TypeScript is strict everywhere (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`); web has path aliases `@modules/*`, `@ui/*`, `@/*`.
- React Compiler is enabled through a custom Bun plugin (`apps/web/bun-plugin-react-compiler.ts`, wired in `apps/web/bunfig.toml` and `build.ts`). Babel is pinned to v7 there — `babel-plugin-react-compiler@1` silently bails on Babel 8 AST for default-valued destructured params. Don't upgrade Babel without rechecking.
- Git: conventional commits, committed straight to `master` (no PRs).

## Testing

- Tests are colocated: `*.test.ts(x)` next to the source file.
- Web component/hook tests: use the custom `render` / `renderHook` from `apps/web/src/modules/shared/infrastructure/ui/test-utils/` — they wrap in `DependenciesProvider` and accept a `Partial<Dependencies>` override to inject fakes/spies (e.g. a spy `raceRecapExporter`).
- API tests: build the app with `createApp(createTestDependencies())` and drive real requests via Hono's `app.request(...)`; assert on `FakeRacePlanPdfExporter.lastPlan`.

## Project skills

`.claude/skills/` contains the conventions this repo follows: `react-clean-architecture`, `cqs-react`, `cqs-typescript`, `react-conventions`, `react-testing-conventions`, `domain-driven-design`, `design-principles`. Use them when creating or reviewing code.
