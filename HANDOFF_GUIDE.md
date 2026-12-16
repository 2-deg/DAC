# Implementation Agent Handoff Guide (Gemini / Codex / Claude)

This repository (`DATA_ANALYTICS_UNIVERSE`) is an **implementation-ready educational content bundle** designed to be ingested directly into a static or interactive Data Analytics web platform (e.g., Next.js, Astro, Docusaurus, or custom React/Vite app).

## 1. Machine-Readable Entry Points
1. **`curriculum/curriculum_manifest.json`** — Authoritative list of all 12 Modules and 60 verified Core Lessons with stable IDs (`M01-C01-L01` to `M12-C60-L60`), prerequisites, study durations, levels, and relative file paths.
2. **`curriculum/prerequisite_dag.json`** — Verified acyclic graph (`60` nodes, `80` edges, topological sort included) ready for rendering interactive skill trees.
3. **`question_banks/master_mcq_bank.json`** — 36 structured original MCQs with per-option rationales (`A–D`) ready for quiz widgets (plus 12 diagnostic items in `question_banks/diagnostic_assessment.md`).
4. **`interactive_labs/interactive_lab_specifications.json`** — 8 full interactive component specs (`LAB-01` through `LAB-08`) with UI controls, state models, exact formulas, edge cases, ARIA accessibility specs, and mobile layouts.
5. **`storyboards/comic_and_doodle_storyboards.json`** — 6 multi-panel comic/stick-figure scripts ready for SVG/illustration rendering.
6. **`datasets/dataset_catalog.json`** — Full dataset registry with SHA-256 checksums, schemas, biases, and privacy clearances.
7. **`references/source_registry.json`** — 18 live-verified primary documentation URLs and licenses.

## 2. Design System Tokens
- Follow `characters/character_bible_and_story_arcs.md` and `diagrams/dau_semantic_pipeline.svg`:
  - Primary Accent: `#0EA5E9` (Light) / `#38BDF8` (Dark)
  - Raw Data: `#64748B` | Verified Result: `#10B981` | Warning/Trap: `#F59E0B` / `#EF4444`
  - Every chart and interactive lab MUST pair color with text/pattern encoding and include the provided alt text.

## 3. Recommended Phase-2 Content Expansion (Beyond Foundational Core)
- Expand each of the 60 chapters from 1 core canonical lesson to 4–6 granular sub-lessons to approach the 350+ lesson / 300k+ word long-term publishing target.
- Expand `master_mcq_bank.json` from 48 verified items to 10+ items per chapter (~600–3,000 items) while preserving the strict per-option rationale schema.
- Run Polars, DuckDB, Statsmodels, and Plotly snippets in a network-enabled CI container to upgrade illustrative snippets to live-tested status.
