# V3 implementation plan — Signal Field

Baseline: `40f9415`; homepage direction approved. This plan supersedes earlier visual rollout plans, not their functional, accessibility, educational, security or performance gates.

| Phase | Scope | Gate |
|---|---|---|
| 1 | Signal Field design system: typography, semantic theme tokens, reusable controls, focus and readable data surfaces | Verify shared shell and representative routes in all themes |
| 2 | C17 lesson prototype and normalization exhibit; no structural migration of other lessons | Render and inspect desktop and mobile; stop for explicit approval |
| 3 | All 60 lessons; review each exhibit and improve the teaching mechanism, including SQL execution order | After C17 approval; individual evidence per lesson |
| 4 | Six subject-specific studios | Preserve and exercise each engine |
| 5 | Curriculum, workplace, assessments, portfolio, dashboard, stories, reference, and search | Distinct layouts and realistic workflow checks |
| 6 | Homepage constellation, artwork and scene transitions | Compare renders with approved baseline |
| 7 | Fresh immutable build, accessibility, performance, full regression and release evidence | No merge without authorization |

Before each task update README and this plan. After each task implement, test, render, inspect, document and commit. Preserve all prototyped concept routes and historical certification artifacts. A phase checkpoint is not release certification.

## Current task — Phase 1

Replace inherited appearance tokens with cool white, midnight, and warm low-glare sepia tied together by indigo/cobalt. Standardize display font, semantic status colors, borders, focus, code and dialog surfaces. Keep private theme persistence keys and runtime APIs stable. Review C17 after this foundation is established.

**Phase 1 recorded:** shared tokens and [design system](V3_DESIGN_SYSTEM.md) complete for this checkpoint. Screenshots and representative axe results documented there. Route-specific migrations remain later phases.

## Current task — Phase 2: C17 only

Build a compact, responsive reader for `M04-C17-L17`. Keep authored sections, alias links and section anchors intact. Put the interactive exhibit early; use actual flat/related tables and a controlled write to demonstrate update anomalies and join-time propagation. Retain reading tools, learner progress and the SQLite lab handoff. No lesson rollout or SQL execution-order exhibit rewrite in this phase. Render and review C17, then stop for approval.

**Phase 2 checkpoint:** [C17 visual and functional review](V3_C17_REVIEW.md), including before/after screenshots, the three theme states, focus mode and a fresh performance smoke sample. Awaiting human visual approval. No Phase 3–7 work started.
