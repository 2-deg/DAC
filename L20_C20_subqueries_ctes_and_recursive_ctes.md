# M04-C20-L20: Subqueries, CTEs & Recursive CTEs

- **Level:** Intermediate | **Prerequisites:** `M04-C19-L19` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Refactor deeply nested subqueries into modular, readable Common Table Expressions (`WITH`).
  2. Understand PostgreSQL CTE inlining vs. `MATERIALIZED` optimization (`SRC-001`).
  3. Write **Recursive CTEs** (`WITH RECURSIVE`) to traverse hierarchies (categories, org charts) and generate date spines.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's product catalog is stored as an adjacency list (`category_id`, `parent_category_id`) of arbitrary depth (`All Products > Beverages > Coffee & Tea`). Standard self-joins break whenever a category goes 4 or 5 levels deep. A single `WITH RECURSIVE` CTE traverses the entire tree cleanly.

## 2. Intuition First
- A **CTE** is a named building block you read top-to-bottom like a recipe (instead of reading nested subqueries inside-out like Russian dolls).
- A **Recursive CTE** has two halves glued by `UNION ALL`: an **Anchor (Base Case)** that grabs the root nodes, and a **Recursive Step** that repeatedly joins the previous step's output to find children until no new rows appear (`SRC-001`, `SRC-004`).

## 3. Formal Structure & Dialect Notes (`SRC-001`, `SRC-004`)
```sql
WITH RECURSIVE cat_tree AS (
    -- 1. Anchor (non-recursive term)
    SELECT category_id, category_name, parent_category_id, 0 AS depth,
           category_name AS path
    FROM category_hierarchy
    WHERE parent_category_id IS NULL
    UNION ALL
    -- 2. Recursive term (references cat_tree once)
    SELECT ch.category_id, ch.category_name, ch.parent_category_id,
           ct.depth + 1, ct.path || ' > ' || ch.category_name
    FROM category_hierarchy ch
    JOIN cat_tree ct ON ch.parent_category_id = ct.category_id
)
SELECT category_id, depth, path FROM cat_tree ORDER BY category_id;
```
- **PostgreSQL 12+ Optimizer (`SRC-001`):** Non-recursive CTEs referenced once are automatically **inlined** into the outer query for predicate pushdown; you can override with `AS MATERIALIZED` or `AS NOT MATERIALIZED`. PostgreSQL 14+ also adds `SEARCH` and `CYCLE` clauses to guard against infinite graph loops (`SRC-001`).
- **SQLite (`SRC-004`):** Disallows aggregates or window functions inside the recursive term; always add a depth cap (`WHERE ct.depth < 20`) to prevent infinite loops on dirty cyclic data!

## 4. Worked Example (Verified Against `sql/bazaarpulse.db` — Query `q3_recursive_category_tree`)
**Verified Output (5 rows):**
1. `(1, 0, 'All Products')`
2. `(2, 1, 'All Products > Grocery')`
3. `(3, 1, 'All Products > Beverages')`
4. `(4, 2, 'All Products > Grocery > Oils & Staples')`
5. `(5, 2, 'All Products > Beverages > Coffee & Tea')`

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use CTEs:** Multi-stage analytics (clean → pre-aggregate → window → final output), dbt models, and peer-reviewed SQL.
- **When NOT to use Recursive CTEs:** Massive billion-edge social graphs (use dedicated graph engines) or simple date ranges in PostgreSQL/DuckDB where `GENERATE_SERIES('2026-01-01'::date, '2026-12-31'::date, '1 day')` is cleaner and faster.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Forgetting a termination guard (`depth < 20` or `CYCLE`) on cyclic graph data → infinite loop until timeout/OOM!
- **Misconception Check:** *In PostgreSQL 16, does putting a query in a CTE always create a slow temporary table in memory?* → **No!** Since PostgreSQL 12, single-reference non-recursive CTEs are inlined by default (`SRC-001`).

## 7. Analogy & Its Limits
- **Analogy:** A Recursive CTE is a **domino chain** — the anchor pushes the first domino (root), and each wave knocks down its immediate children until no standing dominoes remain.
- **Limit:** Using `UNION` instead of `UNION ALL` deduplicates every iteration (preventing simple cycles) at the cost of sorting/hashing every intermediate wave.

## 8. Visual Specification
```mermaid
flowchart TD
  A["Anchor: parent_id IS NULL
(All Products, depth=0)"] --> W1["Wave 1: Grocery, Beverages
(depth=1)"]
  W1 --> W2["Wave 2: Oils & Staples, Coffee & Tea
(depth=2)"]
  W2 --> STOP["Working table empty -> Terminate"]
```
*Alt text:* Wave-by-wave execution of a recursive CTE expanding from root category down to depth 2 until the working table empties.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why must you always include a depth cap (`WHERE depth < 50`) or `CYCLE` clause in production recursive CTEs?
   - **Solution:** A single bad data update (A → B → A) creates an infinite cycle that consumes CPU/memory until the query crashes.
2. **Q2:** How does a correlated subquery differ from a CTE?
   - **Solution:** A correlated subquery references columns from the outer query and may re-execute per outer row (slow unless the optimizer decorrelates it); CTEs express set-based pipelines cleanly.

## 10. Revision Summary & References
- Structure complex analytics as linear CTE chains, and use `WITH RECURSIVE` with cycle/depth guards for hierarchies.
- **References:** `SRC-001` (PostgreSQL 7.8 WITH Queries), `SRC-004` (SQLite Recursive CTEs).
