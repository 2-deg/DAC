# Data Analytics Universe — Frontend Redesign Master Plan

> Historical V1 record. Presentation prescriptions are superseded by [Creative Direction V2](FRONTEND_CREATIVE_DIRECTION_V2.md); functional and accessibility safeguards remain in force.

## Architectural Direction
An original, calm, high-authority **Editorial Engineering** learning platform inspired by Fanout.sh and Linear:
- **Themes:** Precision Dark (`#0B0D10` / `#111418` / `#171B20` / `#8AB4F8`), Editorial Light (`#FAFAFA` / `#F1F3F5` / `#FFFFFF` / `#2563EB`), and Warm Sepia (`#F8F3E8`).
- **Layout:** Hairline `1px` architectural borders, asymmetric editorial compositions, mobile-first vertical flows, and zero horizontal overflow across 320px–1920px viewports.

## Execution Phases
- **Phase 0 — Audit & Conflict Resolution:** Inventory all 223 files, audit conflicting instructions, update `README.md` and `web/README.md`, establish baseline.
- **Phase 1 — Design Architecture:** Refine `web/src/index.css` tokens, typography scale, motion primitives, and responsive containers.
- **Phase 2 — Global Application Shell:** Streamline `Navbar.tsx`, `MobileBottomNav.tsx`, and `App.tsx` to eliminate simultaneous chrome clutter and ensure clean touch targets and keyboard navigation.
- **Phase 3 — Immersive Landing Experience:** Multi-section editorial homepage with raw-data-to-decision transformation narrative, interactive 12-module Knowledge Map, BazaarPulse Commerce showcase, structured pathways, and 6-studio index.
- **Phase 4 — Curriculum & Lessons:** Mobile-first vertical curriculum timeline + desktop Knowledge Map, 12-module jump-index grid, and distraction-free Lesson Studio with progressive disclosure and keyboard shortcuts.
- **Phase 5 — Specialized Interactive Studios:** Distinct tailored workspace chrome for Spreadsheet, SQL, Python, Statistics, BI/Chart, and Executive Memo studios.
- **Phase 6 — Remaining Experiences:** Unified editorial polish across Assessments, Workplace, Stories, Portfolio, Dashboard, and Reference routes.
- **Phase 7 — Responsive Engineering & Screenshot Defect Fixes:** Fix root-cause mobile overflows (module cards extending past viewport, diagram containers, wrapped next-lesson titles) without relying on `overflow-x: hidden` hacks; verify across 320px–1920px.
- **Phase 8 — Production Build, Live Visual Verification & Deployment Compatibility:** Run `npm run verify`, `npm --prefix web run build`, live preview visual checks, and verify Netlify/Vercel/Render configs.
