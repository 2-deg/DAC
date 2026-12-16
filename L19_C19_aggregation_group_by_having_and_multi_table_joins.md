# M04-C19-L19: Aggregation, GROUP BY, HAVING & Multi-Table Joins

- **Level:** Beginner-Intermediate | **Prerequisites:** `M04-C18-L18` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Combine `GROUP BY`, `HAVING`, and conditional aggregation (`COUNT(*) FILTER (WHERE ...)` / `SUM(CASE WHEN ...)`).
  2. Choose accurately among `INNER JOIN`, `LEFT JOIN`, `FULL OUTER JOIN`, `CROSS JOIN`, and **Anti-Joins**.
  3. Prevent **Join Fan-Out** (row multiplication) and accidental `LEFT JOIN` conversion into `INNER JOIN`.

## 1. Motivating Problem (BazaarPulse Commerce)
Mira runs a `LEFT JOIN` from `customers` to `orders` to list all customers (including those with zero orders), then adds `WHERE o.status = 'Delivered'`. Suddenly Customer 5 (`Kabir Das`, who never placed an order) vanishes! Placing a filter on the right-hand table inside `WHERE` silently turned her `LEFT JOIN` into an `INNER JOIN`.

## 2. Intuition First
- **`ON` filters *during* the join** (preserving unmatched left rows with `NULL`s on the right).
- **`WHERE` filters *after* the join** (destroying unmatched left rows if you test a right-table column for equality!).

## 3. Join Semantics & Anti-Join Pattern (`SRC-002`)
| Join Type | Rows Kept | Classic Analytics Use Case |
| :--- | :--- | :--- |
| `INNER JOIN` | Matching keys in both tables | Delivered orders joined to line items |
| `LEFT JOIN` | All left rows + matched right rows (`NULL` if unmatched) | Customer retention base, finding inactive users |
| **Left Anti-Join** | `LEFT JOIN ... WHERE right.pk IS NULL` | Finding customers who **never** ordered (zero-activity audit) |
| `FULL OUTER JOIN` | All rows from both sides | Reconciling Finance ledger vs Warehouse orders |
| `CROSS JOIN` | Cartesian product ($N \times M$) | Building a complete `Date × City` calendar spine |

## 4. Worked Example (Verified Against `sql/bazaarpulse.db` — Query `q2_anti_join_no_orders`)
```sql
-- Find customers who have NEVER placed an order (Left Anti-Join)
SELECT c.customer_id, c.full_name, c.city
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;
```
**Verified SQLite Output:** `[(5, 'Kabir Das', 'Hyderabad')]`.
- **PostgreSQL Conditional Aggregation Shorthand:** `COUNT(*) FILTER (WHERE status = 'Delivered')` (also supported in SQLite 3.30+ and DuckDB; use `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` in BigQuery/MySQL).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Preventing Join Fan-Out:** Never join two `1:N` child tables directly to the same parent (`orders JOIN order_items JOIN order_payments` multiplies rows by `items × payments`!). Pre-aggregate each child table to the `order_id` grain in separate CTEs *before* joining!

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Putting `WHERE o.order_date >= '2026-02-01'` after a `LEFT JOIN orders o` → drops zero-order customers! Move it into `ON c.customer_id = o.customer_id AND o.order_date >= '2026-02-01'`.
- **Misconception Check:** *What happens if you select a non-grouped column in `SELECT` with `GROUP BY`?* → PostgreSQL raises a syntax error (good!); legacy MySQL/SQLite may return an **arbitrary nondeterministic row value** (dangerous!). Always list every non-aggregated `SELECT` column in `GROUP BY`.

## 7. Analogy & Its Limits
- **Analogy:** A `LEFT JOIN` is taking attendance against the master class roster: everyone on the roster stays on the sheet, with a blank next to absent students. Filtering `WHERE homework_score > 0` throws away the absent students.
- **Limit:** `FULL OUTER JOIN` is native in PostgreSQL/DuckDB/BigQuery/SQLite 3.39+, whereas MySQL requires `LEFT JOIN UNION ALL RIGHT ANTI-JOIN`.

## 8. Visual Specification
```mermaid
flowchart LR
  C["customers (5 rows)"] --> LJ["LEFT JOIN orders
on customer_id"]
  O["orders (8 rows)"] --> LJ
  LJ --> AJ["WHERE o.order_id IS NULL
-> 1 row: Kabir Das"]
```
*Alt text:* Left anti-join flow identifying Kabir Das as the sole customer with zero matching rows in orders.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Table `A` has 1,000 orders; `B` has 3,000 items (3/order); `C` has 2,000 partial payments (2/order). How many rows does `A JOIN B JOIN C` produce?
   - **Solution:** $1{,}000 \times 3 \times 2 = \mathbf{6{,}000}$ rows — inflating `SUM(B.item_rev)` by 2x and `SUM(C.paid)` by 3x! Pre-aggregate `B` and `C` by `order_id` first.
2. **Q2:** When must you use `HAVING` instead of `WHERE`?
   - **Solution:** Whenever filtering on the result of an aggregate function (e.g., `HAVING SUM(net_rev) > 5000` or `HAVING COUNT(*) >= 3`).

## 10. Revision Summary & References
- Check table grain before every join, pre-aggregate parallel child tables, and keep right-table filters inside `ON` for `LEFT JOIN`s.
- **References:** `SRC-002` (PostgreSQL 7.2 Table Expressions).
