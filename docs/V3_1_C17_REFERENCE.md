# C17 — completed V3.1 reference task

C17 keeps the approved Signal Field opening, reading toolbar and focus mode. This task adds below-the-fold visual lessons rather than replacing the theory. All 11 canonical sections, practice and solutions, references, direct section links and the existing original Mermaid ERD remain present. The ERD is behind an explicit original-diagram disclosure; the relationship explorer is the main visual explanation. The site header now scrolls away on the reader so it cannot cover a section heading; Focus retains one toolbar and anchor spacing.

## What is verified

- [Relationship explorer, mobile](visual-v3/v31-c17/schema-390.jpg) · [desktop](visual-v3/v31-c17/schema-1440.jpg): inspect table fields, types, PK/FK, allowed cardinalities and one-to-many relationships (including the category self-reference). `app_events` has no declared FK; no relationship was invented. Data comes from SQLite `pragma_table_info` and `pragma_foreign_key_list` on the shipped database. The app does not start SQLite simply to read the lesson.
- [SQL trace, desktop](visual-v3/v31-c17/sql-1440.jpg) · [mobile](visual-v3/v31-c17/sql-390.jpg): `FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT`, with **8 → 7 → 4 → 2 → 2 → 2 → 1** rows and a change from four columns to two at grouping. Verified result: **Mumbai, 3 delivered orders**. The generator independently compares its final step with the exact plain SQL query. The grouped stage is shown as a group summary; displayed pre-sort order is not a SQL ordering promise.
- [Normal forms](visual-v3/v31-c17/normal-forms-390.jpg) and [illustrated workplace](visual-v3/v31-c17/workplace-1440.jpg): the authored SQLite design is distinguished from simplified teaching examples. The staged projection shows an atomic line grain, removal of partial dependency, and removal of transitive dependency. Mira and Dev explain update, insertion and deletion anomalies. The normalized-address exhibit animates the join link and announces the propagation result; the orders themselves are not updated.
- The workload comparison distinguishes a transactional chain from a fact table and dimensions. The price scene uses shipped order-line `540` and product list price `600`; a simulated list price of `700` does not rewrite the historical paid amount.
- C17's authored Markdown says **50 minutes**. V2 displayed **45** because the early manifest generator assigned 45 minutes to beginner lessons and the web compiler copied that planning estimate. The C17 index now agrees with the lesson, and the compiler prefers an authored minute estimate when present. No wholesale curriculum regeneration was run. Duplicate rendered “Learning Outcomes” and duplicate question prefixes were removed without changing canonical content.

`python scripts/generate_c17_fixture.py --check` verifies both generated fixtures, database SHA, relationship constraints, the SQL result and the historical price. `npm run verify` and the production build passed. [Browser evidence](visual-v3/v31-c17/browser.json): five widths × three themes, stable focus and visible section anchors, seven selectable SQL steps, schema/field inspection, prices and anomalies; three mobile axe scans with the scenes expanded found no violations. The original Mermaid diagram rendered when explicitly opened. Captures were inspected after fixing sticky-header overlap in scene screenshots and replacing the cramped mobile schema diagram with a two-column layout. These are C17 results, not release or full-site findings.

## Rechecking initial paint

Six cold samples per build, interleaved and rotated, 390×844, Chromium, 4× CPU, reduced motion, no network shaping, 1.6 s post-heading observation. [Eager draft](visual-v3/v31-c17/performance-eager-scenes.json) showed higher blocking, so optional scenes now load only when opened. [Final repeated run](visual-v3/v31-c17/performance.json):

| Build | Median LCP (range), ms | Median observed blocking, ms | CLS | Initial encoded JS |
|---|---:|---:|---:|---:|
| RC4 | 984 (932–1,144) | 259 | 0 | 281,734 B |
| Approved V3 C17 | 974 (856–1,120) | 255.5 | 0 | 285,927 B |
| V3.1 C17 | 1,020 (912–1,248) | 237.5 | 0 | 286,510 B |

The original 880→1,012 ms difference did not repeat at that magnitude; ranges overlap. V3.1 still has a modestly higher median LCP in this sample, so this is not evidence of exact parity or field performance. Optional schema/SQL and scene bundles and SQLite WASM are absent from initial requests. Observed blocking is a long-task proxy, not Lighthouse TBT.
