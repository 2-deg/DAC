#!/usr/bin/env python3
"""Author V5 (M04: L17-L22) SQL & Databases lessons, build runnable SQLite DB, and validate all analytical queries."""
import json
import sqlite3
from pathlib import Path

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
MANIFEST = json.loads((ROOT / "curriculum/curriculum_manifest.json").read_text(encoding="utf-8"))
LESSON_PATHS = {l["lesson_id"]: ROOT / l["file_path"] for l in MANIFEST["lessons"]}

# --- 1. Create Runnable SQL Schema & Seed ---
SCHEMA_SQL = """
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS app_events;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS category_hierarchy;

CREATE TABLE category_hierarchy (
    category_id INTEGER PRIMARY KEY,
    category_name TEXT NOT NULL,
    parent_category_id INTEGER REFERENCES category_hierarchy(category_id)
);

CREATE TABLE customers (
    customer_id INTEGER PRIMARY KEY,
    full_name TEXT NOT NULL,
    city TEXT NOT NULL,
    signup_date TEXT NOT NULL,
    referral_code TEXT -- deliberately nullable for 3-valued logic exercises
);

CREATE TABLE products (
    product_id INTEGER PRIMARY KEY,
    sku TEXT UNIQUE NOT NULL,
    product_name TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES category_hierarchy(category_id),
    unit_price NUMERIC NOT NULL CHECK (unit_price > 0)
);

CREATE TABLE orders (
    order_id INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(customer_id),
    order_date TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Delivered', 'Cancelled', 'Returned')),
    coupon_code TEXT -- nullable
);

CREATE TABLE order_items (
    order_item_id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(order_id),
    product_id INTEGER NOT NULL REFERENCES products(product_id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price_paid NUMERIC NOT NULL CHECK (unit_price_paid >= 0)
);

CREATE TABLE app_events (
    event_id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL,
    session_id TEXT NOT NULL,
    event_name TEXT NOT NULL,
    event_ts TEXT NOT NULL
);

CREATE INDEX idx_orders_customer_date ON orders(customer_id, order_date);
CREATE INDEX idx_items_order ON order_items(order_id);

-- Seed Category Tree (for Recursive CTE)
INSERT INTO category_hierarchy VALUES
(1, 'All Products', NULL),
(2, 'Grocery', 1),
(3, 'Beverages', 1),
(4, 'Oils & Staples', 2),
(5, 'Coffee & Tea', 3);

-- Seed Customers (Customer 5 has zero orders for LEFT JOIN / Anti-Join exercises)
INSERT INTO customers VALUES
(1, 'Aarav Kulkarni', 'Mumbai', '2026-01-05', 'REF-MUM'),
(2, 'Priya Menon', 'Bengaluru', '2026-01-12', NULL),
(3, 'Rohan Verma', 'Delhi-NCR', '2026-02-03', 'REF-DEL'),
(4, 'Sneha Joshi', 'Pune', '2026-02-14', NULL),
(5, 'Kabir Das', 'Hyderabad', '2026-03-01', NULL);

-- Seed Products
INSERT INTO products VALUES
(101, 'SKU-101', 'Cold-Pressed Almond Oil 1L', 4, 600),
(102, 'SKU-102', 'Artisan Arabica Coffee 500g', 5, 450),
(103, 'SKU-103', 'Organic Basmati Rice 5kg', 4, 800);

-- Seed Orders (multi-month for cohort retention & window functions)
INSERT INTO orders VALUES
(1001, 1, '2026-01-10', 'Delivered', 'WELCOME10'),
(1002, 1, '2026-02-15', 'Delivered', NULL),
(1003, 1, '2026-03-20', 'Delivered', 'SAVE5'),
(1004, 2, '2026-01-18', 'Delivered', NULL),
(1005, 2, '2026-02-22', 'Cancelled', 'WELCOME10'),
(1006, 3, '2026-02-08', 'Delivered', NULL),
(1007, 3, '2026-03-11', 'Delivered', NULL),
(1008, 4, '2026-02-20', 'Delivered', 'WELCOME10');

-- Seed Order Items
INSERT INTO order_items VALUES
(1, 1001, 101, 2, 540),
(2, 1001, 102, 1, 405),
(3, 1002, 103, 1, 800),
(4, 1003, 101, 1, 570),
(5, 1004, 102, 2, 450),
(6, 1005, 103, 1, 720),
(7, 1006, 101, 3, 600),
(8, 1007, 102, 2, 450),
(9, 1008, 103, 2, 720);

-- Seed Funnel Events
INSERT INTO app_events VALUES
(1, 1, 'S1', 'view_product', '2026-03-01 10:00:00'),
(2, 1, 'S1', 'add_to_cart', '2026-03-01 10:02:00'),
(3, 1, 'S1', 'checkout', '2026-03-01 10:04:00'),
(4, 1, 'S1', 'purchase', '2026-03-01 10:05:00'),
(5, 2, 'S2', 'view_product', '2026-03-01 11:00:00'),
(6, 2, 'S2', 'add_to_cart', '2026-03-01 11:03:00'),
(7, 2, 'S2', 'checkout', '2026-03-01 11:06:00'),
(8, 3, 'S3', 'view_product', '2026-03-01 12:00:00'),
(9, 3, 'S3', 'add_to_cart', '2026-03-01 12:05:00'),
(10, 4, 'S4', 'view_product', '2026-03-01 13:00:00');
"""

(ROOT / "sql/schema_and_seed.sql").write_text(SCHEMA_SQL.strip() + "\n", encoding="utf-8")

db_path = ROOT / "sql/bazaarpulse.db"
if db_path.exists():
    db_path.unlink()
conn = sqlite3.connect(db_path)
conn.executescript(SCHEMA_SQL)

# --- 2. Execute & Verify Analytical Queries ---
QUERIES = {
    "q1_null_trap_count": """
        SELECT
            COUNT(*) AS total_orders,
            COUNT(coupon_code) AS orders_with_coupon,
            SUM(CASE WHEN coupon_code != 'WELCOME10' THEN 1 ELSE 0 END) AS naive_not_welcome10,
            SUM(CASE WHEN COALESCE(coupon_code, '') != 'WELCOME10' THEN 1 ELSE 0 END) AS safe_not_welcome10
        FROM orders;
    """,
    "q2_anti_join_no_orders": """
        SELECT c.customer_id, c.full_name, c.city
        FROM customers c
        LEFT JOIN orders o ON c.customer_id = o.customer_id
        WHERE o.order_id IS NULL;
    """,
    "q3_recursive_category_tree": """
        WITH RECURSIVE cat_tree AS (
            SELECT category_id, category_name, parent_category_id, 0 AS depth, category_name AS path
            FROM category_hierarchy
            WHERE parent_category_id IS NULL
            UNION ALL
            SELECT ch.category_id, ch.category_name, ch.parent_category_id, ct.depth + 1, ct.path || ' > ' || ch.category_name
            FROM category_hierarchy ch
            JOIN cat_tree ct ON ch.parent_category_id = ct.category_id
        )
        SELECT category_id, depth, path FROM cat_tree ORDER BY category_id;
    """,
    "q4_window_running_total_and_lag": """
        WITH order_rev AS (
            SELECT o.order_id, o.customer_id, o.order_date,
                   SUM(oi.quantity * oi.unit_price_paid) AS net_rev
            FROM orders o
            JOIN order_items oi ON o.order_id = oi.order_id
            WHERE o.status = 'Delivered'
            GROUP BY o.order_id, o.customer_id, o.order_date
        )
        SELECT
            customer_id, order_id, order_date, net_rev,
            ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date) AS order_seq,
            SUM(net_rev) OVER (PARTITION BY customer_id ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_ltv,
            LAG(net_rev) OVER (PARTITION BY customer_id ORDER BY order_date) AS prev_order_rev
        FROM order_rev
        ORDER BY customer_id, order_date;
    """,
    "q5_cohort_retention": """
        WITH delivered AS (
            SELECT customer_id, strftime('%Y-%m', order_date) AS order_month
            FROM orders
            WHERE status = 'Delivered'
        ),
        first_month AS (
            SELECT customer_id, MIN(order_month) AS cohort_month
            FROM delivered
            GROUP BY customer_id
        ),
        cohort_activity AS (
            SELECT
                f.cohort_month,
                (CAST(strftime('%Y', d.order_month || '-01') AS INTEGER) - CAST(strftime('%Y', f.cohort_month || '-01') AS INTEGER)) * 12
                + (CAST(strftime('%m', d.order_month || '-01') AS INTEGER) - CAST(strftime('%m', f.cohort_month || '-01') AS INTEGER)) AS month_offset,
                COUNT(DISTINCT d.customer_id) AS active_customers
            FROM first_month f
            JOIN delivered d ON f.customer_id = d.customer_id
            GROUP BY f.cohort_month, month_offset
        )
        SELECT
            cohort_month, month_offset, active_customers,
            ROUND(100.0 * active_customers / FIRST_VALUE(active_customers) OVER (PARTITION BY cohort_month ORDER BY month_offset), 1) AS retention_pct
        FROM cohort_activity
        ORDER BY cohort_month, month_offset;
    """,
    "q6_conversion_funnel": """
        SELECT
            COUNT(DISTINCT CASE WHEN event_name = 'view_product' THEN user_id END) AS step1_view,
            COUNT(DISTINCT CASE WHEN event_name = 'add_to_cart' THEN user_id END) AS step2_cart,
            COUNT(DISTINCT CASE WHEN event_name = 'checkout' THEN user_id END) AS step3_checkout,
            COUNT(DISTINCT CASE WHEN event_name = 'purchase' THEN user_id END) AS step4_purchase
        FROM app_events;
    """,
    "q7_explain_query_plan": """
        EXPLAIN QUERY PLAN
        SELECT * FROM orders WHERE customer_id = 1 AND order_date >= '2026-02-01';
    """
}

results = {}
for name, q in QUERIES.items():
    rows = conn.execute(q).fetchall()
    results[name] = rows

# Assertions on real executed outputs
assert results["q1_null_trap_count"] == [(8, 4, 1, 5)], f"Unexpected q1: {results['q1_null_trap_count']}"
assert results["q2_anti_join_no_orders"] == [(5, 'Kabir Das', 'Hyderabad')]
assert len(results["q3_recursive_category_tree"]) == 5
assert results["q3_recursive_category_tree"][-1] == (5, 2, 'All Products > Beverages > Coffee & Tea')
assert results["q4_window_running_total_and_lag"][2] == (1, 1003, '2026-03-20', 570, 3, 2855, 800)
assert results["q5_cohort_retention"] == [
    ('2026-01', 0, 2, 100.0),
    ('2026-01', 1, 1, 50.0),
    ('2026-01', 2, 1, 50.0),
    ('2026-02', 0, 2, 100.0),
    ('2026-02', 1, 1, 50.0),
]
assert results["q6_conversion_funnel"] == [(4, 3, 2, 1)]
assert any("idx_orders_customer_date" in str(r) for r in results["q7_explain_query_plan"])
conn.close()

# Save analytical_queries.sql and verification JSON
sql_file_lines = ["-- BazaarPulse Verified Analytical SQL Suite (SQLite-compatible; PostgreSQL equivalents in lessons)\n"]
for name, q in QUERIES.items():
    sql_file_lines.append(f"-- === {name} ===\n{q.strip()}\n")
(ROOT / "sql/analytical_queries.sql").write_text("\n".join(sql_file_lines), encoding="utf-8")
(ROOT / "verification/v5_sql_verification.json").write_text(json.dumps(results, indent=2), encoding="utf-8")

# --- 3. Author all 6 SQL Lessons (L17-L22) ---
LESSONS_V5 = {
"M04-C17-L17": """# M04-C17-L17: Relational Modeling, Primary/Foreign Keys & Normalization

- **Level:** Beginner | **Prerequisites:** `M01-C02-L02` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Design normalized relational tables (`1NF`, `2NF`, `3NF`) with Primary Keys, Foreign Keys, and `CHECK`/`UNIQUE` constraints.
  2. Read Entity-Relationship Diagrams (ERDs) and identify table grain and cardinality (`1:1`, `1:N`, `M:N`).
  3. Explain why OLTP databases normalize to 3NF while analytical warehouses selectively denormalize into Star Schemas (`M08-C36-L36`).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's early prototype stored customer name, city, product name, unit price, and quantity all in one flat table. When customer Priya Menon moved from Bengaluru to Pune, updating only her latest order left 14 historical rows showing Bengaluru (**update anomaly**), and deleting a test order accidentally erased the only record of a new SKU (**deletion anomaly**).

## 2. Intuition First
Normalization gives **every real-world entity its own home table** (`customers`, `products`, `orders`, `order_items`) so each fact is stored in exactly one place and linked via immutable keys.

## 3. Formal Definitions (Normal Forms)
- **Primary Key (PK):** Uniquely identifies every row (`NOT NULL` + `UNIQUE`). Prefer surrogate integer/UUID keys over mutable natural keys (emails/phone numbers change!).
- **Foreign Key (FK):** Enforces referential integrity by requiring values to exist in the parent table's PK.
- **1NF (Atomic Values):** No repeating groups or comma-separated lists (`"SKU-101, SKU-102"`) in a single cell; every row has a PK.
- **2NF (No Partial Dependency):** Every non-key column depends on the *entire* composite PK (resolved by separating `order_items` from `orders`).
- **3NF (No Transitive Dependency):** Non-key columns depend *only* on the PK, not on another non-key column (e.g., `category_name` belongs in `category_hierarchy`, not repeated in `products`).

## 4. Worked Example (Verified in `sql/schema_and_seed.sql` & `sql/bazaarpulse.db`)
Our runnable BazaarPulse database separates:
- `customers` (grain: 1 row per customer) `1 : N` → `orders` (grain: 1 row per order) `1 : N` → `order_items` (grain: 1 row per order line item) `N : 1` ← `products` `N : 1` ← `category_hierarchy`.
- Notice why `unit_price_paid` is stored on `order_items` in addition to `unit_price` on `products`: **historical price snapshotting!** If `products.unit_price` increases tomorrow, past orders must preserve the exact price the customer actually paid.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **OLTP (3NF):** Maximizes write integrity and eliminates redundant updates (PostgreSQL checkout DB).
- **OLAP / Analytics (Star Schema):** Intentionally denormalizes dimensions (`products` + `category_hierarchy` flattened into `dim_product`) to minimize expensive runtime joins during BI queries (`SRC-011`).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Forgetting `PRAGMA foreign_keys = ON;` in SQLite (SQLite disables FK enforcement by default per connection unless enabled!). PostgreSQL enforces FKs by default.
- **Misconception Check:** *Should historical transaction tables reference `products.unit_price` dynamically instead of storing `unit_price_paid`?* → **No!** Always snapshot transactional price/tax/cost at order time.

## 7. Analogy & Its Limits
- **Analogy:** Normalization is like storing a friend's address in one Contacts app entry and linking to it from calendar invites, rather than hand-writing their address on 50 invitations.
- **Limit:** Over-normalizing to 5NF in analytical warehouses forces 12-way joins that crush dashboard query speed.

## 8. Visual Specification
```mermaid
erDiagram
  CUSTOMERS ||--o{ ORDERS : places
  ORDERS ||--|{ ORDER_ITEMS : contains
  PRODUCTS ||--o{ ORDER_ITEMS : referenced_in
  CATEGORY_HIERARCHY ||--o{ PRODUCTS : classifies
```
*Alt text:* Entity-relationship diagram showing one-to-many links from Customers to Orders, Orders to Order Items, and Category Hierarchy to Products.

## 9. Practice Questions & Complete Solutions
1. **Q1:** A table `student_courses(student_id, course_id, course_title, grade)` has composite PK `(student_id, course_id)`. Which normal form does `course_title` violate?
   - **Solution:** **2NF** — `course_title` depends only on `course_id` (part of the composite key), not on `student_id`. Move `course_title` to a `courses` table.
2. **Q2:** Why are surrogate keys (`customer_id`) safer than using `email` as a Primary Key?
   - **Solution:** Customers change emails; cascading PK updates across millions of historical fact rows is slow and error-prone.

## 10. Revision Summary & References
- Define table grain first, enforce PK/FK constraints, normalize to 3NF for operational writes, and snapshot historical monetary values.
- **References:** `SRC-002` (PostgreSQL Table Expressions), `SRC-011` (Microsoft Learn Star Schema).
""",

"M04-C18-L18": """# M04-C18-L18: SELECT, Filtering, NULL & Three-Valued Logic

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
  F["1. FROM / JOIN"] --> W["2. WHERE\n(Keeps TRUE only; drops FALSE & UNKNOWN)"]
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
""",

"M04-C19-L19": """# M04-C19-L19: Aggregation, GROUP BY, HAVING & Multi-Table Joins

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
| `CROSS JOIN` | Cartesian product ($N \\times M$) | Building a complete `Date × City` calendar spine |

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
  C["customers (5 rows)"] --> LJ["LEFT JOIN orders\non customer_id"]
  O["orders (8 rows)"] --> LJ
  LJ --> AJ["WHERE o.order_id IS NULL\n-> 1 row: Kabir Das"]
```
*Alt text:* Left anti-join flow identifying Kabir Das as the sole customer with zero matching rows in orders.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Table `A` has 1,000 orders; `B` has 3,000 items (3/order); `C` has 2,000 partial payments (2/order). How many rows does `A JOIN B JOIN C` produce?
   - **Solution:** $1{,}000 \\times 3 \\times 2 = \\mathbf{6{,}000}$ rows — inflating `SUM(B.item_rev)` by 2x and `SUM(C.paid)` by 3x! Pre-aggregate `B` and `C` by `order_id` first.
2. **Q2:** When must you use `HAVING` instead of `WHERE`?
   - **Solution:** Whenever filtering on the result of an aggregate function (e.g., `HAVING SUM(net_rev) > 5000` or `HAVING COUNT(*) >= 3`).

## 10. Revision Summary & References
- Check table grain before every join, pre-aggregate parallel child tables, and keep right-table filters inside `ON` for `LEFT JOIN`s.
- **References:** `SRC-002` (PostgreSQL 7.2 Table Expressions).
""",

"M04-C20-L20": """# M04-C20-L20: Subqueries, CTEs & Recursive CTEs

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
  A["Anchor: parent_id IS NULL\n(All Products, depth=0)"] --> W1["Wave 1: Grocery, Beverages\n(depth=1)"]
  W1 --> W2["Wave 2: Oils & Staples, Coffee & Tea\n(depth=2)"]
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
""",

"M04-C21-L21": """# M04-C21-L21: Window Functions: Ranking, Running Totals & Moving Averages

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
  S --> F["ROWS BETWEEN UNBOUNDED PRECEDING\nAND CURRENT ROW"]
  F --> OUT["Emit running_ltv & LAG()\nwithout collapsing rows"]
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
""",

"M04-C22-L22": """# M04-C22-L22: Analytical SQL Patterns: Cohorts, Funnels, Retention & Query Plans

- **Level:** Advanced | **Prerequisites:** `M04-C21-L21` | **Estimated Study Time:** 70 minutes
- **Learning Outcomes:**
  1. Write production-ready **Monthly Cohort Retention** and **Conversion Funnel** queries in SQL.
  2. Read `EXPLAIN` / `EXPLAIN ANALYZE` query plans to diagnose sequential scans vs. B-tree index seeks.
  3. Understand ACID transactions, isolation levels, and why non-sargable predicates (`WHERE YEAR(order_date) = 2026`) disable indexes.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's overall monthly orders look flat, but Tara suspects new-user retention is collapsing while heavy ad spend masks the churn. Mira writes a **Cohort Retention Matrix** and a **4-step Checkout Funnel** in SQL, then checks `EXPLAIN QUERY PLAN` to confirm her date query uses `idx_orders_customer_date` instead of a full table scan.

## 2. Intuition First
- **Cohort Retention** groups users by their *birth month* (first delivered order) and tracks what % return in Month +1, Month +2, etc., separating acquisition volume from true product stickiness.
- **Query Plans** are the database's GPS route — an index lets the engine jump straight to `(customer_id = 1, order_date >= '2026-02-01')` in $O(\\log N)$ instead of reading every single row ($O(N)$).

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
"""
}

for lid, content in LESSONS_V5.items():
    path = LESSON_PATHS[lid]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n", encoding="utf-8")

print("V5 COMPLETE: 6 SQL lessons authored, SQLite DB built & ALL 7 analytical queries verified!")
