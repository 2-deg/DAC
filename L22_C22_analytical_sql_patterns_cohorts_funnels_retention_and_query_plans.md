# M04-C22-L22: Analytical SQL Patterns: Cohorts, Funnels, Retention & Query Plans

- **Level:** Advanced | **Prerequisites:** `M04-C21-L21` | **Estimated Study Time:** 70 minutes
- **Learning Outcomes:**
  1. Write production-ready **Monthly Cohort Retention** and **Conversion Funnel** queries in SQL.
  2. Read `EXPLAIN` / `EXPLAIN ANALYZE` query plans to diagnose sequential scans vs. B-tree index seeks.
  3. Understand ACID transactions, isolation levels, and why non-sargable predicates (`WHERE YEAR(order_date) = 2026`) disable indexes.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's overall monthly orders look flat, but Tara suspects new-user retention is collapsing while heavy ad spend masks the churn. Mira writes a **Cohort Retention Matrix** and a **4-step Checkout Funnel** in SQL, then checks `EXPLAIN QUERY PLAN` to confirm her date query uses `idx_orders_customer_date` instead of a full table scan.

## 2. Intuition First
- **Cohort Retention** groups users by their *birth month* (first delivered order) and tracks what % return in Month +1, Month +2, etc., separating acquisition volume from true product stickiness.
- **Query Plans** are the database's GPS route — an index lets the engine jump straight to `(customer_id = 1, order_date >= '2026-02-01')` in $O(\log N)$ instead of reading every single row ($O(N)$).

## 3. Verified Analytical Patterns (Executed Against `sql/bazaarpulse.db`)
### Pattern A: Monthly Cohort Retention (`q5_cohort_retention`)
- **Verified Output:**
  - `2026-01` Cohort: Month `0` = `2` customers (`100.0%`), Month `1` = `1` (`50.0%`), Month `2` = `1` (`50.0%`).
  - `2026-02` Cohort: Month `0` = `2` customers (`100.0%`), Month `1` = `1` (`50.0%`).
- **PostgreSQL Date-Diff Simplification:** `EXTRACT(YEAR FROM age(order_month, cohort_month))*12 + EXTRACT(MONTH FROM age(order_month, cohort_month))` (or `DATE_TRUNC('month', order_date)`).

### Pattern B: 4-Step Conversion Funnel (`q6_conversion_funnel`)
- **Verified Output:** `view_product = 4` → `add_to_cart = 3` (`75.0%`) → `checkout = 2` (`50.0%` of viewers) → `purchase = 1` (`25.0%` overall conversion).
- **Strict Sequential Funnel Note:** Counting distinct users per event name works only if events cannot skip steps; for strict ordered funnels (`t1 < t2 < t3`), join or use `MIN(CASE WHEN event_name = ... THEN event_ts END)` and assert `t_view < t_cart < t_checkout < t_purchase`!

### Pattern C: Index Sargability & Query Plan (`q7_explain_query_plan`)
- **Verified Plan Output:** `SEARCH orders USING INDEX idx_orders_customer_date (customer_id=? AND order_date>?)` — confirmed index seek!
- **Sargability Rule:** Write `WHERE order_date >= '2026-02-01' AND order_date < '2026-03-01'` (uses B-tree index) — **NEVER** `WHERE strftime('%Y-%m', order_date) = '2026-02'` (wrapping an indexed column in a function forces a full table scan!).
- **Transactions (ACID):** Wrap multi-step balance/inventory updates in `BEGIN; ... COMMIT;` (or `ROLLBACK;` on error) so partial writes never leave corrupted state.

## 4. Real-World Usage, Trade-Offs & Boundaries
- **OLTP Indexes vs. Columnar Warehouses:** B-tree composite indexes (`(customer_id, order_date)` — leftmost prefix rule!) are critical in PostgreSQL/SQLite/MySQL. In columnar cloud warehouses (BigQuery, Snowflake, DuckDB), **partitioning by date** and **clustering/sorting** replace traditional B-tree indexes.

## 5. Common Mistakes & Misconception Checks
- **Mistake 1:** Including `Cancelled` orders in Cohort Month 0 (inflates cohort size with users who never truly experienced the product).
- **Misconception Check:** *Will a composite B-tree index on `(customer_id, order_date)` speed up `WHERE order_date >= '2026-02-01'` (without `customer_id`)?* → **Usually NO** (violates the leftmost-prefix rule of B-tree indexes!).

## 6. Analogy & Its Limits
- **Analogy:** A composite index on `(Last_Name, First_Name)` is a phonebook sorted by Last Name then First Name: instant lookup for `"Nair, Mira"`, useless for finding everyone named `"Mira"` without scanning every page.
- **Limit:** Indexes speed up reads (`SELECT`) but slow down writes (`INSERT`/`UPDATE`) and consume disk space — index selectively based on `EXPLAIN ANALYZE`.

## 7. Visual Specification
```mermaid
flowchart LR
  S1["View Product: 4 (100%)"] -->|"75.0%"| S2["Add to Cart: 3 (75%)"]
  S2 -->|"66.7%"| S3["Checkout: 2 (50%)"]
  S3 -->|"50.0%"| S4["Purchase: 1 (25%)"]
```
*Alt text:* Four-step conversion funnel showing step-by-step and cumulative drop-off from 4 product viewers to 1 completed purchase.

## 8. Practice Questions & Complete Solutions
1. **Q1:** Rewrite `WHERE EXTRACT(YEAR FROM order_date) = 2026` to be index-friendly (sargable) in PostgreSQL.
   - **Solution:** `WHERE order_date >= DATE '2026-01-01' AND order_date < DATE '2027-01-01'`.
2. **Q2:** Why does an unordered `COUNT(DISTINCT CASE WHEN event = ...)` funnel misstate conversion if a user can jump directly to checkout via a deep link?
   - **Solution:** It ignores event timestamps and order; enforce strict timestamp ordering (`t_view < t_cart < t_checkout < t_purchase`) per session/user.

## 9. Revision Summary & References
- Combine CTEs and window functions for cohorts/funnels, write sargable date ranges, and verify index usage with `EXPLAIN`.
- **References:** `SRC-001` (PostgreSQL CTEs), `SRC-003` (SQLite Window Functions), `SRC-005` (DuckDB SQL).
