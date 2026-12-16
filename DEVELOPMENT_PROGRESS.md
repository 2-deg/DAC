# Data Analytics Universe — Development Progress & Verification Report

## Step 1: Recovered Missing Artifacts (Verified)
All 3 artifacts that could not be uploaded due to platform file-type restrictions were regenerated cleanly without modifying any of the 127 uploaded research files:
1. `excel/workbooks/BazaarPulse_Excel_Practice.xlsx` — 3 sheets (`Raw_Orders`, `Product_Catalog`, `KPI_Summary`), 31 live formulas verified via `openpyxl`.
2. `sql/bazaarpulse.db` — Generated from `schema_and_seed.sql` via `sqlite3` (8 orders, 5 customers, 5 categories, verified).
3. `diagrams/dau_semantic_pipeline.svg` — Extracted from `build_v14_visual_studio.py` (3,336 bytes valid WCAG AA+ SVG).

## Step 2: Research Readiness Verification
- **127 uploaded files** preserved untouched in repository root.
- **60 / 60 core lessons** (`L01_C01`–`L60_C60`) verified and compiled via `scripts/compile_research_content.py`.
- **7 / 7 local CSV datasets** verified with exact SHA-256 checksum matches against `dataset_catalog.json`.
- **Curriculum Manifest** (12 modules, 60 lessons), **Prerequisite DAG** (60 nodes, 80 edges), and **Master MCQ Bank** (36 unique questions + 12 diagnostic) verified and compiled into `web/src/data/`.

## Step 3: Complete Web Application (`web/`)
Built with **React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Recharts + KaTeX + SQLite-Wasm (`sql.js`)**:
- **Editorial Visual Identity & Theme System**: Light (Warm Alabaster) & Dark (Obsidian Slate) themes with a single toggle cycling through 5 sequential subtle transition effects (`Radial Iris`, `Editorial Crossfade`, `Top Curtain`, `Horizon Sweep`, `Soft Dissolve`), respecting `prefers-reduced-motion`.
- **Global Command Search (`⌘K` / `Ctrl+K`)**: Instant search across all 60 lessons, 6 studios, and 8 cataloged datasets.
- **Landing Page (`/`)**: 5 editorial sections including a live interactive Mean vs. Median Outlier Trap experiment, semantic pipeline diagram, 6-studio showcase, BazaarPulse cast, and verified research metrics.
- **Curriculum & Learning Studio (`/curriculum`, `/lesson/:id`)**: All 12 modules / 60 lessons with KaTeX math, tables, code blocks, Mermaid diagram specs, progressive disclosure section tabs, Focus Mode, personal notes, bookmarks, and DAG prerequisite links.
- **6 Interactive Studios (`/studios`)**:
  1. **Math & Statistics Lab**: Central Limit Theorem simulator, Bayes Base-Rate calculator, Two-Proportion A/B Test & p-value calculator, OLS Regression & High-Leverage Outlier playground.
  2. **Spreadsheet Studio**: Editable BazaarPulse `Raw_Orders`, `Product_Catalog`, and `KPI_Summary` with live `INDEX/MATCH`, `IF`, `COUNTIFS`, `SUMIFS`, `IFERROR` recalculation + downloadable `.xlsx`.
  3. **SQL Laboratory (Live SQLite-Wasm)**: Real in-browser `sql.js` database seeded with `schema_and_seed.sql` + all 7 verified `analytical_queries.sql` templates.
  4. **Python Analytics Studio**: Visual step-by-step Pandas & Polars DataFrame transformation pipeline.
  5. **Data Cleaning & EDA Lab**: Interactive rules on `bazaarpulse_orders_raw.csv` (dedup, city normalization, B2B outlier filter, MNAR missing rating bias warning).
  6. **Visualization & BI Studio**: Interactive Y-axis truncation honesty lab, Power BI / DAX slicer simulator, and verified research figures (`fig1` & `fig2`).
- **Virtual Analyst Workplace (`/workplace`)**: BazaarPulse Commerce stakeholder tickets, dataset downloads, and BI Dashboard Spec.
- **Comics, Characters & Analogies (`/stories`)**: 6 visual multi-panel comic storyboards, Character Bible, and 12 Visual Analogies with Limits.
- **Assessment & Interview Centre (`/assessments`)**: Interactive 36-question MCQ Bank with instant grading & 4 per-option rationales, Diagnostic Assessment, Case & SQL Interviews, and Solved Practical Exercises.
- **Portfolio Project Centre (`/portfolio`)**: 6 end-to-end portfolio projects with persistent milestone tracking + Career Role Pathways.
- **Personalized Learning Dashboard (`/dashboard`)**: 100% authentic local progress tracking, DAG-aware recommended next lessons, and JSON Export/Import.
- **Reference Library (`/reference`)**: Dataset Catalog with CSV downloads, Analytics Glossary, 18 Verified Primary Sources, and Quality Audit Report.

## Build & Verification Status
- `python3 scripts/compile_research_content.py`: **PASS**
- `cd web && npm run build` (`tsc -b && vite build`): **PASS** (0 errors)
- Live dev server on `0.0.0.0:5173`: **RUNNING**
