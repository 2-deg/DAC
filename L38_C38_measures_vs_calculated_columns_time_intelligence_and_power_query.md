# M08-C38-L38: Measures vs Calculated Columns, Time Intelligence & Power Query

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
  SRC["SQL Warehouse
(Query Folding)"] --> PQ["Power Query
(Types, Unpivot, Static Buckets)"]
  PQ --> VP["VertiPaq Star Schema
(Low-Cardinality Columns)"]
  VP --> DAX["DAX Measures
(Ratios, YTD, YoY)"]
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
