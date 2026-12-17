# Strict Frontend Acceptance Criteria

> **Historical visual guidance.** [V3 art direction](FRONTEND_CREATIVE_DIRECTION_V3.md) supersedes this document’s visual prescriptions for the V3 initiative. Functional and accessibility safeguards remain.

> Historical V1 record. Presentation prescriptions are superseded by [Creative Direction V2](FRONTEND_CREATIVE_DIRECTION_V2.md); functional and accessibility safeguards remain in force.

A requirement is **NOT** complete merely because TypeScript compiles, `vite build` succeeds, HTTP 200 is returned, or a CSS token/label was tweaked. Each unfinished phase must meet these measurable structural criteria:

## Phase 4 — Curriculum & Lessons
- [ ] Every lesson page displays its **BazaarPulse Commerce character guide** (Mira Nair, Arjun Mehta, Dev Sharma, or Tara Kapoor) mapped by module (`M01`–`M12`) with contextual framing.
- [ ] Lesson reading header eliminates redundant metadata clutter and surfaces reading time, scroll progress, Focus Mode (`f`), and module context cleanly on 320px–1920px viewports.
- [ ] All 60 lessons pass `npm run verify` with 0 AST/table/math regressions.

## Phase 5 — 6 Interactive Studios (`web/src/studios/*.tsx`)
- [ ] Each of the 6 studio components (`MathStatsStudio.tsx`, `SpreadsheetStudio.tsx`, `SqlLabStudio.tsx`, `PythonStudio.tsx`, `CleaningEdaStudio.tsx`, `VizBiStudio.tsx`) is inspected and structurally upgraded to use hairline editorial surfaces, crisp mono-spaced telemetry, and zero overflowing fixed-width tables on mobile (`overflow-x-auto` wrappers).
- [ ] Zero fake/nonfunctional buttons; every control executes real client-side computation or state updates.

## Phase 6 — Remaining 6 Internal Routes
- [ ] **Workplace (`WorkplacePage.tsx`)**: Editorial ticket inbox layout (priority/stakeholder filter + structured brief view, not generic repeated cards).
- [ ] **Assessments (`AssessmentsPage.tsx`)**: Clean exam/MCQ command header with mode selector (Practice vs Timed Mock) and hairline option rows.
- [ ] **Portfolio (`PortfolioPage.tsx`)**: Structured career-brief dossier layout with deliverable checklists and rubric metadata.
- [ ] **Dashboard (`DashboardPage.tsx`)**: Compact analytical mastery telemetry strip + module completion breakdown without generic card bloat.
- [ ] **Stories (`StoriesPage.tsx`) & Reference (`ReferencePage.tsx`)**: Editorial index with fast filtering and clean tabular dataset/source presentation.

## Phase 7 & 8 — Verification & Honest Reporting
- [ ] `npm run verify` passes 60/60 lessons + `tsc --noEmit`.
- [ ] `npm --prefix web run build` passes with 0 errors.
- [ ] Live preview server (`:4173`) serves updated `web/dist/` with HTTP 200.
- [ ] Any remaining environmental limitation (absence of headless Chromium/Playwright for automated screenshots) is explicitly documented rather than glossed over.
