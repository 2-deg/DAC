# M05-C24-L24: NumPy Arrays, Vectorization & Broadcasting

- **Level:** Intermediate | **Prerequisites:** `M05-C23-L23`, `M01-C05-L05` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Explain why contiguous typed NumPy `ndarray`s run 10–100x faster than Python `for` loops.
  2. Apply **broadcasting rules**, boolean masking, `np.where`, and axis-aware aggregations (`axis=0` vs `axis=1`).
  3. Manage numerical edge cases (`np.nan`, `np.nanmean`, floating-point precision, and seeded RNG via `np.random.default_rng(42)`).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira computes net revenue across `100,000` simulated order lines using a Python list comprehension vs. NumPy vectorized multiplication (`qty * price * (1.0 - disc)`). In our live VM test (`python/examples/bazaarpulse_analytics_demo.py`), NumPy produced the exact same answer **dramatically faster** with cleaner 1-line code!

## 2. Intuition First
A Python `list` stores pointers to scattered objects in memory, checking types on every iteration. A NumPy `ndarray` packs identical 64-bit floats side-by-side in contiguous RAM so compiled C/SIMD CPU instructions chew through 8 numbers per clock cycle.

## 3. Formal Rules: Broadcasting & Axis Semantics
- **Broadcasting Rule:** Align array shapes from the **right**; two dimensions are compatible if they are **equal** or **one of them is `1`**. Example: `(1000, 4)` matrix minus `(4,)` column means broadcasts cleanly to `(1000, 4)` (z-score standardization in one line!).
- **Axis Convention:**
  - `axis=0` collapses **down rows** (produces one result per column).
  - `axis=1` collapses **across columns** (produces one result per row).
- **Reproducible Randomness:** Always use `rng = np.random.default_rng(42)` (modern Generator API) instead of legacy global `np.random.seed(42)`.

## 4. Worked Example (Tested Output from `python/examples/bazaarpulse_analytics_demo.py`)
```text
TESTED OK | Vectorization speedup: 25.5x | Delivered Rev: INR 5,650.00
     city  delivered_orders  total_rev    aov
   Mumbai                 2     3000.0 1500.0
     Pune                 1     1600.0 1600.0
Bengaluru                 2     1050.0  525.0
```
Notice how `np.where(disc > 0.20, "Heavy Promo", "Standard")` vectorizes conditional logic cleanly without `if/else` loops.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use NumPy directly:** Monte Carlo simulations (`M02-C09-L09`), linear algebra/matrix scoring (`M01-C05-L05`), custom numerical KPIs inside Pandas columns (`df["net"] = df["qty"].to_numpy() * df["price"].to_numpy()`).
- **When NOT to use NumPy:** Mixed string/date/categorical business tables — use Pandas or Polars (`L25–L27`).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Modifying a NumPy slice (`sub = arr[0:5]; sub[0] = 999`) — NumPy slices are **views** (not copies!), so mutating `sub` mutates `arr` silently! Call `.copy()` when isolation is needed.
- **Misconception Check:** *What does `np.mean([10, 20, np.nan])` return?* → **`nan`!** Use `np.nanmean(...)` to ignore missing values safely.

## 7. Analogy & Its Limits
- **Analogy:** A Python loop moves bricks one by one in a wheelbarrow; NumPy vectorization lifts the entire pallet with a forklift in one trip.
- **Limit:** Vectorized intermediate arrays allocate full temporary copies in RAM (`a * b + c * d` allocates multiple arrays); for 50 GB datasets that exceed RAM, use DuckDB or Polars streaming.

## 8. Visual Specification
```mermaid
flowchart LR
  PY["Python Loop
(Object pointers, type check per item)"] --> SLOW["Slow O(n) interpreter overhead"]
  NP["NumPy ndarray
(Contiguous C buffer + SIMD)"] --> FAST["10x-100x Faster Vectorized Math"]
```
*Alt text:* Comparison diagram showing Python object-pointer loop overhead versus contiguous NumPy SIMD vectorization.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Given `M` of shape `(100, 5)`, what is the shape of `M.mean(axis=0)` vs `M.mean(axis=1)`?
   - **Solution:** `axis=0` collapses the 100 rows → shape `(5,)` (5 column means). `axis=1` collapses the 5 columns → shape `(100,)` (100 row means).
2. **Q2:** Can arrays of shape `(10, 3)` and `(10,)` be added directly?
   - **Solution:** **No** (`ValueError: operands could not be broadcast together` because trailing dimensions `3` and `10` do not match and neither is `1`). Reshape `(10,)` to `(10, 1)` first!

## 10. Revision Summary & References
- Replace numeric loops with NumPy vectorization and broadcasting, guard against view mutation with `.copy()`, and use `np.nanmean` for missing data.
- **References:** NumPy 2.1.3 (locally verified), `SRC-006` (PyData Ecosystem).
