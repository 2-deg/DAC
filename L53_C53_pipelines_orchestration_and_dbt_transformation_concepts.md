# M11-C53-L53: Pipelines, Orchestration & dbt Transformation Concepts

- **Level:** Advanced | **Prerequisites:** `M11-C52-L52`, `M04-C20-L20` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Understand **DAG-based Orchestration** (Airflow/Dagster concepts: dependencies, retries, SLAs, idempotency, backfills).
  2. Apply core **dbt (data build tool)** principles: modular SQL models (`ref()`), `staging → intermediate → mart` layers, schema tests (`unique`, `not_null`, `relationships`), and auto-generated lineage docs.
  3. Explain why **Idempotency** prevents duplicate revenue when a failed nightly pipeline retries.

## 1. Motivating Problem (BazaarPulse Commerce)
A cron-scheduled SQL script crashes halfway through loading Tuesday's orders and auto-retries — appending Tuesday's rows **twice**! Dev Sharma refactors the script into an **idempotent** `DELETE + INSERT` (or `MERGE` / dbt incremental model) orchestrated in a DAG with automated `unique(order_id)` and `not_null` tests (`SRC-016`).

## 2. Core Engineering Concepts for Analysts
- **Idempotency:** Running the exact same pipeline for `2026-10-15` once, twice, or ten times produces the **exact same table state** (zero duplicate rows!).
- **dbt Transformation Workflow:**
  - Every SQL file is a `SELECT` statement (no boilerplate `CREATE TABLE` DDL); `{{ ref('stg_orders') }}` builds the dependency DAG automatically.
  - **Built-in Automated Data Tests:** `unique`, `not_null`, `accepted_values`, `relationships` (referential integrity) — run right after every build so broken models stop *before* refreshing BI dashboards!
  - **Materializations:** `view` (lightweight staging), `table` (rebuilt cleanly for marts), `incremental` (appends/merges only new dates for huge multi-billion-row fact tables).

## 3. Worked Example: Conceptual dbt Model & Test YAML
```sql
-- models/marts/fct_delivered_orders.sql (illustrative dbt SQL)
SELECT
    o.order_id,
    o.customer_id,
    o.order_date,
    SUM(oi.quantity * oi.unit_price_paid) AS net_revenue_inr
FROM {{ ref('stg_orders') }} o
JOIN {{ ref('stg_order_items') }} oi ON o.order_id = oi.order_id
WHERE o.status = 'Delivered'
GROUP BY 1, 2, 3
```
Paired with `schema.yml` asserting `order_id` is `unique` and `not_null`, and `customer_id` passes `relationships` against `dim_customers`.

## 4. Common Mistakes & Misconception Checks
- **Mistake 1:** Using un-orchestrated `cron` jobs scheduled at 2:00 AM, 2:30 AM, 3:00 AM hoping Step 1 finishes before Step 2 starts! When Step 1 runs slow, Step 2 reads empty tables. Use DAG dependencies instead.
- **Misconception Check:** *Does dbt extract data from external REST APIs?* → **No!** dbt handles the **`T` (Transform)** layer inside your warehouse; ingestion tools (Fivetran, Airbyte, Meltano, custom Python) handle `E` and `L`.

## 5. Analogy & Its Limits
- **Analogy:** Idempotency is an elevator call button — pressing it 5 times still calls the elevator once cleanly rather than sending 5 duplicate elevators!
- **Limit:** Incremental dbt models require careful lookback windows (e.g., re-merging the last 3 days) to catch late-arriving cancellations or payment refunds!

## 6. Visual Specification
```mermaid
flowchart LR
  EXT["Ingestion (EL)"] --> STG["dbt: stg_orders
(View: Rename & Cast)"]
  STG --> MRT["dbt: fct_delivered_orders
(Table / Incremental)"]
  MRT --> TST["Automated Tests:
unique, not_null, freshness"]
  TST -->|PASS| BI["Refresh BI Dashboard"]
  TST -->|FAIL| ALT["Alert Slack & Block Publish"]
```
*Alt text:* dbt transformation DAG showing staging, mart build, automated quality tests, and conditional BI publish or alert.

## 7. Practice Questions & Complete Solutions
1. **Q1:** Why should an incremental order model reprocess the last 3–7 days instead of strictly `WHERE order_date = CURRENT_DATE`?
   - **Solution:** Late-arriving updates (order cancellations, returns, delayed webhook events) modify recent historical dates; a lookback window with `MERGE` keeps recent days accurate.
2. **Q2:** What four core schema tests come built into dbt out of the box?
   - **Solution:** `unique`, `not_null`, `accepted_values`, and `relationships`.

## 8. Revision Summary & References
- Design idempotent DAG pipelines, modularize SQL in dbt with `ref()`, and gate BI refreshes behind automated uniqueness/null/freshness tests.
- **References:** `SRC-016` (Airbnb Wall Decoupled Data Quality Checks & Airflow DAG Design).
