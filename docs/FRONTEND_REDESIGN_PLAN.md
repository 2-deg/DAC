# Data Analytics Universe — Fanout.sh-Inspired Frontend Redesign Plan

> Historical V1 record. Presentation prescriptions are superseded by [Creative Direction V2](FRONTEND_CREATIVE_DIRECTION_V2.md); functional and accessibility safeguards remain in force.

## Objective
Redesign the Data Analytics Universe frontend with a calm, intellectually rigorous, editorial engineering aesthetic inspired by `fanout.sh`, while preserving 100% of existing educational content (60 lessons, 6 interactive studios, SQLite-Wasm, datasets, assessments, portfolio projects, and learner progress).

## Implementation Phases
1. **Phase 1 — Audit & Reference Research:** Studied `fanout.sh` architecture, information hierarchy, minimal hairline surfaces, and pathway discovery.
2. **Phase 2 — Documentation:** Authored `docs/FRONTEND_REDESIGN_PLAN.md`, `docs/DESIGN_SYSTEM.md`, and `docs/UI_UX_AUDIT.md`.
3. **Phase 3 — Design System Foundation:** Updated `web/src/index.css` with exact Fanout-inspired dark (`#0B0D10` / `#111418` / `#171B20` / `#8AB4F8`) and light (`#FAFAFA` / `#F1F3F5` / `#FFFFFF` / `#2563EB`) tokens, hairline borders, and restrained typographic scale.
4. **Phase 4 — Homepage & Interactive Knowledge Map:** Redesigned `web/src/pages/LandingPage.tsx` with an authoritative editorial hero (with subtle dynamic role cycling), an interactive 12-module **Knowledge Ecosystem Map** (clickable nodes showing prerequisite edges & instant lesson launch + accessible list toggle), a structured **"Choose where to start"** pathway grid, and a clean Interactive Laboratories showcase.
5. **Phase 5 — Verification & Deployment Compatibility:** Verified TypeScript (`tsc --noEmit`), 60-lesson regression suite (`scripts/verify_all_60_lessons.mjs`), and clean production build (`npm --prefix web run build`) across Netlify, Vercel, and Render configs.
