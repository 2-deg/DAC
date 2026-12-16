# M08-C37-L37: Power BI Semantic Models, Filter Context & DAX Fundamentals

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
  SLICER["Visual + Slicer Filters
(Year=2026, City=Mumbai)"] --> FC["Initial Filter Context"]
  FC --> CALC["CALCULATE(
  [Total Revenue],
  REMOVEFILTERS(dim_city)
)"]
  CALC --> NFC["Modified Context
(Year=2026, All Cities)"]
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
