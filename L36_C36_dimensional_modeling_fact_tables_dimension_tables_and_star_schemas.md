# M08-C36-L36: Dimensional Modeling: Fact Tables, Dimension Tables & Star Schemas

- **Level:** Intermediate | **Prerequisites:** `M04-C17-L17` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Classify model tables into **Fact Tables** (events/measurements) and **Dimension Tables** (descriptive attributes for filtering/grouping) (`SRC-011`).
  2. Design a Kimball **Star Schema** with surrogate keys, a dedicated `dim_date` table, and single-direction one-to-many (`1:*`) relationships.
  3. Distinguish Slowly Changing Dimensions (**SCD Type 1** overwrite vs. **SCD Type 2** historical row versioning) and Role-Playing Dimensions (`SRC-011`).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira connects Power BI directly to 11 normalized 3NF OLTP tables (`orders`, `order_items`, `products`, `subcategories`, `categories`, `brands`, ...). Every slicer click takes 14 seconds, and joining two fact tables (`fact_orders` and `fact_returns`) creates an ambiguous bi-directional filter loop that inflates revenue! Refactoring into a **Star Schema** cuts query time to 0.3 seconds and eliminates filter ambiguity.

## 2. Intuition First
- **Dimension tables** answer *Who, What, Where, When* — wide, descriptive, short row count (`dim_customer`, `dim_product`, `dim_date`, `dim_city`).
- **Fact tables** answer *How much, How many* — narrow, numeric, millions of rows (`fact_order_lines`: foreign keys + `qty`, `net_revenue_inr`, `cogs_inr`).
- In a **Star Schema**, every Dimension sits on the points of the star filtering the central Fact table in **one clean downward hop** (`SRC-011`).

## 3. Formal Design Rules (`SRC-011`)
1. **Define Explicit Grain First:** e.g., `fact_order_lines` = 1 row per order line item. Never mix order-header shipping fees with line-item rows without allocating or separating into `fact_orders`.
2. **Star vs. Snowflake:** Power BI's VertiPaq columnar engine compresses flat denormalized dimensions far better than multi-hop snowflake chains (`SRC-011`).
3. **Dedicated `dim_date` Table:** Always create a contiguous calendar table (no missing days) marked as the Date Table so Time Intelligence (`YTD`, `SAMEPERIODLASTYEAR`) works reliably.
4. **Slowly Changing Dimensions (`SRC-011`):**
   - **SCD Type 1:** Overwrite attribute in place (fixes typos; erases history).
   - **SCD Type 2:** Close old row (`effective_end_date`, `is_current = FALSE`) and insert a new surrogate-keyed row so historical sales stay tied to the customer's *original* city/tier!
5. **Role-Playing Dimensions (`SRC-011`):** When `fact_orders` has both `order_date_key` and `delivery_date_key`, either create an **active** relationship on `order_date_key` + **inactive** relationship on `delivery_date_key` (activated in DAX via `USERELATIONSHIP`), or duplicate `dim_date` with self-describing column names (`Ship Year`).

## 4. Worked Example: BazaarPulse Star Schema
- Central Fact: `fact_order_lines(order_line_key, order_date_key, delivery_date_key, customer_sk, product_sk, city_sk, qty, net_revenue_inr, cogs_inr)`
- Dimensions: `dim_date`, `dim_customer` (SCD Type 2 on `loyalty_tier`), `dim_product` (flattened SKU + Category + Brand), `dim_city` (City + Region + Hub Manager).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Star Schema:** Almost every Power BI, Tableau, Looker, and cloud warehouse analytical mart.
- **When NOT to use Star Schema:** High-concurrency transactional checkout apps (use 3NF OLTP to prevent update anomalies).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Turning on **Bi-Directional Cross-Filtering** everywhere to "make slicers work" — introduces ambiguous filter paths and severe VertiPaq performance degradation (`SRC-011`).
- **Misconception Check:** *Should you load raw Excel/CSV flat files with 80 repeated customer columns directly into Power BI without splitting into Facts & Dimensions?* → **No** — massive memory bloat, broken Time Intelligence, and fragile DAX.

## 7. Analogy & Its Limits
- **Analogy:** A Star Schema is a **hub-and-spoke airport network** — every city (dimension) flies nonstop in 1 hop to the central hub (fact table), rather than 4 layovers (snowflake).
- **Limit:** Multi-fact models (e.g., `fact_sales` + `fact_budget` at monthly grain) require **conformed dimensions** (`dim_date`, `dim_city`) shared cleanly across both facts ("Galaxy / Constellation Schema").

## 8. Visual Specification
```mermaid
erDiagram
  DIM_DATE ||--o{ FACT_ORDER_LINES : "1:* (order_date_key)"
  DIM_CUSTOMER ||--o{ FACT_ORDER_LINES : "1:* (customer_sk)"
  DIM_PRODUCT ||--o{ FACT_ORDER_LINES : "1:* (product_sk)"
  DIM_CITY ||--o{ FACT_ORDER_LINES : "1:* (city_sk)"
```
*Alt text:* Star schema diagram with four dimension tables (Date, Customer, Product, City) filtering a central Fact Order Lines table via one-to-many relationships.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Customer Priya upgrades from `Silver` to `Gold` tier on July 1. Finance wants Jan–Jun revenue reported under `Silver` and Jul–Dec under `Gold`. Which SCD type is required?
   - **Solution:** **SCD Type 2** (versioned rows with surrogate `customer_sk` and effective date ranges).
2. **Q2:** Why does Microsoft Learn recommend single-direction `1:*` relationships over bi-directional filtering (`SRC-011`)?
   - **Solution:** Single-direction filtering prevents ambiguous filter propagation loops across multi-fact models and executes significantly faster in VertiPaq.

## 10. Revision Summary & References
- Separate descriptive Dimensions from quantitative Facts, flatten into a Star Schema, include a contiguous `dim_date`, and use SCD Type 2 when historical attributes matter.
- **References:** `SRC-011` (Microsoft Learn: Understand Star Schema & Model Relationships in Power BI).
