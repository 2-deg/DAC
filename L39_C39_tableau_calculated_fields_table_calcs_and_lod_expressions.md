# M08-C39-L39: Tableau Calculated Fields, Table Calcs & LOD Expressions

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
  INC --> TC["5. Table Calculations
(RUNNING_SUM, LOOKUP)"]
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
