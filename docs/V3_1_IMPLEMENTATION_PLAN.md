# V3.1 execution plan and persistent queue

Baseline: `baac13d` and `82ee2c8`. Signal Field and the compact C17 reader are approved. Keep the assigned development branch and prior commits; do not merge or modify deployment access. V3.1 supersedes obsolete visual prescriptions only, not accessibility, security, correctness, performance or regression gates.

**Workflow:** inspect the source lesson, existing exhibit, dependencies and prior screenshots; implement one pedagogically meaningful task at a time; test, render, inspect, document and commit. Then advance without asking for routine approval. Track implementation, functional verification and rendered inspection separately. No queued lesson is complete merely because it inherits CSS.

| Phase | Task | Status |
|---|---|---|
| 1 | Composable learning scene primitives: SVG/illustration, accessible tables, step sequencing and motion; no mandatory presentation template | Implemented; exercised during C17 integration |
| 2 | Complete C17: generated schema map, verified SQL stages, normal forms and grain, anomalies, transactional snapshots and analytical schemas, original workplace story, metadata and heading cleanup | Implemented / Tested / Rendered |
| 3 | Individually migrate the remaining lessons in curriculum order; audit each visual explanation and its correctness | Queued |
| 4 | Specialized environments for all six studios, preserving engine interactions | Queued |
| 5 | Internal applications and global navigation/search | Queued |
| 6 | Signal Field homepage refinement | Queued |
| 7 | Fresh immutable release verification, repeatable performance comparison, 320–1920 px, three themes, reduced motion, artifacts and deployment compatibility | Queued |

[Visual architecture](V3_1_VISUAL_ARCHITECTURE.md) records the composable primitives.

## Current inspection

C17 currently uses an illustrative address change, static authored Mermaid ERD, and a text-only SQL logical-order explorer. The shipped `web/public/assets/bazaarpulse.db` includes the five related operational tables and an `app_events` table with no declared FK. C17 Markdown explicitly estimates **50 minutes**; the curriculum projection has **45**. Prefer author metadata and verify the generator before addressing other lessons. Preserve the Markdown, anchors, SQLite engine and drafts. A generated, independently rerunnable SQLite fixture avoids fetching or starting WASM in the reader.

## Lesson-by-lesson queue

| Lesson | Subject | Implementation / tests / render |
|---|---|---|
| M01-C01-L01 | Data Types, Measurement Scales & Representation | Implemented / Tested / Rendered ([evidence](V3_1_C01_MIGRATION.md)) |
| M01-C02-L02 | Data Lifecycle, Sampling Frames & Quality Dimensions | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c02/)) |
| M01-C03-L03 | Ratios, Percentages, Weighted Averages & Denominator Traps | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c03/)) |
| M01-C04-L04 | Algebra, Functions, Growth Rates & Logarithms for Analysts | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c04/)) |
| M01-C05-L05 | Vectors, Matrices, Calculus & Optimization Intuition | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c05/)) |
| M02-C06-L06 | Descriptive Statistics, Shape & Probability Distributions | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c06/)) |
| M02-C07-L07 | Conditional Probability, Bayes' Theorem & Base-Rate Fallacies | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c07/)) |
| M02-C08-L08 | Random Variables, Expectation, Variance & Covariance | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c08/)) |
| M02-C09-L09 | Sampling Distributions, Central Limit Theorem & Confidence Intervals | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c09/)) |
| M02-C10-L10 | Hypothesis Testing, p-Values, Effect Sizes, Power & Multiple Comparisons | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c10/)) |
| M02-C11-L11 | Nonparametric Tests, Correlation, Confounding & Simpson's Paradox | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c11/)) |
| M03-C12-L12 | Spreadsheet Architecture, Cell References & Data Type Hygiene | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c12/)) |
| M03-C13-L13 | Text, Date, Logical & Conditional Aggregation (SUMIFS/COUNTIFS) | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c13/)) |
| M03-C14-L14 | Lookup Mastery: VLOOKUP, INDEX-MATCH & XLOOKUP | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c14/)) |
| M03-C15-L15 | Dynamic Arrays (FILTER, SORT, UNIQUE, LET) & Spilled Ranges | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c15/)) |
| M03-C16-L16 | Pivot Tables, Power Query, Auditing & Executive Dashboards | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c16/)) |
| M04-C17-L17 | Relational Modeling, Primary/Foreign Keys & Normalization | Implemented / Tested / Rendered ([reference](V3_1_C17_REFERENCE.md)) |
| M04-C18-L18 | SELECT, Filtering, NULL & Three-Valued Logic | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c18/)) |
| M04-C19-L19 | Aggregation, GROUP BY, HAVING & Multi-Table Joins | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c19/)) |
| M04-C20-L20 | Subqueries, CTEs & Recursive CTEs | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c20/)) |
| M04-C21-L21 | Window Functions: Ranking, Running Totals & Moving Averages | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c21/)) |
| M04-C22-L22 | Analytical SQL Patterns: Cohorts, Funnels, Retention & Query Plans | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c22/)) |
| M05-C23-L23 | Python Fundamentals, Collections, Files & Environments | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c23/)) |
| M05-C24-L24 | NumPy Arrays, Vectorization & Broadcasting | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c24/)) |
| M05-C25-L25 | Pandas Core: Indexing, Selection, Filtering & Method Chaining | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c25/)) |
| M05-C26-L26 | Pandas GroupBy, Joins, Reshaping & Time-Series Analysis | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c26/)) |
| M05-C27-L27 | Polars, SciPy, Statsmodels & Tool Selection (SQL vs Excel vs Python) | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c27/)) |
| M06-C28-L28 | Systematic Data Profiling & Missingness Mechanisms (MCAR/MAR/MNAR) | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c28/)) |
| M06-C29-L29 | Deduplication, Unit Harmonization, Dates & Schema Drift | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c29/)) |
| M06-C30-L30 | Outliers, Join Explosions, Data Leakage & Validation Contracts | Implemented / Tested / Rendered ([evidence](visual-v3/v31-c30/)) |
| M06-C31-L31 | Structured Exploratory Data Analysis (EDA) & Decision Logs | Pending / Pending / Pending |
| M07-C32-L32 | Visual Perception, Preattentive Attributes & Chart Selection | Pending / Pending / Pending |
| M07-C33-L33 | Visualizing Distributions, Comparisons, Relationships & Time Series | Pending / Pending / Pending |
| M07-C34-L34 | Matplotlib, Seaborn & Plotly: Production-Grade Code Patterns | Pending / Pending / Pending |
| M07-C35-L35 | Uncertainty, Accessibility, Misleading Charts & Executive Narrative | Pending / Pending / Pending |
| M08-C36-L36 | Dimensional Modeling: Fact Tables, Dimension Tables & Star Schemas | Pending / Pending / Pending |
| M08-C37-L37 | Power BI Semantic Models, Filter Context & DAX Fundamentals | Pending / Pending / Pending |
| M08-C38-L38 | Measures vs Calculated Columns, Time Intelligence & Power Query | Pending / Pending / Pending |
| M08-C39-L39 | Tableau Calculated Fields, Table Calcs & LOD Expressions | Pending / Pending / Pending |
| M08-C40-L40 | Dashboard Interaction, Refresh, Row-Level Security & BI Governance | Pending / Pending / Pending |
| M09-C41-L41 | KPI Trees, Metric Architecture & Unit Economics (CAC, LTV, Margin) | Pending / Pending / Pending |
| M09-C42-L42 | Product, Marketing & Growth Analytics: Funnels, Cohorts & Churn | Pending / Pending / Pending |
| M09-C43-L43 | Retail, Operations & Supply Chain Analytics: Inventory & Demand | Pending / Pending / Pending |
| M09-C44-L44 | Finance, Healthcare, HR & Public-Sector Analytics (India & Global) | Pending / Pending / Pending |
| M09-C45-L45 | Stakeholder Management, Ambiguous Briefs & Real-World Industry Practices | Pending / Pending / Pending |
| M10-C46-L46 | Linear & Logistic Regression for Analysts: Diagnostics & Inference | Pending / Pending / Pending |
| M10-C47-L47 | Time-Series Decomposition, Seasonality & Practical Forecasting | Pending / Pending / Pending |
| M10-C48-L48 | Customer Segmentation, Clustering (RFM/K-Means) & Anomaly Detection | Pending / Pending / Pending |
| M10-C49-L49 | A/B Testing at Scale: Power, SRM, Peeking & CUPED | Pending / Pending / Pending |
| M10-C50-L50 | Causal Inference Foundations (DiD, Matching, IV) & Model Evaluation | Pending / Pending / Pending |
| M11-C51-L51 | Data Formats (CSV, JSON, Parquet) & REST APIs for Analysts | Pending / Pending / Pending |
| M11-C52-L52 | ETL vs ELT, Warehouses, Data Lakes & Lakehouses | Pending / Pending / Pending |
| M11-C53-L53 | Pipelines, Orchestration & dbt Transformation Concepts | Pending / Pending / Pending |
| M11-C54-L54 | Git, Reproducibility, Cloud Cost & Vendor Lock-In | Pending / Pending / Pending |
| M12-C55-L55 | Data Governance, Access Control, Lineage & Quality SLAs | Pending / Pending / Pending |
| M12-C56-L56 | Privacy, Anonymization, Security & Regulatory Compliance (DPDP/GDPR) | Pending / Pending / Pending |
| M12-C57-L57 | AI-Assisted SQL, Analysis & Reporting with Human Verification | Pending / Pending / Pending |
| M12-C58-L58 | Hallucination Audits, Prompt-Injection Defense & Safe AI Workflows | Pending / Pending / Pending |
| M12-C59-L59 | Portfolio Craft, Executive Communication & Analyst Case Interviews | Pending / Pending / Pending |
| M12-C60-L60 | Capstone Synthesis: Operating as a Full-Stack Senior Data Analyst | Pending / Pending / Pending |

## Studio and application queue

| Destination | Scope | Implementation / tests / render |
|---|---|---|
| /studios?tab=math-stats | Scientific experiments | Pending / Pending / Pending |
| /studios?tab=spreadsheet | Workbook workspace | Pending / Pending / Pending |
| /studios?tab=sql | Database and query environment | Pending / Pending / Pending |
| /studios?tab=python | Notebook-inspired DataFrames | Pending / Pending / Pending |
| /studios?tab=cleaning-eda | Data investigation | Pending / Pending / Pending |
| /studios?tab=viz-bi | Visualization and BI design | Pending / Pending / Pending |
| /curriculum | Curriculum and knowledge atlas | Pending / Pending / Pending |
| /workplace | Workplace and cases | Pending / Pending / Pending |
| /assessments | Assessments and MCQ bank | Pending / Pending / Pending |
| /portfolio | Portfolio briefs | Pending / Pending / Pending |
| /dashboard | Progress and notes | Pending / Pending / Pending |
| /stories | Educational stories | Pending / Pending / Pending |
| /reference | References and datasets | Pending / Pending / Pending |
| Global shell | Search and navigation | Pending / Pending / Pending |
| / | Signal Field refinement | Pending / Pending / Pending |

### Completed — C01: measurement scales and representation

Inspect the full C01 lesson and its Foundation, scales inspector and measurement decision tree interactions. Reuse the V3 reader shell, with a subject-specific instrument: classify fields, compare permissible operations, show Celsius/Kelvin conversion and expose distributions hidden by an identical mean. Keep the original theory and original interactive controls available. The authored 45-minute estimate agrees with its index.

### Completed — C02: lifecycle, sampling and quality

C02’s existing Foundation exhibit distinguishes target, frame and analyzed rows. Build a sampling scene that keeps coverage and nonresponse distinct, ties the 60/40 NPS calculation to the original worked example, and gives learners an inspectable lifecycle and quality audit. Retain the original 11 sections, diagram and solutions; label any simulated data explicitly.

C02 preserves all 11 sections and original diagram and extends the existing target/frame/sample interaction. Browser evidence covers nine width/theme combinations, keyboard interaction, +18 population NPS, lifecycle and quality checks, with zero axe violations in three expanded mobile scans. The mobile exhibit was visually inspected.

### Completed — C03: denominator traps

Compare one vote per order and per city with visible counts, then isolate changes of units/base in percentage points, margin versus markup, and equal-distance speeds. Keep the canonical lesson; add a clarification that weighted and unweighted means can also coincide by cancellation for three or more groups.

C03 verified at 320/390/1440 × three themes. The keyboard-driven bars distinguish the 81% city benchmark from the 90% order rate; the other scenes verify change units, 20% margin, and 24 km/h. Mobile capture inspected; expanded axe scans found zero violations. Repaired damaged TeX commands encountered during the audit and regenerated C03 prose only.

### Completed — C04: growth and logarithms

Build a growth chart with linear versus compound paths, a log-scale view and the GMV/CAGR worked case. Then visualize break-even and elasticity; repair C04’s malformed approximation commands and explicitly distinguish exact ratios from small-change approximations.

C04 verified at three widths and in three themes: ₹219.7 Cr at 30% compound growth, linear/log toggle, 5,000 order break-even and the exact elasticity ratio. Mobile plot inspected; no axe violations or KaTeX errors in the targeted checks. Canonical formula escape defects were repaired.

### Completed — C05: optimization and vectors

Enhance the existing fee slider into a profit and marginal-slope plot, add constraints and a vendor dot product. Preserve the 11 original sections and run the M01 reader regression after completion.

C05 passed nine width/theme cells, three expanded mobile axe scans, exact ₹22,500 peak and 83.0 dot product, and the mobile profit chart was inspected. Repaired canonical TeX escapes. M01 regression passed across all five canonical section deep links, all 11 sections per lesson, solution reveal, persisted completion, and no mobile page overflow; repository content verification passed.

### Completed — C06: descriptive statistics

Inspect C06 and the existing statistics exhibit. Build an interactive sample comparison that isolates outlier effects and preserves the worked calculations and original activities. Use the original authored values where available; label new simulations. Continue through M02, then run its module regression.

C06: nine viewport/theme cells, baseline quantities cross-checked independently, sample editing and reset, model picker and original whale-order explorer verified; three mobile axe scans clean. Mobile histogram/box plot and readouts inspected.

### Completed — C07: conditional probability

Use the authored 10,000-order scenario to compare the fraud and flagged denominators, with adjustable base rate and an auditable frequency table.

C07 passed nine viewport/theme cells, keyboard conditioning, 15.38% versus 90%, the zero-denominator edge case, and three clean mobile axe scans. Mobile visual inspected; the frequency table scrolls in its labelled region.

### Completed — C08: random variables, expectation and covariance

Use the authored on-time guarantee to compare expected refund, revenue after refund, and variance. Then compare the spread of combined payoffs under different covariance assumptions while holding the marginal distributions fixed. Preserve existing theory and the original explorer.

C08: editable late chance, fee and refund; feasible two-order joint probabilities, covariance and risk; independent versus shared-shock daily SD. Nine browser cells and three clean mobile axe scans. Mobile probability chart and payoffs inspected.

### Completed — C09: sampling distributions and confidence intervals

Contrast individual exponential waits and averages of repeated samples with a shared time axis, reproducible draws and a theoretical standard error. Then stage the authored warehouse basket interval without treating the fixed parameter as random.

C09: 600 reproducible draws, sample-size and histogram toggles, theoretical SE and the authored 95% interval. Nine viewport/theme cells verified, three mobile axe scans clean, mobile plot inspected.

### Completed — C10: hypothesis testing

Inspect the authored hypothesis test and worked decision. Build an interactive exhibit that separates the observed statistic, null distribution, p-value, practical impact and uncertainty. Then run M02 module regression across C06–C10.

C10 uses a Welch t distribution for the synthetic checkout scenario and a distinct known-SD normal model for power. Nine width/theme cells and three clean mobile axe scans; mobile rendering inspected. Baseline t = 2.222 and p = 0.0268 match the authored values; one-sided tails, simulated rejection counts, ROI and feedback verified. C06–C10 requested regression passed: deep links, 11 sections, practice solutions and persisted completion. M02 also contains C11; run a final M02 sweep after C11.

### Completed — C11: confounding and Simpson’s paradox

Reconstruct the fleet and weather counts, compare aggregate and stratified rates, and allow standardization to a shared weather mix. Add an independent rank/correlation comparison and keep authored nonparametric practice.

C11: authored overall and stratified counts, editable common weather weights and rank correlation verified across nine viewport/theme cells; three mobile axe scans clean. Mobile composition inspected. Final M02 regression passed 6/6 canonical section deep links, solutions, completion persistence, and mobile overflow. Production build and content verification passed.

### Completed — C12: spreadsheet architecture and reference hygiene

Open M03 with a real grid-based fill experiment using the authored formula examples. Explain raw/model/output separation and diagnose type/locale pitfalls without pretending the teaching grid is the full spreadsheet engine. Keep workbook resources, the existing lab handoff and original lesson intact.

C12: authored fill formula and four reference modes, editable arithmetic grid, traced recalculation and error cases. Workbook tab names and formula examples checked directly against shipped XLSX XML. Nine browser cells and three clean mobile axe scans; mobile grid inspected. Teaching subset is explicitly not Excel.

### Completed — C13: text, dates and conditional aggregation

Extract the actual eight workbook orders, reconstruct revenue from the shipped formula and catalog, and make city/status criteria visibly include or exclude rows. Preserve formula examples and add cleaning/date walkthroughs using clearly labelled illustrative inputs.

C13: regenerated eight order records from shipped XLSX XML with exact integer paise, verified ₹6,145 Mumbai and ₹10,855 overall. Nine criteria/empty-group browser cells and three clean mobile axe scans; mobile table inspected in its scroll region.

### Completed — C14: lookup mastery

Read the actual Product_Catalog and expose how a key resolves to a matching row and return column. Separate exact matching from approximate brackets; demonstrate unsorted failure only with a clearly labelled reordered example, since shipped SKUs are sorted. Add leftward/duplicate or two-axis lookup behavior where appropriate.

C14: verified shipped catalog fixture and actual order–SKU links. Nine browser cells exercised repaired ₹800 return, missing/zero/blank, reverse search, brackets, matrix lookup and enrichment; three clean axe scans. Mobile audit inspected.

### Completed — C15: dynamic arrays and spills

Use the eight shipped order rows to expose FILTER, SORT and UNIQUE, then show editable spill obstructions and the effect of LET. Preserve the original Excel lesson and source workbook.

C15: prescribed Mumbai rank order (₹3,040, ₹2,025, ₹1,080), FILTER ordering, UNIQUE, empty fallback, J3 obstruction recovery and LET zero-revenue handling verified in nine browser cells. Three mobile axe scans clean; mobile workbench inspected.

### Completed — C16: pivots, Power Query and reconciliation

Build a pivot field assignment interaction (keyboard/touch alternative to drag), using the shipped order fixture for real group totals and weighted AOV. Add a clearly labelled wide-to-long transformation and audit check, then run the M03 module regression across C12–C16.

C16: workbook pivot with drag and native field placement, five aggregations, selectable lineage and weighted AOV; unpivot/pivot-back checks; and audit defects. Nine cells, three desktop drag runs, three clean mobile axe scans, mobile visual inspected. M03 regression passed 30 reader cells plus byte-identical workbook download. C17 schema and SQL trace smoke and fixture checks passed without reimplementation.

### Completed — C18: SQL filtering and three-valued logic

Use immutable SQLite query snapshots for the coupon workplace question. Show row-by-row TRUE/FALSE/UNKNOWN, the WHERE survivor set, NULL-safe alternatives and dialect boundaries. Preserve the original NULL logic lab and authored examples.

C18: SQLite fixture verifies five real predicates, TRUE/FALSE/UNKNOWN and WHERE survivor counts 1/4/5/5/1, plus COUNT 8 vs 4. Nine browser cells, three mobile axe scans clean, original NULL lab retained and mobile visual inspected.

### Completed — C19: SQL joins and cardinality

Inspect the authored join cases and build an SQLite-backed trace showing which input keys match, when rows are duplicated or retained with NULLs, and why counting at the wrong grain inflates totals. Keep C17 and C18 unchanged unless regression fixes are necessary.

C19: reproducible SQLite join and group snapshots, illustrated two-child fanout, ON/WHERE, anti-join, composite and NULL conditions, self-join, conditional counts and group lineage. Nine browser cells and three clean mobile axe scans; mobile audit inspected.

### Completed — C20: subqueries and recursive CTEs

Use the shipped category adjacency list to step through verified recursive frontiers, compare equivalent subquery and CTE stages, and distinguish logical stages from query plans.

C20: actual SQLite category tree and equivalent CTE/correlated-subquery results. Nine browser cells, three clean mobile axe scans and inspected mobile tree. Guards and logical-versus-physical distinction documented.

### Completed — C21: SQL window functions

Use shipped delivered orders and item revenue to trace partitions, running totals, LAG and frames. Use labelled ties to compare ROW_NUMBER, RANK and DENSE_RANK where the shipped sample does not produce the desired peer group. Verify outputs in SQLite.

C21: SQLite-verified ledger frames, rank variants and peer demonstrations. Nine browser cells, three clean mobile axe scans and mobile visual inspection.

### Completed — C22: cohorts, funnels and physical plans

Use authored cohort/funnel queries and the shipped SQLite index, contrast descriptive reach with ordered funnel conversion, then run M04 regression including database bytes and SQL lab execution.

C22: actual cohorts, session-ordered funnel, and captured SQLite index plan comparisons. Nine viewport/theme cells and three clean mobile axe scans; inspected mobile rendering. The reader now selects practice/revision components by authored headings so C22’s ten sections retain solution reveal. M04 regression passed 36 browser reader cells, all C17–C22 fixture checks, byte-identical SQLite download, and SQL-WASM order count 8. Production build and 60-lesson content checks passed.

### Completed — C23: Python data structures and analytical primitives

Inspect the authored Python lesson and existing notebook handoff. Build a subject-specific view of data structure behavior and its workplace tradeoffs, with the original examples and solutions retained. Start the M05 module queue.

C23: fixed CPython execution, exception and output snapshots; alias, shallow and deep-copy identity; illustrative pinned environments. Existing Python studio remains a guided simulation, with no runtime added. Nine browser cells, three clean mobile axe scans and inspected mobile trace. Fixture regeneration verified.

### Completed — C24: NumPy broadcasting and vectorization

Use an authored or workbook-backed numeric matrix to visualize broadcasting, shape errors, masking and axis reductions. Verify fixed results using NumPy without introducing a browser runtime.

C24: genuine NumPy 2.3.5 fixtures from the workbook projection with a labelled pad, broadcast shapes, cell lineage, masks, axes, reshape, views and NaN. Nine browser cells and three clean mobile axe scans after fixing label-in-name mismatches; mobile visual inspected.

### Completed — C25: pandas selection and cleaning

Inspect the authored DataFrame example and choose workbook-backed rows where applicable. Build an inspectable selection and cleaning trace, distinguishing labels from positions and unknown values from zero. Verify bounded results in pandas offline; preserve the studio handoff and original theory.

C25: Python 3.11.2/pandas 2.3.3 with Copy-on-Write verified shape/dtype, scalar/Series/DataFrame indexing, duplicate and reordered labels, nullable and misaligned masks, and seven-order ₹10,855 pipeline. Nine browser cells, three clean mobile axe scans and inspected mobile display.

### Completed — C26: pandas grouping, merging, reshaping and time

Build merge validation and group lineage on the shared workbook catalog/orders, along with rollups, reshaping and sparse time-series comparisons.

C26: pandas-verified workbook joins (merge validation and missing-key behavior), group lineage, pivot/melt, rolling/shift and daily resample. Nine width/theme cells and three clean mobile axe scans; inspected mobile merge audit.

### Completed — C27: Polars, DuckDB and performance

Read the authored engine-comparison lesson. Build a validated pipeline that compares eager and lazy query behavior without inventing timings, plus projection/filter pushdown where observable. Preserve all authored scripts and studio handoffs.

C27 verified offline with Python 3.11.2, Polars 1.35.2, pandas 2.3.3, NumPy 2.3.5, SciPy 1.16.3 and Statsmodels 0.14.5. Actual pushdown plans, streaming/eager/lazy reconciliation and SciPy/OLS states checked. Nine browser cells and three clean mobile axe scans. M05 regression: 30 reader checks, completion persistence, byte-identical CSV, Python Studio pandas/Polars guided views, all C23–C27 fixtures, production build and content verification.

### Completed — C28: profiling and missingness

Measure missing ratings and the delivery-time split directly from the raw CSV. Separate observable association from a missingness mechanism; contrast mean imputation and observed-only variation without rewriting authored theory.

C28: verified 512 as-shipped rows, 87 missing ratings (85 after exact deduplication), and 21/33 versus 66/479 missing at the 32-minute split. Compared observed-only and mean-filled variance while distinguishing association from missingness mechanism. Nine browser cells, three clean mobile axe scans and mobile rendering inspected.

### Completed — C29: deduplication, units, dates and schema drift

Inspect the authored keys and duplicate cases, use shipped raw rows where applicable, and build an auditable exact duplicate versus conflicting business-key decision trace. Label any additional simulated fuzzy cases.

C29: CPython 3.11.2 (`csv`, `Decimal`, `datetime`, `zoneinfo`) verified the bounded replay. The CSV has 512 → 501 rows after payload deduplication, 500 distinct orders in both, and a remaining conflicting date on BP-10006. A separate warehouse replay shows survivorship at transaction-line grain and preserves a quarantined conflict. The ledger is shared with the existing Cleaning & EDA Studio. Dates/units use verified replay; contract decisions and the report draft are teaching exercises, not a compliance engine. Nine viewport/theme cells, three clean mobile axe scans and Studio ledger interaction passed.

### Completed — C30: outliers, join explosions, leakage and validation contracts

Authored L30 reviewed. Verify the two corporate orders in the shipped clean CSV and quantify retain-versus-delete effects; build a point-in-time feature availability check and reuse the earlier fanout/validation primitives. Follow with M06 regression.

C30: clean CSV has 497 rows and ₹395,143.84; deleting the two flagged corporate orders removes ₹100,900.00. pandas linear quartiles give upper fence ₹1,232.06 (17 screened rows). The illustrative promotion lookup replays SQLite's 3→5 fanout and corrected 3→3 join; feature timestamps are independently evaluated by CPython. Nine viewport/theme cells and three clean mobile axe scans passed; mobile capture inspected.

### Next task — C31: structured EDA and decision logs

Authored L31 reviewed. Build a four-stage investigation with verified clean-CSV distributions, segment and time summaries, and a falsifiable decision log. The authored Android/UPI scenario requires event and outage telemetry not present in the clean CSV; do not claim verification from it. Then run the full M06 regression.
