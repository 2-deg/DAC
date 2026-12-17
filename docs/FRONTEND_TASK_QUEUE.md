# Frontend Structural Implementation — Persistent Task Queue

Statuses: `Pending` | `In progress` | `Implemented` | `Functionally verified` | `Visually verified` | `Blocked`

| Task ID | Target | Status | Modified Files | Functional Evidence | Visual Evidence | Commit Hash | Remaining Limitations |
|---|---|---|---|---|---|---|---|
| **A01** | `MathStatsStudio.tsx` | `Functionally verified` | `web/src/studios/MathStatsStudio.tsx` | 7-lab numbered experiment rail + dynamic formula/takeaway banner + theme-adaptive `var(--accent)` charts; `tsc` & `vite build` pass | Pending headless browser | `3ae58f0` | Headless screenshot blocked (no Chromium) |
| **A02** | `SpreadsheetStudio.tsx` | `Functionally verified` | `web/src/studios/SpreadsheetStudio.tsx` | Live reactive 4-metric KPI telemetry strip (`Delivered Orders`, `SUMIFS Net Revenue`, `Blended AOV`, `Cancelled Excluded`) updating in real time on cell edits | Pending headless browser | `e412bb9` | Headless screenshot blocked (no Chromium) |
| **A03** | `SqlLabStudio.tsx` | `Functionally verified` | `web/src/studios/SqlLabStudio.tsx` | Live SQLite-Wasm execution timer (`ms`), returned row count badge, and 1-click real `EXPLAIN QUERY PLAN` execution against `bazaarpulse.db` | Pending headless browser | `816a299` | Headless screenshot blocked (no Chromium) |
| **A04** | `PythonStudio.tsx` | `Functionally verified` | `web/src/studios/PythonStudio.tsx` | Interactive 4-stage DataFrame Shape & Grain Transformation Bar (`6×5 → 5×5 → 5×6 → 3×3`) synchronized with Pandas/Polars step inspector | Pending headless browser | `816a299` | Headless screenshot blocked (no Chromium) |
| **A05** | `CleaningEdaStudio.tsx` | `Functionally verified` | `web/src/studios/CleaningEdaStudio.tsx` | Live Schema Contract & MNAR Survivorship Bias Alert Strip reacting dynamically to all 4 interactive cleaning rules (`Retained %`, `Mean vs Median`, `MNAR alert`) | Pending headless browser | `1355b36` | Headless screenshot blocked (no Chromium) |
| **A06** | `VizBiStudio.tsx` | `Functionally verified` | `web/src/studios/VizBiStudio.tsx` | Live Visual Distortion Index (`2.8×` vs `1.0×`) for Chart Honesty Lab + live dynamic `CALCULATE(...)` DAX Filter Context readout for BI Slicer Simulator | Pending headless browser | `1355b36` | Headless screenshot blocked (no Chromium) |
| **B01** | `WorkplacePage.tsx` | `Functionally verified` | `web/src/pages/WorkplacePage.tsx` | Rebuilt 3-card grid into a Linear-style split-pane Stakeholder Issue Tracker with priority queue, stakeholder Slack/memo briefs, dataset downloads, and 1-click studio deep-links | Pending headless browser | `9099722` | Headless screenshot blocked (no Chromium) |
| **B02** | `AssessmentsPage.tsx` | `Pending` | — | — | — | — | — |
| **B03** | `PortfolioPage.tsx` | `Functionally verified` | `web/src/pages/PortfolioPage.tsx` | Rebuilt 6-card grid into a structured Capstone Dossier list with difficulty filter, live shipped progress bar (`X/6`), deliverable metadata, and 1-click Studio launch links | Pending headless browser | Pending commit | Headless screenshot blocked (no Chromium) |
| **B04** | `DashboardPage.tsx` | `Pending` | — | — | — | — | — |
| **B05** | `StoriesPage.tsx` | `Pending` | — | — | — | — | — |
| **B06** | `ReferencePage.tsx` | `Pending` | — | — | — | — | — |
| **C01** | `CurriculumPage.tsx` | `Pending` | — | — | — | — | — |
| **C02** | `LessonStudioPage.tsx` | `Pending` | — | — | — | — | — |
| **D01** | Browser Infrastructure | `Blocked` | `docs/FRONTEND_TASK_QUEUE.md` | Verified `which chromium google-chrome playwright firefox` → no browser binary in PATH; Playwright Chromium CDN outside sandbox outbound allowlist | Blocked | Pending commit | Sandbox lacks pre-installed Chromium/Playwright binary |
| **D02** | Responsive Verification | `Pending` | — | — | — | — | — |
| **D03** | Functional Verification | `Pending` | — | — | — | — | — |
| **D04** | Visual Evidence | `Pending` | — | — | — | — | — |
| **D05** | Production Verification | `Pending` | — | — | — | — | — |
