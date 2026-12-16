# M05-C26-L26: Pandas GroupBy, Joins, Reshaping & Time-Series Analysis

- **Level:** Intermediate | **Prerequisites:** `M05-C25-L25`, `M04-C19-L19` | **Estimated Study Time:** 65 minutes
- **Learning Outcomes:**
  1. Master Split-Apply-Combine (`groupby().agg()`, `.transform()`, `.filter()`) including `dropna=False` (`SRC-006`).
  2. Guard against silent join explosions with `pd.merge(..., validate="many_to_one", indicator=True)`.
  3. Reshape between wide and long formats (`melt`, `pivot_table`) and analyze time series (`pd.to_datetime`, `.resample()`, `.rolling()`, `.shift()`).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira joins `orders` to `catalog` with `pd.merge(orders, catalog, on="sku")`. Unbeknownst to her, an upstream import accidentally duplicated `SKU-101` twice in `catalog`. Her revenue silently doubles! Adding `validate="many_to_one"` causes Pandas to **immediately raise a `MergeError`** and save her from publishing fake revenue.

## 2. Intuition First
- **`groupby().agg()`** shrinks rows down to 1 row per group (like SQL `GROUP BY`).
- **`groupby().transform()`** broadcasts the group summary *back onto every original row* (like SQL `SUM() OVER (PARTITION BY ...)`!).

## 3. Core Patterns (`SRC-006`)
- **Named Aggregation (SQL-style clean columns):**
  ```python
  summary.groupby("city", as_index=False, dropna=False).agg(
      delivered_orders=("order_id", "nunique"),
      total_rev=("revenue", "sum")
  )
  ```
  *Note (`SRC-006`):* By default, `groupby(..., dropna=True)` **silently drops rows with `NaN` group keys!** Pass `dropna=False` during auditing so missing cities never vanish!
- **Reshaping:**
  - Wide → Long: `pd.melt(df, id_vars=["city"], var_name="month", value_name="revenue")`
  - Long → Wide: `df.pivot_table(index="city", columns="category", values="revenue", aggfunc="sum", fill_value=0)`
- **Time Series:** Parse dates explicitly (`pd.to_datetime(df["order_date"], format="%Y-%m-%d")`), set as index, then use `.resample("ME").sum()` (month-end in Pandas 2.2+) and `.rolling("7D").mean()` for calendar-aware 7-day moving averages!

## 4. Worked Example (Verified in `python/examples/bazaarpulse_analytics_demo.py`)
- `city_kpi` output: Mumbai (`2` orders, `₹3,000`, AOV `₹1,500`), Pune (`1` order, `₹1,600`), Bengaluru (`2` orders, `₹1,050`, AOV `₹525`).
- `monthly_rev` via `.resample("ME").sum()` cleanly buckets all 3 months (`Jan`, `Feb`, `Mar 2026`).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Always audit merges with `indicator=True`:** Check `merged["_merge"].value_counts()` to see exact `both`, `left_only`, and `right_only` counts.
- **Avoid `.groupby().apply()` when built-ins exist:** Built-in Cythonized reducers (`sum`, `mean`, `nunique`, `transform("sum")`) are 20–50x faster than arbitrary Python lambdas in `.apply()`.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using `.rolling(7).mean()` on daily data with missing dates → averages 7 *rows*, not 7 calendar days! Use `.rolling("7D")` on a sorted `DatetimeIndex` (or reindex daily with `fill_value=0`).
- **Misconception Check:** *Does `df.groupby("city")["rev"].sum()` include rows where `city` is `NaN`?* → **No** (`dropna=True` by default, `SRC-006`). Always pass `dropna=False` during data profiling.

## 7. Analogy & Its Limits
- **Analogy:** `merge(validate="many_to_one")` is a **torque wrench** that clicks and stops you before you strip the bolt (blow up row counts).
- **Limit:** Pandas holds full datasets in single-threaded RAM; once data exceeds ~2–5 GB on a 16 GB laptop, switch to Polars or DuckDB (`L27`).

## 8. Visual Specification
```mermaid
flowchart LR
  IN["Delivered Orders"] --> SPLIT["Split by City
(dropna=False)"]
  SPLIT --> APPLY["Apply: nunique(order_id),
sum(revenue)"]
  APPLY --> COMB["Combine -> city_kpi Table"]
```
*Alt text:* Split-apply-combine diagram illustrating Pandas groupby with dropna=False producing a city KPI summary table.

## 9. Practice Questions & Complete Solutions
1. **Q1:** How do you compute each order's % share of its city's total revenue in one line without merging?
   - **Solution:** `df["city_share"] = df["revenue"] / df.groupby("city")["revenue"].transform("sum")`.
2. **Q2:** What does `validate="one_to_one"` check inside `pd.merge()`?
   - **Solution:** Asserts that join keys are unique in *both* left and right DataFrames, raising `MergeError` if either side has duplicates.

## 10. Revision Summary & References
- Guard merges with `validate=`, audit missing keys with `dropna=False`, use `.transform()` for SQL window equivalents, and use time-aware `.rolling("7D")`.
- **References:** `SRC-006` (pandas GroupBy Documentation).
