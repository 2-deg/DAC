# M04-C18-L18: SELECT, Filtering, NULL & Three-Valued Logic

- **Level:** Beginner | **Prerequisites:** `M04-C17-L17` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Trace SQL's logical execution order (`FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT`).
  2. Predict exact query behavior under SQL's **Three-Valued Logic (`TRUE`, `FALSE`, `UNKNOWN`)** when columns contain `NULL`.
  3. Write NULL-safe filters using `IS NULL`, `IS NOT NULL`, `COALESCE`, and PostgreSQL's `IS DISTINCT FROM`.

## 1. Motivating Problem (BazaarPulse Commerce)
Tara asks Mira: *"How many orders did NOT use the `WELCOME10` coupon?"* Out of 8 orders in `bazaarpulse.db`, 3 used `WELCOME10`, 1 used `SAVE5`, and 4 used no coupon (`NULL`). Mira runs `WHERE coupon_code != 'WELCOME10'` and reports **1 order** — accidentally dropping all 4 `NULL` orders! The true answer is **5 orders**.

## 2. Intuition First
In SQL, `NULL` does **not** mean zero or empty string; it means **"Unknown / Missing."** Asking SQL *"Is Unknown equal to `'WELCOME10'`?"* returns **Unknown**, not `TRUE` or `FALSE`. And `WHERE` keeps *only* rows where the condition evaluates strictly to `TRUE` (`SRC-002`).

## 3. Formal Three-Valued Logic Truth Table & Execution Order
| Expression | Result | Kept by `WHERE`? |
| :--- | :--- | :---: |
| `'SAVE5' != 'WELCOME10'` | `TRUE` | Yes |
| `'WELCOME10' != 'WELCOME10'` | `FALSE` | No |
| `NULL != 'WELCOME10'` | **`UNKNOWN`** | **No!** |
| `NULL = NULL` | **`UNKNOWN`** | **No!** |
| `coupon_code IS NULL` | `TRUE` | Yes |
| `coupon_code IS DISTINCT FROM 'WELCOME10'` (PostgreSQL/DuckDB) | `TRUE` | Yes |

### Dialect Notes
- **PostgreSQL (Primary):** Supports `IS DISTINCT FROM`, `ILIKE` (case-insensitive pattern match), and `NULLS FIRST / NULLS LAST` in `ORDER BY`.
- **SQLite:** Supports `IS NOT` (equivalent to `IS DISTINCT FROM`) and `COALESCE(col, '') != 'WELCOME10'`.
- **BigQuery:** Supports `IS DISTINCT FROM` and `SAFE_DIVIDE(a, b)`.

## 4. Worked Example (Verified Against `sql/bazaarpulse.db` — Query `q1_null_trap_count`)
```sql
SELECT
    COUNT(*) AS total_orders,                                              -- 8
    COUNT(coupon_code) AS orders_with_coupon,                              -- 4 (ignores NULLs!)
    SUM(CASE WHEN coupon_code != 'WELCOME10' THEN 1 ELSE 0 END) AS naive,  -- 1 (WRONG!)
    SUM(CASE WHEN COALESCE(coupon_code, '') != 'WELCOME10' THEN 1 ELSE 0 END) AS safe -- 5 (CORRECT!)
FROM orders;
```
**Verified SQLite Output:** `(8, 4, 1, 5)`. Notice also that `COUNT(*)` counts all 8 rows, while `COUNT(coupon_code)` counts only the 4 non-NULL rows!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Danger of `NOT IN (subquery)`:** If a subquery returns *even one* `NULL`, `x NOT IN (1, 2, NULL)` evaluates to `UNKNOWN` for every row and returns **0 rows**! Always prefer `NOT EXISTS` or filter `WHERE col IS NOT NULL` inside the subquery.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Referencing a `SELECT` column alias inside `WHERE` — fails because `WHERE` executes *before* `SELECT` (`SRC-002`).
- **Misconception Check:** *Does `AVG(discount)` treat `NULL` as `0`?* → **No!** SQL aggregate functions (`AVG`, `SUM`, `COUNT(col)`) silently skip `NULL` rows. Use `AVG(COALESCE(discount, 0))` if missing means zero discount!

## 7. Analogy & Its Limits
- **Analogy:** Comparing anything to `NULL` is like asking *"Is the number inside a sealed envelope different from 10?"* — you cannot honestly answer Yes or No; the only truthful answer is Unknown.
- **Limit:** `GROUP BY` and `DISTINCT` break the strict `NULL != NULL` rule by grouping all `NULL`s together into a single group.

## 8. Visual Specification
```mermaid
flowchart LR
  F["1. FROM / JOIN"] --> W["2. WHERE
(Keeps TRUE only; drops FALSE & UNKNOWN)"]
  W --> G["3. GROUP BY"]
  G --> H["4. HAVING"]
  H --> S["5. SELECT"]
  S --> O["6. ORDER BY / LIMIT"]
```
*Alt text:* SQL logical query evaluation order highlighting that WHERE runs before SELECT and discards both FALSE and UNKNOWN rows.

## 9. Practice Questions & Complete Solutions
1. **Q1:** A table has 5 rows with `rating` values `[5, 4, NULL, NULL, 3]`. What do `COUNT(*)`, `COUNT(rating)`, and `AVG(rating)` return?
   - **Solution:** `COUNT(*) = 5`, `COUNT(rating) = 3`, `AVG(rating) = (5+4+3)/3 = 4.0`.
2. **Q2:** Why does `WHERE customer_id NOT IN (SELECT customer_id FROM banned_users)` return 0 rows if `banned_users` contains one `NULL` `customer_id`?
   - **Solution:** `id NOT IN (1, NULL)` expands to `id != 1 AND id != NULL`, which evaluates to `UNKNOWN` for every row. Use `NOT EXISTS` instead.

## 10. Revision Summary & References
- Master SQL execution order, never compare `NULL` with `=` or `!=`, and replace `NOT IN` with `NOT EXISTS`.
- **References:** `SRC-002` (PostgreSQL 7.2 Table Expressions).
