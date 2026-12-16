# Role Pathways & Learning Tracks

## 1. Distinguishing Four Core Data Roles

Many beginners conflate data titles because job postings overlap. In mature organizations (including our recurring case company, **BazaarPulse Commerce**), responsibilities divide along four distinct axes:

| Dimension | Data Analyst | Business Intelligence (BI) Analyst | Data Scientist | Data Engineer |
| :--- | :--- | :--- | :--- | :--- |
| **Core Mandate** | Answer business questions, diagnose metric shifts, design experiments, and guide operational decisions | Build governed semantic models, self-serve executive dashboards, and certified KPI reporting layers | Develop predictive/prescriptive statistical or ML models, causal inference frameworks, and ranking algorithms | Architect, build, and monitor reliable data pipelines, warehouses, lakehouses, and streaming infrastructure |
| **Primary Outputs** | Decision memos, ad-hoc SQL/Python analyses, A/B test readouts, root-cause investigations | Star-schema semantic models (Power BI/Tableau), automated executive reports, RLS-governed KPI portals | Production ML models, causal uplift studies, forecasting systems, experimentation platforms | Orchestrated ETL/ELT DAGs, dbt models, Parquet/Iceberg tables, data quality SLAs, APIs |
| **Core Stack** | SQL, Excel/Sheets, Python (Pandas/SciPy), BI tools, statistics | SQL, Power BI (DAX/Power Query), Tableau (LODs), dimensional modeling | Python/R, SQL, statistical modeling, scikit-learn/PyTorch, causal inference | SQL, Python/Scala, Airflow/Dagster, dbt, Spark, cloud warehouses (BigQuery/Snowflake/Redshift) |
| **Typical Stakeholder Question** | *"Why did Bengaluru repeat order rate drop 4.2% after the fee change?"* | *"Give regional managers a daily drill-down dashboard with certified Gross Margin."* | *"Which customers are at highest churn risk next month, and which offer maximizes incremental retention?"* | *"Ensure raw checkout events land in the warehouse within 5 minutes with zero duplicate order IDs."* |
| **Failure Mode if Weak** | Denominator errors, p-hacking, misleading charts, unactionable trivia | Slow/broken dashboards, conflicting KPI definitions across teams | Data leakage, overfitted models that fail in production, unmeasured bias | Broken pipelines, silent schema drift, runaway cloud compute bills |

## 2. Three Mastery Tracks

### Track A — Beginner Foundations (Estimated: 60–80 Study Hours)
- **Target Learner:** Career switcher, undergraduate, or operations/finance professional starting from zero code.
- **Modules:** `M01` (Data Literacy & Math) → `M02` (Core Descriptive & Inferential Stats, `L06–L09`) → `M03` (Excel & Google Sheets, `L12–L16`) → `M04` (SQL Foundations, `L17–L19`) → `M07` (`L32` Visual Perception).
- **Exit Milestone:** Clean a messy 1,000-row retail ledger in Excel and SQL, build a Pivot Dashboard, and write a 1-page executive summary without denominator errors.

### Track B — Intermediate Job-Ready Analyst (Estimated: 100–130 Study Hours)
- **Target Learner:** Junior analyst or Track A graduate preparing for Product, Marketing, Operations, or BI Analyst roles.
- **Modules:** `M02` (`L10–L11`) → `M04` (`L20–L22` Window Functions, CTEs, Cohorts) → `M05` (Python: NumPy/Pandas/SciPy) → `M06` (Data Cleaning & EDA) → `M07` (`L33–L35` Matplotlib/Seaborn/Storytelling) → `M08` (Power BI/Tableau Star Schema, DAX, LODs) → `M09` (Business & Industry Analytics).
- **Exit Milestone:** Deliver an end-to-end cohort retention analysis, a star-schema BI dashboard spec, and a Python-validated EDA notebook with a formal decision log.

### Track C — Advanced Senior & Full-Stack Analyst (Estimated: 90–120 Study Hours)
- **Target Learner:** Practicing analyst advancing to Senior/Staff Analyst, Analytics Manager, or Product Analytics Lead.
- **Modules:** `M10` (Regression Diagnostics, Forecasting, Clustering, A/B Testing at Scale, Causal Inference) → `M11` (Parquet/APIs, ELT/dbt, Git, Cloud Cost) → `M12` (Governance, DPDP/GDPR Privacy, AI-Assisted Verification, Capstone).
- **Exit Milestone:** Design and audit a quasi-experimental Difference-in-Differences evaluation, author a dbt-ready data contract, and defend an executive strategy deck under stakeholder scrutiny.

## 3. Role-Specific Custom Pathways
- **Product / Growth Analyst:** `M01` → `M02` → `M04` (heavy `L21–L22`) → `M05` → `M07` → `M09` (`L41–L42, L45`) → `M10` (`L49–L50`).
- **BI & Reporting Analyst:** `M01` → `M03` → `M04` → `M06` → `M07` → `M08` (all) → `M09` (`L41, L43`) → `M12` (`L55`).
- **Operations & Supply Chain Analyst:** `M01` → `M02` → `M03` → `M04` → `M05` → `M06` → `M09` (`L43`) → `M10` (`L47–L48`).
- **Financial & Risk Analyst:** `M01` → `M02` → `M03` (heavy `L14–L16`) → `M04` → `M05` → `M09` (`L41, L44`) → `M10` (`L46, L48`) → `M12` (`L55–L56`).
