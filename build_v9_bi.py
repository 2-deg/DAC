#!/usr/bin/env python3
"""Author V9 (M08: L36-L40) Business Intelligence lessons + BazaarPulse Dashboard & Semantic Model Spec."""
import json
from pathlib import Path

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
MANIFEST = json.loads((ROOT / "curriculum/curriculum_manifest.json").read_text(encoding="utf-8"))
LESSON_PATHS = {l["lesson_id"]: ROOT / l["file_path"] for l in MANIFEST["lessons"]}

LESSONS_V9 = {
"M08-C36-L36": """# M08-C36-L36: Dimensional Modeling: Fact Tables, Dimension Tables & Star Schemas

- **Level:** Intermediate | **Prerequisites:** `M04-C17-L17` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Classify model tables into **Fact Tables** (events/measurements) and **Dimension Tables** (descriptive attributes for filtering/grouping) (`SRC-011`).
  2. Design a Kimball **Star Schema** with surrogate keys, a dedicated `dim_date` table, and single-direction one-to-many (`1:*`) relationships.
  3. Distinguish Slowly Changing Dimensions (**SCD Type 1** overwrite vs. **SCD Type 2** historical row versioning) and Role-Playing Dimensions (`SRC-011`).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira connects Power BI directly to 11 normalized 3NF OLTP tables (`orders`, `order_items`, `products`, `subcategories`, `categories`, `brands`, ...). Every slicer click takes 14 seconds, and joining two fact tables (`fact_orders` and `fact_returns`) creates an ambiguous bi-directional filter loop that inflates revenue! Refactoring into a **Star Schema** cuts query time to 0.3 seconds and eliminates filter ambiguity.

## 2. Intuition First
- **Dimension tables** answer *Who, What, Where, When* — wide, descriptive, short row count (`dim_customer`, `dim_product`, `dim_date`, `dim_city`).
- **Fact tables** answer *How much, How many* — narrow, numeric, millions of rows (`fact_order_lines`: foreign keys + `qty`, `net_revenue_inr`, `cogs_inr`).
- In a **Star Schema**, every Dimension sits on the points of the star filtering the central Fact table in **one clean downward hop** (`SRC-011`).

## 3. Formal Design Rules (`SRC-011`)
1. **Define Explicit Grain First:** e.g., `fact_order_lines` = 1 row per order line item. Never mix order-header shipping fees with line-item rows without allocating or separating into `fact_orders`.
2. **Star vs. Snowflake:** Power BI's VertiPaq columnar engine compresses flat denormalized dimensions far better than multi-hop snowflake chains (`SRC-011`).
3. **Dedicated `dim_date` Table:** Always create a contiguous calendar table (no missing days) marked as the Date Table so Time Intelligence (`YTD`, `SAMEPERIODLASTYEAR`) works reliably.
4. **Slowly Changing Dimensions (`SRC-011`):**
   - **SCD Type 1:** Overwrite attribute in place (fixes typos; erases history).
   - **SCD Type 2:** Close old row (`effective_end_date`, `is_current = FALSE`) and insert a new surrogate-keyed row so historical sales stay tied to the customer's *original* city/tier!
5. **Role-Playing Dimensions (`SRC-011`):** When `fact_orders` has both `order_date_key` and `delivery_date_key`, either create an **active** relationship on `order_date_key` + **inactive** relationship on `delivery_date_key` (activated in DAX via `USERELATIONSHIP`), or duplicate `dim_date` with self-describing column names (`Ship Year`).

## 4. Worked Example: BazaarPulse Star Schema
- Central Fact: `fact_order_lines(order_line_key, order_date_key, delivery_date_key, customer_sk, product_sk, city_sk, qty, net_revenue_inr, cogs_inr)`
- Dimensions: `dim_date`, `dim_customer` (SCD Type 2 on `loyalty_tier`), `dim_product` (flattened SKU + Category + Brand), `dim_city` (City + Region + Hub Manager).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Star Schema:** Almost every Power BI, Tableau, Looker, and cloud warehouse analytical mart.
- **When NOT to use Star Schema:** High-concurrency transactional checkout apps (use 3NF OLTP to prevent update anomalies).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Turning on **Bi-Directional Cross-Filtering** everywhere to "make slicers work" — introduces ambiguous filter paths and severe VertiPaq performance degradation (`SRC-011`).
- **Misconception Check:** *Should you load raw Excel/CSV flat files with 80 repeated customer columns directly into Power BI without splitting into Facts & Dimensions?* → **No** — massive memory bloat, broken Time Intelligence, and fragile DAX.

## 7. Analogy & Its Limits
- **Analogy:** A Star Schema is a **hub-and-spoke airport network** — every city (dimension) flies nonstop in 1 hop to the central hub (fact table), rather than 4 layovers (snowflake).
- **Limit:** Multi-fact models (e.g., `fact_sales` + `fact_budget` at monthly grain) require **conformed dimensions** (`dim_date`, `dim_city`) shared cleanly across both facts ("Galaxy / Constellation Schema").

## 8. Visual Specification
```mermaid
erDiagram
  DIM_DATE ||--o{ FACT_ORDER_LINES : "1:* (order_date_key)"
  DIM_CUSTOMER ||--o{ FACT_ORDER_LINES : "1:* (customer_sk)"
  DIM_PRODUCT ||--o{ FACT_ORDER_LINES : "1:* (product_sk)"
  DIM_CITY ||--o{ FACT_ORDER_LINES : "1:* (city_sk)"
```
*Alt text:* Star schema diagram with four dimension tables (Date, Customer, Product, City) filtering a central Fact Order Lines table via one-to-many relationships.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Customer Priya upgrades from `Silver` to `Gold` tier on July 1. Finance wants Jan–Jun revenue reported under `Silver` and Jul–Dec under `Gold`. Which SCD type is required?
   - **Solution:** **SCD Type 2** (versioned rows with surrogate `customer_sk` and effective date ranges).
2. **Q2:** Why does Microsoft Learn recommend single-direction `1:*` relationships over bi-directional filtering (`SRC-011`)?
   - **Solution:** Single-direction filtering prevents ambiguous filter propagation loops across multi-fact models and executes significantly faster in VertiPaq.

## 10. Revision Summary & References
- Separate descriptive Dimensions from quantitative Facts, flatten into a Star Schema, include a contiguous `dim_date`, and use SCD Type 2 when historical attributes matter.
- **References:** `SRC-011` (Microsoft Learn: Understand Star Schema & Model Relationships in Power BI).
""",

"M08-C37-L37": """# M08-C37-L37: Power BI Semantic Models, Filter Context & DAX Fundamentals

- **Level:** Intermediate-Advanced | **Prerequisites:** `M08-C36-L36`, `M03-C16-L16` | **Estimated Study Time:** 65 minutes
- **Learning Outcomes:**
  1. Distinguish **Row Context** (iterating row-by-row) from **Filter Context** (the active set of filters from visuals, slicers, and `CALCULATE`).
  2. Write idiomatic DAX measures using `SUM`, `SUMX`, `DIVIDE`, `CALCULATE`, `ALL`/`REMOVEFILTERS`, `KEEPFILTERS`, and `VAR / RETURN`.
  3. Explain **Context Transition** (how `CALCULATE` converts an active Row Context into an equivalent Filter Context).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira writes a DAX measure `Revenue Share %` to show Mumbai's % of All-India revenue inside a city table. Her naive formula `[Total Revenue] / [Total Revenue]` returns `100%` on every row because the table's Filter Context filters both numerator and denominator to Mumbai! Wrapping the denominator in `CALCULATE([Total Revenue], REMOVEFILTERS(dim_city))` fixes it immediately.

## 2. Intuition First
DAX does not evaluate like Excel cell-by-cell. Every DAX measure runs inside an invisible **Filter Context** created by the visual's rows, columns, slicers, and page filters. `CALCULATE()` is the **only DAX function that can modify, add, or remove filters** before computing a measure!

## 3. Core DAX Patterns (`SRC-011`)
```dax
-- 1. Base Additive Measure
Total Revenue := SUM(fact_order_lines[net_revenue_inr])

-- 2. Safe Ratio Measure (never divide with '/'; DIVIDE handles zero safely)
Gross Margin % :=
VAR Rev = [Total Revenue]
VAR Cost = SUM(fact_order_lines[cogs_inr])
RETURN
    DIVIDE(Rev - Cost, Rev, BLANK())

-- 3. Modifying Filter Context (% of All Cities)
City Revenue Share % :=
VAR CityRev = [Total Revenue]
VAR AllCityRev = CALCULATE([Total Revenue], REMOVEFILTERS(dim_city))
RETURN
    DIVIDE(CityRev, AllCityRev)

-- 4. Activating an Inactive Role-Playing Relationship (SRC-011)
Revenue by Delivery Date :=
CALCULATE(
    [Total Revenue],
    USERELATIONSHIP(dim_date[date_key], fact_order_lines[delivery_date_key])
)
```
*Optimization Note (`SRC-011`):* Storing intermediate results in `VAR` evaluates each sub-expression **once** instead of repeating expensive scans, and improves readability dramatically.

## 4. Worked Example: Tracing Filter Context Step-by-Step
When a visual row shows `dim_city[city] = "Mumbai"` and slicer selects `dim_date[year] = 2026`:
1. Active Filter Context = `{dim_city[city]="Mumbai", dim_date[year]=2026}`.
2. `CityRev` evaluates under both filters → `₹6,145`.
3. `AllCityRev` runs `CALCULATE(..., REMOVEFILTERS(dim_city))` → keeps `year=2026`, clears `dim_city` → `₹10,855`.
4. `DIVIDE(6145, 10855)` → **`56.61%`**.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Import Mode vs. DirectQuery (`SRC-011`):** Default to **Import Mode** (VertiPaq in-memory compression delivers sub-second visuals). Use DirectQuery only when near-real-time latency or multi-terabyte scale prohibits import — and note that DirectQuery restricts some DAX/Power Query transformations.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Writing `CALCULATE([Rev], FILTER(fact_order_lines, fact_order_lines[city] = "Mumbai"))` — filtering an entire multi-million-row fact table instead of the tiny dimension column `dim_city[city] = "Mumbai"` destroys performance!
- **Misconception Check:** *Does `CALCULATE([Rev], dim_city[city] = "Mumbai")` intersect with an existing city slicer, or overwrite it?* → It **overwrites** any existing filter on `dim_city[city]` unless wrapped in `KEEPFILTERS(dim_city[city] = "Mumbai")`!

## 7. Analogy & Its Limits
- **Analogy:** Filter Context is a stack of colored glass lenses placed over your database; `CALCULATE` lets a single measure temporarily lift off one lens (`REMOVEFILTERS`) or swap in a new lens (`USERELATIONSHIP`) before measuring light.
- **Limit:** Context transition inside a `SUMX` iterator over 5 million rows can generate 5 million sub-queries if poorly written; profile with **Performance Analyzer** and **DAX Studio** (`SRC-011`).

## 8. Visual Specification
```mermaid
flowchart LR
  SLICER["Visual + Slicer Filters\n(Year=2026, City=Mumbai)"] --> FC["Initial Filter Context"]
  FC --> CALC["CALCULATE(\n  [Total Revenue],\n  REMOVEFILTERS(dim_city)\n)"]
  CALC --> NFC["Modified Context\n(Year=2026, All Cities)"]
  NFC --> OUT["Denominator = All-India 2026 Rev"]
```
*Alt text:* Diagram tracing how CALCULATE with REMOVEFILTERS clears the City filter while preserving the Year slicer to compute an All-India denominator.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why should you prefer `DIVIDE(a, b)` over `a / b` in DAX measures?
   - **Solution:** `DIVIDE` cleanly returns `BLANK()` (or an alternate value) when `b = 0`, preventing `Infinity`/`NaN` visuals and allowing Power BI to auto-suppress empty rows.
2. **Q2:** When do you need an iterator like `SUMX(fact_order_lines, fact_order_lines[qty] * fact_order_lines[unit_price])` instead of `SUM()`?
   - **Solution:** Whenever the row-level product (`qty * price`) is not pre-stored as a single physical column — `SUM()` takes only a single column, whereas `SUMX` iterates row-by-row and sums the expression.

## 10. Revision Summary & References
- Master Filter Context, use `VAR` and `DIVIDE`, filter Dimension columns (never Fact tables), and use `CALCULATE` + `REMOVEFILTERS` for ratios.
- **References:** `SRC-011` (Microsoft Learn: Model Relationships & Power BI Performance Best Practices).
""",

"M08-C38-L38": """# M08-C38-L38: Measures vs Calculated Columns, Time Intelligence & Power Query

- **Level:** Intermediate-Advanced | **Prerequisites:** `M08-C37-L37` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Decide cleanly when to create a **Measure** vs. a **Calculated Column** vs. a **Power Query / SQL Warehouse Column** (`SRC-011`).
  2. Implement standard Time Intelligence (`TOTALYTD`, `SAMEPERIODLASTYEAR`, `DATEADD`, rolling 28-day averages).
  3. Understand **Query Folding** in Power Query and why pushing transformations upstream to SQL improves refresh speed.

## 1. Motivating Problem (BazaarPulse Commerce)
A junior BI developer adds 12 DAX Calculated Columns (`Gross_Margin_Pct`, `Revenue_With_Tax`, `High_Value_Flag`) directly onto a 10-million-row `fact_order_lines` table. Model RAM balloons from 180 MB to 1.4 GB, refresh times triple, AND `Average of Gross_Margin_Pct` on the dashboard gives the wrong unweighted average! Moving static attributes to Power Query/SQL and ratios to **DAX Measures** shrinks the model by 75% and fixes the math.

## 2. Intuition First
- **Calculated Column:** Computed **once during data refresh**, stored physically in RAM for every single row (consumes memory; evaluated in **Row Context**).
- **Measure:** Computed **on the fly at query time**, consumes **zero physical RAM**, and adapts dynamically to every slicer (**Filter Context**).

## 3. Decision Matrix (`SRC-011`)
| Need | Best Layer | Why |
| :--- | :--- | :--- |
| Ratios, margins, %, YoY growth, KPIs | **DAX Measure** | Must aggregate numerators & denominators dynamically under active slicers |
| Slicer/Axis bucketing (`Order Size Tier: Small/Med/Large`) | **SQL Warehouse / Power Query** (preferred) or Calculated Column | Static per-row attribute needed on visual axis/slicer; upstream pushes work out of VertiPaq |
| Heavy joins, unpivoting, type cleaning | **SQL Warehouse / Power Query (with Query Folding)** | Clean data once upstream before loading into semantic model |

### Standard Time Intelligence DAX
```dax
Revenue YTD := TOTALYTD([Total Revenue], dim_date[date])
Revenue PY  := CALCULATE([Total Revenue], SAMEPERIODLASTYEAR(dim_date[date]))
YoY Growth % := DIVIDE([Total Revenue] - [Revenue PY], [Revenue PY])
```
*Requirement:* `dim_date` must contain **contiguous dates** with no gaps and be marked as the official Date Table!

## 4. Worked Example: Query Folding Check
In Power Query, filtering `order_date >= 2025-01-01` and removing unused columns *first* translates into a single SQL `SELECT ... WHERE` pushed down to PostgreSQL (**Query Folding**). Adding a custom M text parser *before* filtering breaks Query Folding and pulls 10 years of raw rows over the network!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **VertiPaq Cardinality Rule:** High-cardinality columns (exact millisecond timestamps, GUIDs, unrounded 8-decimal floats) crush dictionary compression — drop unused IDs and split `datetime` into separate `date` and `time` columns in Power Query!

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Creating a `Margin %` Calculated Column and dragging it into a visual with `Average` aggregation (classic denominator trap!).
- **Misconception Check:** *Can you put a DAX Measure directly onto a Power BI Slicer?* → **No** (slicers require physical columns, though you can use a Measure as a visual-level filter on a slicer to hide empty members, `SRC-011`!).

## 7. Analogy & Its Limits
- **Analogy:** Calculated Columns are like printing every possible subtotal onto paper beforehand (heavy warehouse); Measures are like a fast mental calculator that computes only the subtotal you ask for right now.
- **Limit:** Very complex iterator measures (`SUMX` over 50M rows) can lag at query time if not pre-aggregated or optimized.

## 8. Visual Specification
```mermaid
flowchart LR
  SRC["SQL Warehouse\n(Query Folding)"] --> PQ["Power Query\n(Types, Unpivot, Static Buckets)"]
  PQ --> VP["VertiPaq Star Schema\n(Low-Cardinality Columns)"]
  VP --> DAX["DAX Measures\n(Ratios, YTD, YoY)"]
```
*Alt text:* Layered BI architecture showing transformations pushed upstream to SQL/Power Query while dynamic ratios live in DAX Measures.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Where should you compute `Gross Margin %` in Power BI: Power Query, Calculated Column, or DAX Measure?
   - **Solution:** **DAX Measure** (`DIVIDE(SUM(Profit), SUM(Revenue))`) so every slicer and subtotal computes the true weighted margin dynamically.
2. **Q2:** Why does splitting a `created_timestamp` column into `created_date` and `created_hour` dramatically reduce Power BI file size?
   - **Solution:** Millions of unique timestamps have near-100% cardinality and compress poorly in VertiPaq; 365 dates + 24 hours compress down to tiny dictionaries!

## 10. Revision Summary & References
- Push static cleaning upstream (SQL/Power Query with Query Folding), minimize Calculated Columns, and build all ratios and Time Intelligence as DAX Measures.
- **References:** `SRC-011` (Microsoft Learn: Power BI Star Schema & Performance Optimization).
""",

"M08-C39-L39": """# M08-C39-L39: Tableau Calculated Fields, Table Calcs & LOD Expressions

- **Level:** Intermediate-Advanced | **Prerequisites:** `M08-C36-L36`, `M07-C32-L32` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Distinguish **Row-Level**, **Aggregate**, **Table Calculation**, and **Level of Detail (LOD)** expressions in Tableau (`SRC-012`).
  2. Write `FIXED`, `INCLUDE`, and `EXCLUDE` LOD expressions accurately for cohort first-order dates, customer-level averages, and regional shares.
  3. Master **Tableau's Order of Operations** (specifically how Context Filters affect `FIXED` LODs while standard Dimension Filters do not, `SRC-012`).

## 1. Motivating Problem (BazaarPulse Commerce)
In Tableau, Mira builds a view showing `Region` on Columns and wants **Average Spend per Customer** inside each region — without putting `Customer_ID` into the visual! Dragging `AVG([Sales])` gives average spend per *order line*, not per *customer*. A single `INCLUDE` LOD expression solves it cleanly (`SRC-012`).

## 2. Intuition First
Every Tableau chart has a **View Level of Detail (VizLOD)** determined by the dimensions placed on Rows, Columns, Color, Detail, etc. **LOD expressions** let a calculation step *outside* the chart's current granularity — finer (`INCLUDE`), coarser (`EXCLUDE`), or totally independent (`FIXED`) (`SRC-012`).

## 3. Formal LOD Syntax & Order of Operations (`SRC-012`)
`{ [FIXED | INCLUDE | EXCLUDE] <Dimension1>, <Dimension2> : <AGGREGATE([Measure])> }`

| LOD Type | Granularity Relative to View | Behavior with Standard Dimension Filters (`SRC-012`) | Classic Analytics Use Case |
| :--- | :--- | :--- | :--- |
| **`FIXED`** | Independent of View | **Ignores** Dimension Filters (obeys Extract, Data Source & **Context Filters** only!) | Customer's First Order Date `{FIXED [Customer ID] : MIN([Order Date])}` (Cohort!) |
| **`INCLUDE`** | Finer than View | Evaluated **after** Dimension Filters | Average Spend per Customer `{INCLUDE [Customer ID] : SUM([Sales])}` |
| **`EXCLUDE`** | Coarser than View | Evaluated **after** Dimension Filters | Region % of Total while State is in the view |

### Tableau Order of Operations (Critical Exam & Workplace Sequence, `SRC-012`)
`Extract Filters` → `Data Source Filters` → **`Context Filters`** → **`FIXED LODs` & Top-N** → **`Dimension Filters`** → **`INCLUDE / EXCLUDE LODs`** → `Measure Filters` → **`Table Calculations`** (`RUNNING_SUM`, `WINDOW_AVG`, `LOOKUP`).

## 4. Worked Examples (Verified Syntax from `SRC-012`)
1. **Cohort Acquisition Month (Can be used as a Dimension!):**
   `{ FIXED [Customer ID] : MIN(DATETRUNC('month', [Order Date])) }`
2. **Average Customer Lifetime Spend per City (without Customer ID in the view):**
   `AVG({ INCLUDE [Customer ID] : SUM([Net Revenue]) })`
3. **Regional Total Revenue regardless of City drill-down:**
   `{ FIXED [Region] : SUM([Net Revenue]) }`

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Platform Trade-Off (Power BI vs. Tableau):** Power BI shines on complex multi-fact Star Schema governance and enterprise Microsoft 365 integration; Tableau shines on rapid visual exploration, flexible custom marks, and intuitive LOD/Table Calc prototyping. Note licensing: Power BI Pro / Fabric capacity vs. Tableau Creator / Explorer / Viewer per-seat tiers (check vendor sites for current pricing).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Adding a `Year = 2026` Dimension Filter and wondering why `{FIXED [Region] : SUM([Sales])}` still shows all-time sales! **Fix:** Right-click `Year` → **Add to Context** (turns gray) so it filters *before* `FIXED` executes (`SRC-012`).
- **Misconception Check:** *Can an `INCLUDE` or `EXCLUDE` LOD expression be converted into a Dimension?* → **No** (`SRC-012`) — only `FIXED` LODs can be promoted to Dimensions (making `FIXED` essential for Customer Cohort binning!).

## 7. Analogy & Its Limits
- **Analogy:** Tableau's Order of Operations is a multi-stage coffee filter: Context Filters are the top coarse mesh, `FIXED` brews right below it, and Dimension Filters sit lower down.
- **Limit:** Overusing complex nested `FIXED` LODs on live 100M-row cloud connections emits heavy correlated SQL subqueries; pre-aggregate stable cohort tables in dbt/SQL instead!

## 8. Visual Specification
```mermaid
flowchart TD
  CF["1. Context Filters (Gray)"] --> FIX["2. FIXED LODs & Top-N"]
  FIX --> DF["3. Dimension Filters (Blue)"]
  DF --> INC["4. INCLUDE / EXCLUDE LODs"]
  INC --> TC["5. Table Calculations\n(RUNNING_SUM, LOOKUP)"]
```
*Alt text:* Tableau Order of Operations hierarchy showing Context Filters preceding FIXED LODs, followed by Dimension Filters, INCLUDE/EXCLUDE LODs, and Table Calculations.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why did `{FIXED [City] : SUM([Revenue])}` ignore the user's `Category = "Grocery"` filter?
   - **Solution:** Standard Dimension Filters execute *after* `FIXED` LODs (`SRC-012`). Either promote `Category` to a **Context Filter** or rewrite using `INCLUDE`/`EXCLUDE`.
2. **Q2:** Write a Tableau table-scoped LOD that returns the latest order date in the entire dataset.
   - **Solution:** `{ MAX([Order Date]) }` (omitting keywords scopes the LOD to the full table, `SRC-012`).

## 10. Revision Summary & References
- Memorize Tableau's Order of Operations, use `FIXED` for customer cohorts, promote filters to Context when `FIXED` must obey them, and push heavy pre-aggregations to SQL.
- **References:** `SRC-012` (Tableau Help: Level of Detail Expressions & Overview).
""",

"M08-C40-L40": """# M08-C40-L40: Dashboard Interaction, Refresh, Row-Level Security & BI Governance

- **Level:** Advanced | **Prerequisites:** `M08-C38-L38`, `M08-C39-L39` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Design executive dashboards using the **Overview → Breakdown → Detail** progressive disclosure layout with intentional cross-filtering.
  2. Configure **Dynamic Row-Level Security (RLS)** so regional managers see only their authorized cities via `USERPRINCIPALNAME()` / `USERNAME()`.
  3. Establish BI governance: certified datasets, incremental refresh, metric dictionaries, and dashboard validation checklists.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse has 5 regional hub managers. Mira initially creates 5 separate copies of the Power BI dashboard (`Dashboard_Mumbai.pbix`, `Dashboard_Pune.pbix`, ...). Every time Tara asks to change one KPI formula, Mira has to edit 5 files — and accidentally leaves Pune running last month's formula! Consolidating into **1 Certified Semantic Model + Dynamic RLS** eliminates version drift and protects confidential regional margins.

## 2. Intuition First
A dashboard is a **living software product**, not a one-time screenshot. Without certified definitions, scheduled refresh monitoring, and Row-Level Security, organizations rapidly drown in "Metric Chaos" (3 dashboards showing 3 different revenue numbers in the same board meeting).

## 3. Core BI Governance Pillars
1. **Layout & Interaction Discipline:**
   - Top Strip: 3–5 KPI Cards (Current Value, Target/Budget, YoY/MoM Delta, Sparkline).
   - Middle Tier: 2–3 Diagnostic Breakdowns (City Bar, Daily Trend, Funnel/Cohort).
   - Bottom / Drill-Through Page: Granular Order-Level Exception Table (never dump 50,000 raw rows on Page 1!).
   - Limit visuals per page to **<= 6–8** so queries stay sub-second and cognitive load stays low.
2. **Dynamic Row-Level Security (RLS):**
   - Maintain a security mapping table `sec_user_city(user_email, city_sk)` filtering `dim_city`.
   - Power BI Role Filter on `sec_user_city`: `[user_email] = USERPRINCIPALNAME()`.
   - Always test using **"View As Role"** before publishing! Note: RLS applies to *Viewer* workspace roles; Workspace Admins/Members bypass RLS!
3. **Refresh & Certification:**
   - Use **Incremental Refresh** (refresh only the last 7 days of hot partitions while archiving historical years) to cut warehouse compute cost and refresh time.
   - Stamp golden models as **Certified** with an in-dashboard **"Metric Definitions & Last Refreshed Timestamp"** footer!

## 4. Worked Example: Dashboard Pre-Launch Validation Checklist (See `business_intelligence/bazaarpulse_bi_dashboard_spec.md`)
Before publishing any BazaarPulse dashboard, Mira signs off 6 gates:
1. Total Revenue reconciles within `₹0.01` against Finance SQL source of truth.
2. All filters/slicers tested for blank states and zero-division edge cases.
3. Dynamic RLS verified via "View As" for at least 2 regional managers + 1 executive.
4. Load time measured via Performance Analyzer (`< 2.5 sec` cold load).
5. Colorblind contrast & descriptive titles verified (`M07-C35-L35`).
6. Data freshness timestamp displayed prominently in top-right header.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Self-Serve vs. Governed BI:** Give business teams self-serve access *on top of* a **Certified Semantic Model** (thin reports connected to one shared model) so they can build custom charts while every team still shares identical DAX/SQL KPI definitions.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Granting regional managers "Contributor" or "Member" workspace access — **bypasses Power BI RLS completely** and exposes confidential competitor/city margins! Always assign RLS users to the **Viewer** role (or Power BI App audience).
- **Misconception Check:** *Does hiding a page or column in a BI report provide real data security?* → **No!** Hiding is UI convenience only; enforce real security at the warehouse or RLS layer.

## 7. Analogy & Its Limits
- **Analogy:** A Certified Semantic Model with Dynamic RLS is like a single bank vault where every employee's badge opens only their assigned safety deposit box — instead of photocopying cash into 5 unlocked folders.
- **Limit:** Complex many-to-many RLS rules can add query overhead; test query plans under realistic concurrent user loads.

## 8. Visual Specification
```mermaid
flowchart LR
  WH["Certified SQL Warehouse"] --> SM["Single Certified Semantic Model\n(Star Schema + DAX + Incremental Refresh)"]
  SEC["sec_user_city\n(Dynamic RLS)"] --> SM
  SM --> EXEC["Executive Overview\n(All India)"]
  SM --> MGR["Regional Managers\n(RLS Filtered to Own City)"]
```
*Alt text:* Governed BI architecture serving both executives and RLS-filtered regional managers from one certified semantic model.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why did a Mumbai hub manager see Bengaluru's confidential margin data even though Mira configured Dynamic RLS on `dim_city`?
   - **Solution:** Likely assigned the manager a Workspace Admin/Member/Contributor role (which bypasses RLS in Power BI) instead of **Viewer**, or forgot to check "Apply security filter in both directions" when bridging through a mapping table.
2. **Q2:** Why should every executive dashboard display a `Last Refreshed` timestamp?
   - **Solution:** Prevents executives from mistaking a stalled pipeline (stale data from 3 days ago) for a real-time business drop.

## 10. Revision Summary & References
- Build one certified semantic model, secure it with Dynamic RLS on Viewer roles, optimize with incremental refresh, and validate reconciliation and speed before launch.
- **References:** `SRC-011` (Microsoft Learn Power BI Guidance), `SRC-012` (Tableau Help).
"""
}

for lid, content in LESSONS_V9.items():
    path = LESSON_PATHS[lid]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n", encoding="utf-8")

# Write realistic BI Dashboard Brief & Spec
BI_SPEC = """# BazaarPulse Commerce — Executive Operations BI Dashboard Specification (V9)

- **Target Platform:** Power BI (Primary) / Tableau (Equivalent LODs noted)
- **Primary Audience:** Tara Kapoor (VP Growth & Commercial Ops) + 5 City Hub Managers (via Dynamic RLS)
- **Grain & Semantic Model:** Star Schema (`fact_order_lines` at order-line grain + `dim_date`, `dim_customer` SCD2, `dim_product`, `dim_city`, `sec_user_city`)

## 1. Certified Metric Definitions
| KPI | Formula (DAX) | Grain / Denominator Rule | Target / Alert |
| :--- | :--- | :--- | :--- |
| **Net Delivered Revenue** | `CALCULATE(SUM(fact_order_lines[net_revenue_inr]), fact_order_lines[status]="Delivered")` | Excludes Cancelled/Returned | Track vs Monthly Plan |
| **Gross Margin %** | `DIVIDE([Net Delivered Revenue] - [Delivered COGS], [Net Delivered Revenue])` | Ratio of sums (never average of rows) | Alert if `< 22.0%` |
| **On-Time SLA %** | `DIVIDE(COUNTROWS(FILTER(fact_orders, [delivery_minutes] <= 25)), COUNTROWS(fact_orders))` | Order-level denominator | Target `>= 90.0%` |
| **B2C Median Order Value** | `CALCULATE(MEDIAN(fact_orders[order_value_inr]), dim_customer[segment]="B2C")` | Excludes B2B bulk outliers | Monitor weekly |

## 2. Page Layout Wireframe
- **Header:** Title + City/Date/Segment Slicers + `Last Refreshed (IST)` card.
- **Row 1 (KPI Cards):** Net Revenue (`YoY %`), Gross Margin %, On-Time SLA %, Active Customers.
- **Row 2 (Visuals):** Left = Sorted Horizontal Bar of On-Time SLA % by City (with 90% target line); Right = Daily Net Revenue Line with 7-day moving average.
- **Page 2 (Drill-Through):** Late-Order Exception Table (`delivery_minutes > 30`) with Rider/Zone root-cause tags.

## 3. Validation & Governance Sign-Off Gates
- [x] Reconciliation: Power BI Total Net Revenue matches PostgreSQL `fact_order_lines` within `₹0.01`.
- [x] RLS Test: Verified `mumbai_mgr@bazaarpulse.in` sees only Mumbai rows (`Viewer` role).
- [x] Performance: Cold page render `< 2.5s` via Performance Analyzer.
- [x] Accessibility: Colorblind-safe Sky-Blue/Slate palette + descriptive visual titles & alt text.
"""
(ROOT / "business_intelligence/bazaarpulse_bi_dashboard_spec.md").write_text(BI_SPEC.strip() + "\n", encoding="utf-8")
print("V9 COMPLETE: 5 BI lessons + BazaarPulse BI Dashboard Spec authored!")
