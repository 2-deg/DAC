# M04-C17-L17: Relational Modeling, Primary/Foreign Keys & Normalization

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
