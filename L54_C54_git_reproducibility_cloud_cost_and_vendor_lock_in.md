# M11-C54-L54: Git, Reproducibility, Cloud Cost & Vendor Lock-In

- **Level:** Advanced | **Prerequisites:** `M11-C53-L53` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Use **Git** (`branch`, `commit`, `pull request`, `.gitignore`, code review) to version SQL queries, Python scripts, and dbt models safely.
  2. Control **cloud analytics compute costs** (avoiding `SELECT *`, partitioning/clustering, query dry-runs, warehouse auto-suspend) without inventing static vendor prices.
  3. Evaluate **vendor lock-in** trade-offs (open Parquet/Iceberg + ANSI SQL vs. proprietary dialects and bundled ecosystems).

## 1. Motivating Problem (BazaarPulse Commerce)
An analyst runs `SELECT * FROM raw_clickstream` (a 12 TB unpartitioned table) 15 times while debugging a filter in a pay-per-byte cloud warehouse — burning the entire team's monthly query budget in one afternoon! Partitioning by `event_date`, selecting only 3 needed columns, and previewing via `LIMIT` on a single day's partition cuts scanned data by **99.5%**.

## 2. Git & Reproducibility Discipline for Analysts
- **Never commit:** `.env` secrets, raw PII CSVs, huge binary `.xlsx`/`.db` dumps (put them in `.gitignore`!).
- **Always commit:** Clean `.sql`, `.py`, `requirements.txt`, `README.md`, and deterministic seed scripts via small feature branches (`git checkout -b feat/cohort-sql`) reviewed via Pull Requests.
- **Reproducibility Checklist:** Pinned library versions + fixed random seeds (`default_rng(42)`) + relative paths + documented data snapshot timestamp / SHA-256 checksum!

## 3. Cloud Cost Hygiene & Vendor Lock-In
*(Note: Cloud compute and storage unit prices change frequently by region and contract tier; always consult official vendor calculators rather than relying on static numbers.)*
- **Four Universal Cost Controls:**
  1. **Never `SELECT *`** on columnar cloud warehouses (you pay per column scanned!).
  2. **Require Partition Filters** (`WHERE event_date BETWEEN ...`) so queries prune 99% of historical partitions.
  3. **Auto-Suspend Idle Compute** (e.g., suspend warehouse after 60 seconds of inactivity) and set per-query byte/credit caps.
  4. **Materialize Repeated Dashboard Joins** into Gold tables rather than re-joining 500M rows on every executive click!
- **Mitigating Vendor Lock-In:** Store canonical data in open **Parquet / Iceberg / Delta** formats, keep business logic in portable **ANSI SQL / dbt**, and separate storage from proprietary BI-only calculation layers whenever feasible.

## 4. Common Mistakes & Misconception Checks
- **Mistake 1:** Assuming `SELECT * FROM huge_table LIMIT 10` is free in columnar warehouses like BigQuery — **`LIMIT` does NOT reduce bytes scanned** in many serverless engines unless paired with a partition filter or table preview API!
- **Misconception Check:** *Does Git delete a committed API key if you remove it in a second commit?* → **No!** It remains permanently in Git history — you must immediately **revoke & rotate the key**!

## 5. Analogy & Its Limits
- **Analogy:** Running `SELECT *` without a date partition filter is like photocopying an entire 10-floor library just to read one paragraph on Page 4.
- **Limit:** Avoiding *all* vendor-specific features can sometimes sacrifice genuine productivity gains (e.g., native ML/search integrations); evaluate lock-in pragmatically by exit cost vs. speed gained.

## 6. Visual Specification
```mermaid
flowchart LR
  CODE["SQL / Python / dbt"] --> GIT["Git Branch + PR Review
(.gitignore secrets & PII)"]
  GIT --> COST["Cost Guardrails:
Select Needed Cols + Partition Filter"]
  COST --> OPEN["Open Formats (Parquet/SQL)
Reduce Vendor Lock-In"]
```
*Alt text:* Engineering hygiene flow combining Git PR workflows, partition/column cost controls, and open storage formats.

## 7. Practice Questions & Complete Solutions
1. **Q1:** Why does `SELECT order_id, net_rev FROM orders WHERE order_date = '2026-10-01'` cost ~100x less than `SELECT * FROM orders` on a partitioned columnar warehouse?
   - **Solution:** Partition pruning skips ~364 days of data, and columnar projection reads only 2 columns instead of all 50+ columns!
2. **Q2:** You accidentally committed `db_password` to a Git repo. What is your #1 immediate action?
   - **Solution:** **Revoke and rotate the password immediately** (and then scrub Git history if needed, assuming any pushed secret is already compromised).

## 8. Revision Summary & References
- Version all analytical code in Git, never commit secrets or PII, prune partitions and columns to control cloud spend, and favor open formats.
- **References:** `SRC-007` (Columnar Pushdown), `SRC-005` (Portable Analytical SQL).
