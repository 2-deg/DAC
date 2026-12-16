# End-to-End Portfolio Projects (V13)

Six structured, business-first portfolio projects spanning Beginner, Intermediate, and Advanced tracks. Every project links directly to verified datasets and reference solutions in this repository.

## Project 1 (Beginner): BazaarPulse Excel Operations Scorecard
- **Brief:** Build an automated 3-tab Excel model (`Raw_Orders`, `Product_Catalog`, `KPI_Summary`) reconciling Net Delivered Revenue by City (`₹10,855.00`) without manual copy-paste.
- **Dataset:** `excel/workbooks/BazaarPulse_Excel_Practice.xlsx`
- **Deliverables:** Live formula workbook (`INDEX/MATCH` or `XLOOKUP`, `SUMIFS`, `COUNTIFS`, `IFERROR`), zero-variance Reconciliation Check cell, and 1-page PDF summary.
- **Rubric (100 pts):** Formula accuracy (35), zero hardcoded numbers (20), reconciliation check (20), executive readability (25).

## Project 2 (Beginner-Intermediate): SQL Cohort Retention & Funnel Audit
- **Brief:** Tara suspects flat top-line orders are hiding churn. Query the relational database to deliver a Monthly Cohort Retention table, a 4-step Checkout Funnel, an Inactive-Customer Anti-Join list, and an `EXPLAIN QUERY PLAN` index audit.
- **Dataset & Reference Solution:** `sql/bazaarpulse.db`, `sql/analytical_queries.sql`
- **Extension:** Rewrite queries for PostgreSQL 16 using `DATE_TRUNC` and `FILTER (WHERE ...)`, and add a strict timestamp-ordered funnel.

## Project 3 (Intermediate): End-to-End Messy Data Cleaning, EDA & Executive Story
- **Brief:** Ingest `datasets/bazaarpulse_orders_raw.csv` (512 messy rows), diagnose all 6 injected defects including MNAR ratings and legitimate B2B outliers, produce a reproducible Python cleaning script, a JSON Decision Log with SHA-256 checksums, and 2 accessible Matplotlib/Seaborn visuals.
- **Reference Solution:** `data_cleaning/clean_bazaarpulse.py`, `visualization/charts/fig2_b2c_order_distribution.png`
- **Rubric:** Defect detection completeness (30), outlier & MNAR judgment (25), code reproducibility (25), accessible storytelling (20).

## Project 4 (Intermediate-Advanced): Governed Star-Schema BI Dashboard
- **Brief:** Implement the BazaarPulse Operations Executive Dashboard (`business_intelligence/bazaarpulse_bi_dashboard_spec.md`) in Power BI or Tableau with Star Schema, `dim_date`, DAX/LOD metrics, Dynamic RLS for 5 Hub Managers, and a signed 6-gate validation checklist.
- **Rubric:** Star schema purity (30), DAX/LOD denominator accuracy (30), RLS & governance (20), visual clarity (20).

## Project 5 (Advanced): Checkout A/B Experiment Readout with CUPED & Guardrails
- **Brief:** Analyze `datasets/bazaarpulse_ab_test_checkout.csv` (2,000 users): run SRM check, compute conversion lift & Welch $t$-test on spend, apply CUPED using `pre_30d_spend_inr` to quantify variance reduction, check `support_ticket_guardrail`, and issue a Ship / Hold memo.
- **Extension:** Compute minimum required sample size for 80% power at a `+1.5 pp` MDE and run a 1,000-trial bootstrap CI.

## Project 6 (Advanced Capstone): Geo Billboard Causal Lift (DiD) & Censored Inventory Forecast
- **Brief:** Combine `datasets/bazaarpulse_did_billboard_cities.csv` (verify pre-trends across weeks 1–8 and estimate Pune's causal DiD lift across weeks 9–16) with `datasets/bazaarpulse_inventory_demand.csv` (adjust stockout-censored days, compute WAPE vs Seasonal Naive, and size 95% Safety Stock per SKU).
- **Deliverables:** Reproducible Python script + 2-page BLUF Executive Decision Memo quantifying billboard ROI and inventory working-capital savings.
