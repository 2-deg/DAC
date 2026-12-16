# Data Analytics Universe — Prerequisite DAG

- **Total Modules:** 12
- **Total Chapters / Core Lessons:** 60
- **Total Prerequisite Edges:** 80
- **Cycle Verification:** PASSED (Kahn's topological sort verified 0 cycles).

## Module-Level Dependency Graph
```mermaid
flowchart TD
  M01["M01: Data Literacy & Math"]
  M02["M02: Probability & Statistics"]
  M03["M03: Excel & Google Sheets"]
  M04["M04: SQL & Databases"]
  M05["M05: Python for Analytics"]
  M06["M06: Data Cleaning & EDA"]
  M07["M07: Visualization & Storytelling"]
  M08["M08: Business Intelligence"]
  M09["M09: Business & Industry Analytics"]
  M10["M10: Advanced Analytics & Causal"]
  M11["M11: Data Engineering & Cloud"]
  M12["M12: Governance, Privacy & AI"]
  M01 --> M02
  M01 --> M03
  M01 --> M04
  M01 --> M05
  M02 --> M06
  M04 --> M05
  M05 --> M06
  M06 --> M07
  M03 --> M08
  M04 --> M08
  M07 --> M08
  M08 --> M09
  M04 --> M09
  M02 --> M10
  M05 --> M10
  M09 --> M10
  M05 --> M11
  M08 --> M11
  M11 --> M12
  M08 --> M12
  M09 --> M12
```

## Complete Lesson Prerequisite Table

| Lesson ID | Module | Title | Level | Prerequisites |
| :--- | :--- | :--- | :--- | :--- |
| `M01-C01-L01` | M01 | Data Types, Measurement Scales & Representation | Beginner | None (Entry Point) |
| `M01-C02-L02` | M01 | Data Lifecycle, Sampling Frames & Quality Dimensions | Beginner | M01-C01-L01 |
| `M01-C03-L03` | M01 | Ratios, Percentages, Weighted Averages & Denominator Traps | Beginner | M01-C01-L01 |
| `M01-C04-L04` | M01 | Algebra, Functions, Growth Rates & Logarithms for Analysts | Beginner | M01-C03-L03 |
| `M01-C05-L05` | M01 | Vectors, Matrices, Calculus & Optimization Intuition | Beginner | M01-C04-L04 |
| `M02-C06-L06` | M02 | Descriptive Statistics, Shape & Probability Distributions | Beginner-Intermediate | M01-C03-L03 |
| `M02-C07-L07` | M02 | Conditional Probability, Bayes' Theorem & Base-Rate Fallacies | Beginner-Intermediate | M02-C06-L06 |
| `M02-C08-L08` | M02 | Random Variables, Expectation, Variance & Covariance | Beginner-Intermediate | M02-C06-L06, M02-C07-L07 |
| `M02-C09-L09` | M02 | Sampling Distributions, Central Limit Theorem & Confidence Intervals | Beginner-Intermediate | M02-C08-L08 |
| `M02-C10-L10` | M02 | Hypothesis Testing, p-Values, Effect Sizes, Power & Multiple Comparisons | Beginner-Intermediate | M02-C09-L09 |
| `M02-C11-L11` | M02 | Nonparametric Tests, Correlation, Confounding & Simpson's Paradox | Beginner-Intermediate | M02-C10-L10 |
| `M03-C12-L12` | M03 | Spreadsheet Architecture, Cell References & Data Type Hygiene | Beginner-Intermediate | M01-C01-L01 |
| `M03-C13-L13` | M03 | Text, Date, Logical & Conditional Aggregation (SUMIFS/COUNTIFS) | Beginner-Intermediate | M03-C12-L12 |
| `M03-C14-L14` | M03 | Lookup Mastery: VLOOKUP, INDEX-MATCH & XLOOKUP | Beginner-Intermediate | M03-C13-L13 |
| `M03-C15-L15` | M03 | Dynamic Arrays (FILTER, SORT, UNIQUE, LET) & Spilled Ranges | Beginner-Intermediate | M03-C14-L14 |
| `M03-C16-L16` | M03 | Pivot Tables, Power Query, Auditing & Executive Dashboards | Beginner-Intermediate | M03-C15-L15 |
| `M04-C17-L17` | M04 | Relational Modeling, Primary/Foreign Keys & Normalization | Beginner-Advanced | M01-C02-L02 |
| `M04-C18-L18` | M04 | SELECT, Filtering, NULL & Three-Valued Logic | Beginner-Advanced | M04-C17-L17 |
| `M04-C19-L19` | M04 | Aggregation, GROUP BY, HAVING & Multi-Table Joins | Beginner-Advanced | M04-C18-L18 |
| `M04-C20-L20` | M04 | Subqueries, CTEs & Recursive CTEs | Beginner-Advanced | M04-C19-L19 |
| `M04-C21-L21` | M04 | Window Functions: Ranking, Running Totals & Moving Averages | Beginner-Advanced | M04-C20-L20 |
| `M04-C22-L22` | M04 | Analytical SQL Patterns: Cohorts, Funnels, Retention & Query Plans | Beginner-Advanced | M04-C21-L21 |
| `M05-C23-L23` | M05 | Python Fundamentals, Collections, Files & Environments | Intermediate | M01-C04-L04 |
| `M05-C24-L24` | M05 | NumPy Arrays, Vectorization & Broadcasting | Intermediate | M05-C23-L23, M01-C05-L05 |
| `M05-C25-L25` | M05 | Pandas Core: Indexing, Selection, Filtering & Method Chaining | Intermediate | M05-C24-L24 |
| `M05-C26-L26` | M05 | Pandas GroupBy, Joins, Reshaping & Time-Series Analysis | Intermediate | M05-C25-L25, M04-C19-L19 |
| `M05-C27-L27` | M05 | Polars, SciPy, Statsmodels & Tool Selection (SQL vs Excel vs Python) | Intermediate | M05-C26-L26 |
| `M06-C28-L28` | M06 | Systematic Data Profiling & Missingness Mechanisms (MCAR/MAR/MNAR) | Intermediate | M05-C25-L25, M02-C06-L06 |
| `M06-C29-L29` | M06 | Deduplication, Unit Harmonization, Dates & Schema Drift | Intermediate | M06-C28-L28 |
| `M06-C30-L30` | M06 | Outliers, Join Explosions, Data Leakage & Validation Contracts | Intermediate | M06-C29-L29 |
| `M06-C31-L31` | M06 | Structured Exploratory Data Analysis (EDA) & Decision Logs | Intermediate | M06-C30-L30 |
| `M07-C32-L32` | M07 | Visual Perception, Preattentive Attributes & Chart Selection | Intermediate | M06-C31-L31 |
| `M07-C33-L33` | M07 | Visualizing Distributions, Comparisons, Relationships & Time Series | Intermediate | M07-C32-L32 |
| `M07-C34-L34` | M07 | Matplotlib, Seaborn & Plotly: Production-Grade Code Patterns | Intermediate | M07-C33-L33, M05-C25-L25 |
| `M07-C35-L35` | M07 | Uncertainty, Accessibility, Misleading Charts & Executive Narrative | Intermediate | M07-C34-L34 |
| `M08-C36-L36` | M08 | Dimensional Modeling: Fact Tables, Dimension Tables & Star Schemas | Intermediate-Advanced | M04-C17-L17 |
| `M08-C37-L37` | M08 | Power BI Semantic Models, Filter Context & DAX Fundamentals | Intermediate-Advanced | M08-C36-L36, M03-C16-L16 |
| `M08-C38-L38` | M08 | Measures vs Calculated Columns, Time Intelligence & Power Query | Intermediate-Advanced | M08-C37-L37 |
| `M08-C39-L39` | M08 | Tableau Calculated Fields, Table Calcs & LOD Expressions | Intermediate-Advanced | M08-C36-L36, M07-C32-L32 |
| `M08-C40-L40` | M08 | Dashboard Interaction, Refresh, Row-Level Security & BI Governance | Intermediate-Advanced | M08-C38-L38, M08-C39-L39 |
| `M09-C41-L41` | M09 | KPI Trees, Metric Architecture & Unit Economics (CAC, LTV, Margin) | Intermediate-Advanced | M01-C03-L03, M08-C36-L36 |
| `M09-C42-L42` | M09 | Product, Marketing & Growth Analytics: Funnels, Cohorts & Churn | Intermediate-Advanced | M09-C41-L41, M04-C22-L22 |
| `M09-C43-L43` | M09 | Retail, Operations & Supply Chain Analytics: Inventory & Demand | Intermediate-Advanced | M09-C41-L41 |
| `M09-C44-L44` | M09 | Finance, Healthcare, HR & Public-Sector Analytics (India & Global) | Intermediate-Advanced | M09-C41-L41 |
| `M09-C45-L45` | M09 | Stakeholder Management, Ambiguous Briefs & Real-World Industry Practices | Intermediate-Advanced | M09-C42-L42, M09-C43-L43 |
| `M10-C46-L46` | M10 | Linear & Logistic Regression for Analysts: Diagnostics & Inference | Advanced | M02-C11-L11, M05-C27-L27 |
| `M10-C47-L47` | M10 | Time-Series Decomposition, Seasonality & Practical Forecasting | Advanced | M10-C46-L46, M05-C26-L26 |
| `M10-C48-L48` | M10 | Customer Segmentation, Clustering (RFM/K-Means) & Anomaly Detection | Advanced | M10-C46-L46 |
| `M10-C49-L49` | M10 | A/B Testing at Scale: Power, SRM, Peeking & CUPED | Advanced | M02-C10-L10, M09-C42-L42 |
| `M10-C50-L50` | M10 | Causal Inference Foundations (DiD, Matching, IV) & Model Evaluation | Advanced | M10-C49-L49, M10-C46-L46 |
| `M11-C51-L51` | M11 | Data Formats (CSV, JSON, Parquet) & REST APIs for Analysts | Advanced | M05-C23-L23 |
| `M11-C52-L52` | M11 | ETL vs ELT, Warehouses, Data Lakes & Lakehouses | Advanced | M11-C51-L51, M08-C36-L36 |
| `M11-C53-L53` | M11 | Pipelines, Orchestration & dbt Transformation Concepts | Advanced | M11-C52-L52, M04-C20-L20 |
| `M11-C54-L54` | M11 | Git, Reproducibility, Cloud Cost & Vendor Lock-In | Advanced | M11-C53-L53 |
| `M12-C55-L55` | M12 | Data Governance, Access Control, Lineage & Quality SLAs | Advanced | M11-C53-L53, M08-C40-L40 |
| `M12-C56-L56` | M12 | Privacy, Anonymization, Security & Regulatory Compliance (DPDP/GDPR) | Advanced | M12-C55-L55 |
| `M12-C57-L57` | M12 | AI-Assisted SQL, Analysis & Reporting with Human Verification | Advanced | M12-C56-L56, M04-C22-L22 |
| `M12-C58-L58` | M12 | Hallucination Audits, Prompt-Injection Defense & Safe AI Workflows | Advanced | M12-C57-L57 |
| `M12-C59-L59` | M12 | Portfolio Craft, Executive Communication & Analyst Case Interviews | Advanced | M09-C45-L45, M07-C35-L35 |
| `M12-C60-L60` | M12 | Capstone Synthesis: Operating as a Full-Stack Senior Data Analyst | Advanced | M12-C58-L58, M12-C59-L59 |
