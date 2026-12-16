# M04-C21-L21: Window Functions: Ranking, Running Totals & Moving Averages

- **Level:** Intermediate-Advanced | **Prerequisites:** `M04-C20-L20` | **Estimated Study Time:** 65 minutes
- **Learning Outcomes:**
  1. Distinguish `GROUP BY` (collapses rows) from Window Functions (`OVER (...)`, preserves every row).
  2. Choose accurately among `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` when handling ties.
  3. Specify `ROWS` vs. `RANGE` window frames explicitly for running totals, `LAG`/`LEAD` comparisons, and 7-day rolling averages (`SRC-003`).

## 1. Motivating Problem (BazaarPulse Commerce)
Tara wants a customer order ledger showing every delivered order alongside: (a) whether it is the customer's 1st, 2nd, or 3rd order, (b) the customer's cumulative Lifetime Revenue up to that order, and (c) the value of their *previous* order. `GROUP BY` destroys individual order rows; **Window Functions** compute all three in one pass!

## 2. Intuition First
A window function lets each row **peek at its neighbors** inside a defined group (`PARTITION BY`) in a defined sequence (`ORDER BY`) without collapsing the table.

## 3. Formal Syntax, Tie-Breaking & Frame Semantics (`SRC-003`)
```sql
function_name(...) OVER (
    [PARTITION BY col1, ...]
    [ORDER BY col2 ASC|DESC]
    [ROWS | RANGE BETWEEN frame_start AND frame_end]
)
```
- **Tie-Breaking (`[100, 100, 80]`):**
  - `ROW_NUMBER()`: `1, 2, 3` (unique arbitrary tie-break unless secondary sort key added)
  - `RANK()`: `1, 1, 3` (skips 2 — Olympic medals)
  - `DENSE_RANK()`: `1, 1, 2` (no gaps — ideal for "Top 3 distinct revenue tiers")
- **Critical `ROWS` vs `RANGE` Default Trap (`SRC-003`):** When `ORDER BY` is present without an explicit frame, SQL defaults to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` — which lumps **all tied timestamps together**! Always write `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` for exact row-wise running totals, and `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` for a 7-row rolling average (or `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` in PostgreSQL/DuckDB when calendar days have gaps!).
- **Filtering Window Outputs (Dialect Difference, `SRC-005`):**
  - **PostgreSQL / SQLite:** Wrap in a CTE and filter in the outer `WHERE order_seq = 1`.
  - **DuckDB / BigQuery / Snowflake:** Supports `QUALIFY ROW_NUMBER() OVER (...) = 1` directly without a CTE (`SRC-005`)!

## 4. Worked Example (Verified Against `sql/bazaarpulse.db` — Query `q4_window_running_total_and_lag`)
For Customer 1 (`Aarav Kulkarni`), verified delivered order sequence:
- Order `1001` (`2026-01-10`): `net_rev = 1485`, `order_seq = 1`, `running_ltv = 1485`, `prev_order_rev = NULL`
- Order `1002` (`2026-02-15`): `net_rev = 800`, `order_seq = 2`, `running_ltv = 2285`, `prev_order_rev = 1485`
- Order `1003` (`2026-03-20`): `net_rev = 570`, `order_seq = 3`, `running_ltv = 2855`, `prev_order_rev = 800`

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Core Patterns:** Deduplicating CDC logs (`ROW_NUMBER() = 1`), Top-$N$ per category, MoM/YoY deltas via `LAG()`, sessionization via time-gap `LAG()`, and rolling averages.
- **Important Caveat for `LAST_VALUE()`:** Because the default frame ends at `CURRENT ROW`, `LAST_VALUE(x) OVER (ORDER BY dt)` returns the *current* row unless you add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`!

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Putting `WHERE ROW_NUMBER() OVER (...) = 1` in PostgreSQL/SQLite → syntax error (window functions execute *after* `WHERE` and `HAVING`!). Wrap in a CTE (or use `QUALIFY` in DuckDB/BigQuery).
- **Misconception Check:** *Does `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` give a true 7-calendar-day average if Tuesday had zero orders?* → **No!** It averages the last 7 *rows* (spanning 8+ days). Either join to a complete date spine first or use `RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW` in PostgreSQL.

## 7. Analogy & Its Limits
- **Analogy:** A window function is a **sliding magnifying glass** moving down a sorted ledger — at each row it reads a defined slice of rows above/below and writes the summary in a new column on that exact row.
- **Limit:** Multiple window functions with *different* `PARTITION BY / ORDER BY` clauses force multiple expensive sort passes over huge tables; share identical windows with the `WINDOW w AS (...)` clause (`SRC-003`, `SRC-005`).

## 8. Visual Specification
```mermaid
flowchart LR
  P["PARTITION BY customer_id"] --> S["ORDER BY order_date"]
  S --> F["ROWS BETWEEN UNBOUNDED PRECEDING
AND CURRENT ROW"]
  F --> OUT["Emit running_ltv & LAG()
without collapsing rows"]
```
*Alt text:* Window function evaluation flow partitioning by customer, ordering by date, applying a running frame, and appending columns without collapsing rows.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why does `LAST_VALUE(price) OVER (PARTITION BY sku ORDER BY dt)` fail to return the latest price on earlier rows?
   - **Solution:** The default window frame ends at `CURRENT ROW`. Add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` (or use `FIRST_VALUE` with `ORDER BY dt DESC`).
2. **Q2:** You need the top 3 highest-paid employees per department, including ties at rank 3 without skipping ranks. Which function?
   - **Solution:** `DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) <= 3`.

## 10. Revision Summary & References
- Master `ROW_NUMBER`/`DENSE_RANK`, `LAG`/`LEAD`, explicit `ROWS` vs `RANGE` frames, and CTE wrapping (or `QUALIFY` in DuckDB/BigQuery).
- **References:** `SRC-003` (SQLite Window Functions), `SRC-005` (DuckDB QUALIFY & WINDOW Clauses).
