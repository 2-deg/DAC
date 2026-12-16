# M05-C27-L27: Polars, SciPy, Statsmodels & Tool Selection (SQL vs Excel vs Python)

- **Level:** Intermediate-Advanced | **Prerequisites:** `M05-C26-L26` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Understand **Polars**' multi-threaded Rust/Apache Arrow engine and **Lazy API** query optimization (`SRC-007`).
  2. Distinguish `SciPy` (hypothesis tests, distributions, optimization) from `Statsmodels` (econometric OLS/GLM summary tables with p-values & diagnostics).
  3. Apply a disciplined decision matrix to pick **Excel vs. SQL vs. Python** for any business task.

## 1. Motivating Problem (BazaarPulse Commerce)
Dev Sharma hands Mira a `4.2 GB` Parquet dump of 40 million clickstream events. Excel refuses to open it (1,048,576 row cap). Pandas runs out of RAM on her 8 GB laptop. Using **Polars Lazy API** (`pl.scan_parquet(...)`) or **DuckDB**, she filters and aggregates only the 3 needed columns via **predicate & projection pushdown** in 2 seconds!

## 2. Intuition First
Pandas evaluates every step **eagerly** (loading all columns into RAM right away). Polars (`LazyFrame`, `SRC-007`) and SQL engines build a **query plan first**, strip unused columns, push filters down to disk, and execute in parallel across all CPU cores.

## 3. Illustrative Polars & Statsmodels Patterns
*(Note: `SciPy 1.15.2` is installed and verified in this environment; `Polars` and `Statsmodels` code below is **illustrative reference syntax** grounded in official documentation `SRC-007`.)*
```python
# Illustrative Polars Lazy API (SRC-007: projection & predicate pushdown)
import polars as pl
result = (
    pl.scan_parquet("events.parquet")
    .filter(pl.col("status") == "Delivered")
    .group_by("city")
    .agg(pl.col("revenue").sum().alias("total_rev"))
    .collect()  # executes optimized multi-threaded plan
)
```
```python
# Tested SciPy (verified in V3/V11) vs Illustrative Statsmodels OLS
from scipy import stats
# stats.ttest_ind(b, a, equal_var=False) -> Welch's t-test
# In statsmodels: smf.ols("revenue ~ promo + C(city)", data=df).fit().summary()
```

## 4. Tool Selection Decision Matrix (Excel vs. SQL vs. Python)
| Criterion | Excel / Google Sheets | SQL (Postgres / DuckDB / BigQuery) | Python (Pandas / Polars / SciPy) |
| :--- | :--- | :--- | :--- |
| **Sweet-Spot Row Scale** | `< 200k` rows | `100k` to `10B+` rows | `1k` to `100M` rows (Polars/DuckDB) |
| **Best Use Case** | Financial models, interactive stakeholder sign-off, quick pivots | Warehouse extraction, joins, cohorts, governed KPIs | Statistical tests, ML/forecasting, API scraping, messy text/JSON, custom plots |
| **Reproducibility / Git** | Low (binary files, hidden cell edits) | High (`.sql` / dbt versioned) | High (`.py` scripts, unit tests) |
| **Stakeholder Self-Serve** | **Highest** | Medium (via BI layer) | Low (deliver charts/CSV/dashboards) |

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Winning Professional Combo:** Extract & aggregate heavy tables in **SQL** (warehouse/DuckDB) → pull clean summary or sample into **Python** for statistical testing/modeling/custom visuals → publish recurring KPIs in **BI / Excel** for stakeholders.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Pulling 50 million raw rows into Pandas just to run a `GROUP BY city` that SQL could compute in 0.4 seconds on the warehouse.
- **Misconception Check:** *Is Python always better than Excel?* → **No!** If a CFO needs to tweak 3 budget assumptions live in a board meeting, a clean, audited Excel model beats a Jupyter notebook every time.

## 7. Analogy & Its Limits
- **Analogy:** Excel is a **sketchpad & pocket calculator**, SQL is a **warehouse forklift**, and Python is a **full precision workshop** — great analysts pick the tool that fits the job, not their personal ego.
- **Limit:** Modern hybrid tools (DuckDB inside Python, Python in Excel) blur boundaries, making SQL + Python interoperability the true superpower.

## 8. Visual Specification
```mermaid
flowchart TD
  Q{"Data > 500k rows or
in Warehouse?"} -->|Yes| SQL["Start in SQL / DuckDB"]
  Q -->|No| S{"Need stats, APIs,
or custom automation?"}
  S -->|Yes| PY["Use Python
(Pandas / Polars / SciPy)"]
  S -->|No| XL["Use Excel / Google Sheets"]
  SQL -->|"Need stats / viz"| PY
```
*Alt text:* Decision flowchart routing analytics tasks across SQL/DuckDB, Python, and Excel based on data scale and analytical complexity.

## 9. Practice Questions & Complete Solutions
1. **Q1:** What are **projection pushdown** and **predicate pushdown** in Polars Lazy API (`SRC-007`)?
   - **Solution:** Projection pushdown reads only the columns actually referenced; predicate pushdown applies `WHERE`/`.filter()` conditions while reading Parquet row groups so irrelevant data is never loaded into memory.
2. **Q2:** Which library gives you an econometric regression table with $R^2$, $t$-stats, $p$-values, and F-statistic out of the box: `scikit-learn` or `statsmodels`?
   - **Solution:** **`statsmodels`** (designed for statistical inference; `scikit-learn` optimizes for predictive accuracy and omits inference p-values).

## 10. Revision Summary & References
- Push heavy filtering/joins to SQL or Polars LazyFrames, use SciPy/Statsmodels for inference, and match the tool to scale and audience.
- **References:** `SRC-007` (Polars Lazy API User Guide), `SRC-006` (pandas Documentation).
