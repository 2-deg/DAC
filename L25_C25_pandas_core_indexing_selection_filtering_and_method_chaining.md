# M05-C25-L25: Pandas Core: Indexing, Selection, Filtering & Method Chaining

- **Level:** Intermediate | **Prerequisites:** `M05-C24-L24` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Distinguish `.loc` (label-based, **inclusive** endpoints) from `.iloc` (integer position-based, **exclusive** stop) (`SRC-006`).
  2. Eliminate `SettingWithCopyWarning` using clean `.assign()`, `.loc[mask, col] = ...`, and Copy-on-Write idioms.
  3. Write readable, bug-resistant analytical pipelines via **method chaining** (`.query()`, `.assign()`, `.pipe()`).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira filters delivered orders with `deliv = orders[orders["status"] == "Delivered"]` and then writes `deliv["net"] = deliv["qty"] * 600`. Pandas flashes `SettingWithCopyWarning` — she isn't sure if she modified a slice or a copy! Switching to explicit `.copy()` or fluent `.query(...).assign(...)` method chaining eliminates ambiguity completely.

## 2. Intuition First
Every Pandas DataFrame has two addressing systems: **names on mailboxes (`.loc`)** and **counting houses from 0 (`.iloc`)**. Mixing them up when an index has gaps (e.g., after filtering!) causes silent off-by-one bugs (`SRC-006`).

## 3. Formal Indexing Rules (`SRC-006`)
- **`.loc[row_labels, col_labels]`:** Purely label-based; slice `'a':'f'` or `1:3` is **inclusive on both ends** (`len(s.loc[1:3]) == 3`, verified in `bazaarpulse_analytics_demo.py`).
- **`.iloc[row_pos, col_pos]`:** Purely 0-based integer position; slice `1:3` is **half-open (exclusive stop)** (`len(s.iloc[1:3]) == 2`, verified!).
- **Method Chaining Best Practice:**
  ```python
  clean = (
      orders
      .query("status == 'Delivered'")
      .assign(revenue=lambda d: d["qty"] * d["unit_price"])
      .loc[:, ["order_id", "city", "revenue"]]
  )
  ```
  Zero intermediate mutated variables, zero `SettingWithCopyWarning`, top-to-bottom readability!

## 4. Worked Example (Verified in `python/examples/bazaarpulse_analytics_demo.py`)
- Filtering `orders` to `Delivered`, joining `catalog` with `validate="many_to_one"`, and summing revenue produced **`₹5,650.00`** across 5 delivered orders (cleanly excluding Cancelled order `103`).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Memory Optimization:** Convert low-cardinality string columns (`city`, `status`) to `category` dtype and downcast `int64` to `int32` to cut DataFrame RAM by 50–80%!
- **Avoid `.iterrows()`:** Iterating row-by-row in Pandas is 50–200x slower than vectorized column ops or `np.select`.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using Python `and`/`or` in boolean masks (`df[(df.a > 1) and (df.b < 5)]` → `ValueError`). Always use bitwise `&`, `|`, `~` with parentheses around every condition!
- **Misconception Check:** *Does `df.dropna()` modify `df` in place by default?* → **No** — it returns a new DataFrame unless reassigned (`df = df.dropna()`). Avoid `inplace=True` (deprecated/discouraged under Pandas Copy-on-Write).

## 7. Analogy & Its Limits
- **Analogy:** Method chaining is a **factory assembly line** where each station (`.query`, `.merge`, `.assign`, `.groupby`) takes a clean tray, applies one step, and hands a fresh tray to the next station.
- **Limit:** Very long 15-step chains can be hard to inspect mid-way; insert `.pipe(lambda d: (print(d.shape), d)[1])` to log shapes during debugging.

## 8. Visual Specification
```mermaid
flowchart LR
  RAW["orders DataFrame"] --> Q[".query('status == Delivered')"]
  Q --> M[".merge(catalog, validate='many_to_one')"]
  M --> A[".assign(revenue = qty * price)"]
  A --> G[".groupby('city').agg(...)"]
```
*Alt text:* Fluent Pandas method-chaining pipeline transforming raw orders into city KPIs without in-place mutation.

## 9. Practice Questions & Complete Solutions
1. **Q1:** A DataFrame has index `[10, 20, 30, 40]`. What does `df.loc[10:30]` return vs `df.iloc[0:2]`?
   - **Solution:** `df.loc[10:30]` returns **3 rows** (labels `10, 20, 30`); `df.iloc[0:2]` returns **2 rows** (positions `0, 1`, i.e., labels `10, 20`).
2. **Q2:** Why does `orders["city"] == "Mumbai" & orders["qty"] > 2` raise a `TypeError`?
   - **Solution:** `&` has higher operator precedence than `==` and `>`. Wrap each condition in parentheses: `(orders["city"] == "Mumbai") & (orders["qty"] > 2)`.

## 10. Revision Summary & References
- Use `.loc` for labels, `.iloc` for positions, parentheses around `&`/`|`, and fluent method chaining instead of `inplace=True`.
- **References:** `SRC-006` (pandas User Guide: Indexing and Selecting Data).
