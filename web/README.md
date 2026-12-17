# Data Analytics Universe — Web Application (`web/`)

React + TypeScript + Vite + Tailwind CSS v4 single-page application for Data Analytics Universe.

## Key Commands
- `npm run dev` — Start local Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `web/dist/`
- `npm run verify` (from repo root) — Run TypeScript check + 60-lesson AST/math/table regression suite

## Architecture
- `src/pages/` — 10 primary routes (`SignalHome`, `CurriculumPage`, `LessonStudioPage`, `StudiosPage`, `WorkplacePage`, `StoriesPage`, `AssessmentsPage`, `PortfolioPage`, `DashboardPage`, `ReferencePage`)
- `src/components/` — Global shell (`Navbar`, `MobileBottomNav`), AST Markdown engine (`RichMarkdown`), interactive visual concept explorers, Mermaid diagrams, and flashcards
- `src/studios/` — 6 specialized interactive analytics studios
- `src/signal-system.css` — V3 semantic themes and reusable primitives. See [V3 design system](../docs/V3_DESIGN_SYSTEM.md)
