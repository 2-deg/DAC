# M11-C52-L52: ETL vs ELT, Warehouses, Data Lakes & Lakehouses

- **Level:** Advanced | **Prerequisites:** `M11-C51-L51`, `M08-C36-L36` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Contrast **ETL** (transform before load) with **ELT** (load raw first, transform inside scalable cloud SQL warehouses).
  2. Distinguish **OLTP Databases**, **Cloud Data Warehouses**, **Data Lakes**, and **Lakehouses** (Medallion Architecture: Bronze / Silver / Gold).
  3. Identify when an analyst needs a warehouse vs. an embedded analytical engine (DuckDB/Polars).

## 1. Motivating Problem (BazaarPulse Commerce)
Running heavy 12-month cohort SQL queries directly against BazaarPulse's live PostgreSQL checkout database locks tables and slows down customer payments! Dev Sharma replicates checkout tables into a dedicated **Cloud Data Warehouse** via **ELT**, isolating analytical workloads from live customer traffic.

## 2. Architectural Comparison
| Architecture | Data Types | Compute/Storage | Primary Strength |
| :--- | :--- | :--- | :--- |
| **OLTP (PostgreSQL/MySQL)** | Structured | Coupled, row-oriented | Fast single-row transactions (checkout, payments) |
| **Cloud Warehouse (BigQuery/Snowflake/Redshift)** | Structured/Semi | Decoupled, columnar MPP | High-concurrency SQL BI & governed reporting |
| **Data Lake (S3/GCS/ADLS)** | All (Parquet/JSON/Images) | Cheap object storage | Massive low-cost raw storage & ML workloads |
| **Lakehouse (Iceberg / Delta Lake)** | All + ACID tables | Open Parquet + SQL engines | Warehouse reliability on open lake storage without lock-in |

## 3. Medallion Architecture (Bronze → Silver → Gold)
- **Bronze (Raw):** Exact immutable copy of source data (never overwritten; enables full replay if logic changes!).
- **Silver (Cleaned/Conformed):** Deduplicated, typed, timezone-standardized, validated tables (`bazaarpulse_orders_clean`).
- **Gold (Business Marts):** Star-schema Facts & Dimensions (`fact_order_lines`, `dim_customer`) powering certified BI dashboards.

## 4. Common Mistakes & Misconception Checks
- **Mistake 1:** Running unoptimized BI dashboards directly on production OLTP databases.
- **Misconception Check:** *Why did modern analytics shift from ETL to ELT?* → Cloud storage became cheap and MPP cloud warehouses became fast enough to transform raw data in SQL/dbt while keeping raw Bronze data intact for future reprocessing!

## 5. Analogy & Its Limits
- **Analogy:** Medallion layers are like a restaurant kitchen: Bronze = raw delivered crates in cold storage; Silver = washed, peeled, inspected ingredients; Gold = plated dishes served to guests.
- **Limit:** Small startups with `< 5 GB` of data do not need a complex 10-tool distributed Lakehouse — PostgreSQL read-replica + DuckDB/dbt is vastly simpler and cheaper!

## 6. Visual Specification
```mermaid
flowchart LR
  OLTP["OLTP Checkout DB"] -->|"Extract & Load (ELT)"| BRZ["Bronze: Raw Immutable"]
  BRZ -->|"SQL / dbt Clean"| SLV["Silver: Validated Entities"]
  SLV -->|"Star Schema"| GLD["Gold: Certified BI Marts"]
```
*Alt text:* Modern ELT Medallion pipeline flowing from OLTP source into Bronze, Silver, and Gold analytical layers.

## 7. Practice Questions & Complete Solutions
1. **Q1:** Why is keeping an immutable Bronze layer critical when a bug is found in last month's cleaning logic?
   - **Solution:** You can fix the SQL/dbt transformation and re-run Bronze → Silver → Gold cleanly without losing original raw records.
2. **Q2:** What key capability do table formats like Apache Iceberg and Delta Lake add to a raw Data Lake?
   - **Solution:** **ACID transactions, schema enforcement, and time-travel versioning** directly over Parquet files in object storage.

## 8. Revision Summary & References
- Never query live OLTP for heavy BI; adopt ELT with Bronze/Silver/Gold layers so raw truth is preserved and business marts stay clean.
- **References:** `SRC-011` (Microsoft Learn Dimensional Warehousing), `SRC-016` (Airbnb Analytical Warehouse Architecture).
