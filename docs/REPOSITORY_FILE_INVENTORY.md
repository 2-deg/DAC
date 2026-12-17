# Repository File Inventory (Phase 0 Audit)

- **Audit Date:** 2026-12-16
- **Repository:** `2-deg/DAC` (`/home/user/DAC`)
- **Branch:** `arena/cb0aa1f4-dac`
- **Total Project-Owned Files Discovered:** `223`
- **Excluded Generated/Internal Directories:** `.git/`, `node_modules/`, `web/node_modules/`, `web/dist/`, `__pycache__/`, `.cache/`, `.playwright-cli/` (excluded because they are VCS internals, package manager caches, or reproducible build outputs).
- **Inaccessible Files:** `0`

## File Breakdown by Category
1. **Core Educational Lessons (60 files):** `L01_C01_*.md` through `L60_C60_*.md` (all 60 verified).
2. **Curriculum, Assessment & Research Artifacts (34 files):** `MASTER_CURRICULUM.md`, `MASTER_RESEARCH.md`, `curriculum_manifest.json`, `prerequisite_dag.json`, `prerequisite_dag.md`, `master_mcq_bank.json`, `master_mcq_bank.md`, `diagnostic_assessment.md`, `interactive_lab_specifications.json`, `interactive_lab_specifications.md`, `comic_and_doodle_storyboards.json`, `comic_and_doodle_storyboards.md`, `character_bible_and_story_arcs.md`, `dataset_catalog.json`, `dataset_catalog.md`, `source_registry.json`, `source_registry.md`, `glossary.md`, `role_pathways.md`, `portfolio_projects.md`, `practical_exercises.md`, `case_and_sql_interviews.md`, `virtual_workplace_tickets.md`, `visual_analogies_catalog.md`, `bazaarpulse_bi_dashboard_spec.md`, `cleaning_decision_log.json`, `content_schemas.json`, `coverage_matrix.csv`, plus 6 verification JSON/TXT files and 2 PNG figures.
3. **BazaarPulse Commerce Datasets & Executable Artifacts (14 files):** 7 CSV datasets (`bazaarpulse_*.csv`), `schema_and_seed.sql`, `analytical_queries.sql`, `bazaarpulse_analytics_demo.py`, `clean_bazaarpulse.py`, `sql/bazaarpulse.db`, `diagrams/dau_semantic_pipeline.svg`, `excel/workbooks/BazaarPulse_Excel_Practice.xlsx`.
4. **Content Generation & Verification Scripts (19 files):** `build_v1_*.py`–`build_v14_*.py`, `checkpoint_utils.py`, `run_v15_audit_and_package.py`, `scripts/compile_research_content.py`, `scripts/expand_universe_content.py`, `scripts/verify_all_60_lessons.mjs`.
5. **Documentation, Audits & Deployment Configs (17 files):** `README.md`, `web/README.md`, `DEPLOYMENT_GUIDE.md`, `AUDIT_REPORT.md`, `FINAL_AUDIT.md`, `DEVELOPMENT_PROGRESS.md`, `RESEARCH_PROGRESS.md`, `CHANGELOG.md`, `CONTINUATION_INSTRUCTIONS.md`, `HANDOFF_GUIDE.md`, `docs/*.md`, `package.json`, `.nvmrc`, `netlify.toml`, `vercel.json`, `render.yaml`, `.github/workflows/deploy-verify.yml`.
6. **Frontend Web Application (`web/`, 79 files):** React + TypeScript + Vite + Tailwind CSS v4 SPA (`web/src/App.tsx`, `web/src/index.css`, 10 pages in `web/src/pages/`, 13 components in `web/src/components/`, 6 studios in `web/src/studios/`, 2 contexts in `web/src/context/`, compiled JSON data in `web/src/data/`, and static assets in `web/public/`).

## Verified Educational Content Baseline
- **Lessons:** 60 canonical lessons (`M01`–`M12`, `L01_C01`–`L60_C60`)
- **Interactive Studios:** 6 specialized studios (Spreadsheet, SQL, Python/Data Cleaning, Statistics & A/B, Chart & BI, Executive Memo/Workplace)
- **MCQ Bank:** 66 total questions (54 in `master_mcq_bank.json` + 12 diagnostic items)
- **Industry Case Studies:** 12 case studies
- **Portfolio Project Briefs:** 6 briefs
- **BazaarPulse Commerce Datasets:** 7 CSVs + SQLite database (`sql/bazaarpulse.db`) + Excel workbook (`BazaarPulse_Excel_Practice.xlsx`)
