# Data Analytics Universe — Web Application (`web/`)

React + TypeScript + Vite + Tailwind CSS v4 single-page application for Data Analytics Universe.

## Key Commands
- `npm run dev` — Start local Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `web/dist/`
- `npm run verify` (from repo root) — Run TypeScript check + 60-lesson AST/math/table regression suite

## Architecture
- `src/pages/` — 10 primary routes (`LandingPage`, `CurriculumPage`, `LessonStudioPage`, `StudiosPage`, `WorkplacePage`, `StoriesPage`, `AssessmentsPage`, `PortfolioPage`, `DashboardPage`, `ReferencePage`)
- `src/components/` — Global shell (`Navbar`, `MobileBottomNav`), AST Markdown engine (`RichMarkdown`), interactive visual concept explorers, Mermaid diagrams, and flashcards
- `src/studios/` — 6 specialized interactive analytics studios
- `src/index.css` — current baseline design tokens; see [Creative Direction V2](../docs/FRONTEND_CREATIVE_DIRECTION_V2.md) for authoritative direction
