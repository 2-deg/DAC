# V2 release review — development branch

## Visual evidence and remaining craft work

| Area | Before | V2 rendered evidence | Review |
|---|---|---|---|
| Landing | [Desktop baseline](visual-v2/baseline-1440.jpg) · [mobile baseline](visual-v2/baseline-390.jpg) | [Desktop](visual-v2/implementation/atlas-1440.jpg) · [mobile](visual-v2/implementation/atlas-390.jpg) | The particle field is the main teaching surface, not a decorative card. Discovery leads into the shared case rather than a disconnected list of links. |
| Curriculum and lessons | [Earlier mobile course shell](visual-v2/implementation/shell-390.jpg) | [Atlas desktop](visual-v2/implementation/knowledge-1440.jpg) · [mobile](visual-v2/implementation/knowledge-390.jpg) · [all 60 exhibits](LESSON_VISUAL_COVERAGE_V2.md) | Region selection and the case-file index organize reading. Exhibit depth varies: numerical lessons have working models; several engineering and governance lessons use lighter before/after explanations rather than custom illustration. Those later lessons are the best candidates for more visual depth. |
| Studios and workplace | Previous V1 workspaces used a shared telemetry wrapper | [Studio and case-desk captures](visual-v2/implementation/README.md) | Different compositions now make the primary analytical operation visible. Older secondary surfaces are still present inside some workspaces. |
| Assessments | Long list of questions and options | [Desktop](visual-v2/implementation/assessments-1440.jpg) · [mobile](visual-v2/implementation/assessments-390.jpg) | One question at a time and an explicit review mode. Mobile render exposed an oversized mode selector; replaced its button stack with a compact labeled select. |
| Portfolio and progress | Framed dossier list and summary KPI cards | [Portfolio desktop](visual-v2/implementation/portfolio-1440.jpg) · [mobile](visual-v2/implementation/portfolio-390.jpg) · [progress desktop](visual-v2/implementation/dashboard-1440.jpg) · [mobile](visual-v2/implementation/dashboard-390.jpg) | Portfolio separates shipment state from navigation and exposes deliverables. Progress links the regional trail to curriculum and preserves prerequisite-aware recommendations. |
| Stories and references | General-purpose collection pages | [Stories desktop](visual-v2/implementation/stories-1440.jpg) · [mobile](visual-v2/implementation/stories-390.jpg) · [archive desktop](visual-v2/implementation/reference-1440.jpg) · [mobile](visual-v2/implementation/reference-390.jpg) | Stories now open with an illustrated multi-perspective scene; the archive presents indexed collections and searchable records. Original storyboards and resource details remain. |

The before evidence is strongest for the homepage and curriculum. A complete parallel screenshot set of every V1 route was not taken. All screenshots here are local Chromium renders, not the protected production site.

## Functional evidence and release gates

- `npm run verify`: 60/60 lessons and Markdown/math fixtures passed. `npm --prefix web run build` succeeded, with a chunk-size warning. No quantified performance comparison is available yet.
- Lesson exhibit sweeps exercised each module at 390 and 1440 px, capturing the changed exhibit on each of the 60 lesson routes. See the separate [coverage matrix](LESSON_VISUAL_COVERAGE_V2.md) for per-lesson evidence.
- Focused browser scenarios exercised practice answers and navigation, dossier milestone toggling, the progress-to-curriculum link, the story perspective control, and reference search. Previous studio and workplace interaction evidence is preserved. This is not a full accessibility or persistence certification.
- The inherited assessment data has **54 interactive bank questions** (36 base + 18 additional), plus a separately presented 12-question diagnostic. No bank entries were removed. Do not report 66 interactive bank items.
- `scripts/verify_v2_matrix.cjs` targets 79 direct routes × 9 viewports × 3 themes (2,133 visits). It checks HTTP status, route heading, lesson exhibit presence, SQL initialization, theme application, browser errors, broken loaded images and document overflow. Its results must be evaluated separately from the visual review and from scenario-specific interactions.
- Production routing is not certified by local Vite fallback testing. No production deployment, PR, or merge was performed as part of this checkpoint.

**Continuation:** The first full matrix was started locally; the assessment mobile refinement rebuilt the preview during that run, so do not use it as the final release matrix even if it exits cleanly. Rerun on a fixed build. To parallelize in CI, set `V2_THEMES` and `V2_WIDTHS` per job, keep the full union of themes and widths, and upload distinct reports using `V2_MATRIX_REPORT`.
