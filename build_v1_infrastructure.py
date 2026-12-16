#!/usr/bin/env python3
"""Build V1: Curriculum and Research Infrastructure for Data Analytics Universe."""
import csv
import json
from pathlib import Path

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")

# 12 Modules, 60 Chapters (5 chapters per module), 60 Full Core Lessons (1 deep lesson per chapter)
MODULES = [
    ("M01", "Data Literacy & Quantitative Foundations", "V2", "Beginner", "mathematics", [
        ("C01", "L01", "Data Types, Measurement Scales & Representation", []),
        ("C02", "L02", "Data Lifecycle, Sampling Frames & Quality Dimensions", ["M01-C01-L01"]),
        ("C03", "L03", "Ratios, Percentages, Weighted Averages & Denominator Traps", ["M01-C01-L01"]),
        ("C04", "L04", "Algebra, Functions, Growth Rates & Logarithms for Analysts", ["M01-C03-L03"]),
        ("C05", "L05", "Vectors, Matrices, Calculus & Optimization Intuition", ["M01-C04-L04"]),
    ]),
    ("M02", "Probability & Statistical Inference", "V3", "Beginner-Intermediate", "statistics", [
        ("C06", "L06", "Descriptive Statistics, Shape & Probability Distributions", ["M01-C03-L03"]),
        ("C07", "L07", "Conditional Probability, Bayes' Theorem & Base-Rate Fallacies", ["M02-C06-L06"]),
        ("C08", "L08", "Random Variables, Expectation, Variance & Covariance", ["M02-C06-L06", "M02-C07-L07"]),
        ("C09", "L09", "Sampling Distributions, Central Limit Theorem & Confidence Intervals", ["M02-C08-L08"]),
        ("C10", "L10", "Hypothesis Testing, p-Values, Effect Sizes, Power & Multiple Comparisons", ["M02-C09-L09"]),
        ("C11", "L11", "Nonparametric Tests, Correlation, Confounding & Simpson's Paradox", ["M02-C10-L10"]),
    ]),
    ("M03", "Spreadsheets: Excel & Google Sheets", "V4", "Beginner-Intermediate", "excel", [
        ("C12", "L12", "Spreadsheet Architecture, Cell References & Data Type Hygiene", ["M01-C01-L01"]),
        ("C13", "L13", "Text, Date, Logical & Conditional Aggregation (SUMIFS/COUNTIFS)", ["M03-C12-L12"]),
        ("C14", "L14", "Lookup Mastery: VLOOKUP, INDEX-MATCH & XLOOKUP", ["M03-C13-L13"]),
        ("C15", "L15", "Dynamic Arrays (FILTER, SORT, UNIQUE, LET) & Spilled Ranges", ["M03-C14-L14"]),
        ("C16", "L16", "Pivot Tables, Power Query, Auditing & Executive Dashboards", ["M03-C15-L15"]),
    ]),
    ("M04", "SQL & Relational Databases", "V5", "Beginner-Advanced", "sql", [
        ("C17", "L17", "Relational Modeling, Primary/Foreign Keys & Normalization", ["M01-C02-L02"]),
        ("C18", "L18", "SELECT, Filtering, NULL & Three-Valued Logic", ["M04-C17-L17"]),
        ("C19", "L19", "Aggregation, GROUP BY, HAVING & Multi-Table Joins", ["M04-C18-L18"]),
        ("C20", "L20", "Subqueries, CTEs & Recursive CTEs", ["M04-C19-L19"]),
        ("C21", "L21", "Window Functions: Ranking, Running Totals & Moving Averages", ["M04-C20-L20"]),
        ("C22", "L22", "Analytical SQL Patterns: Cohorts, Funnels, Retention & Query Plans", ["M04-C21-L21"]),
    ]),
    ("M05", "Python for Data Analytics", "V6", "Intermediate", "python", [
        ("C23", "L23", "Python Fundamentals, Collections, Files & Environments", ["M01-C04-L04"]),
        ("C24", "L24", "NumPy Arrays, Vectorization & Broadcasting", ["M05-C23-L23", "M01-C05-L05"]),
        ("C25", "L25", "Pandas Core: Indexing, Selection, Filtering & Method Chaining", ["M05-C24-L24"]),
        ("C26", "L26", "Pandas GroupBy, Joins, Reshaping & Time-Series Analysis", ["M05-C25-L25", "M04-C19-L19"]),
        ("C27", "L27", "Polars, SciPy, Statsmodels & Tool Selection (SQL vs Excel vs Python)", ["M05-C26-L26"]),
    ]),
    ("M06", "Data Cleaning & Exploratory Data Analysis", "V7", "Intermediate", "data_cleaning", [
        ("C28", "L28", "Systematic Data Profiling & Missingness Mechanisms (MCAR/MAR/MNAR)", ["M05-C25-L25", "M02-C06-L06"]),
        ("C29", "L29", "Deduplication, Unit Harmonization, Dates & Schema Drift", ["M06-C28-L28"]),
        ("C30", "L30", "Outliers, Join Explosions, Data Leakage & Validation Contracts", ["M06-C29-L29"]),
        ("C31", "L31", "Structured Exploratory Data Analysis (EDA) & Decision Logs", ["M06-C30-L30"]),
    ]),
    ("M07", "Data Visualization & Visual Storytelling", "V8", "Intermediate", "visualization", [
        ("C32", "L32", "Visual Perception, Preattentive Attributes & Chart Selection", ["M06-C31-L31"]),
        ("C33", "L33", "Visualizing Distributions, Comparisons, Relationships & Time Series", ["M07-C32-L32"]),
        ("C34", "L34", "Matplotlib, Seaborn & Plotly: Production-Grade Code Patterns", ["M07-C33-L33", "M05-C25-L25"]),
        ("C35", "L35", "Uncertainty, Accessibility, Misleading Charts & Executive Narrative", ["M07-C34-L34"]),
    ]),
    ("M08", "Business Intelligence & Semantic Modeling", "V9", "Intermediate-Advanced", "business_intelligence", [
        ("C36", "L36", "Dimensional Modeling: Fact Tables, Dimension Tables & Star Schemas", ["M04-C17-L17"]),
        ("C37", "L37", "Power BI Semantic Models, Filter Context & DAX Fundamentals", ["M08-C36-L36", "M03-C16-L16"]),
        ("C38", "L38", "Measures vs Calculated Columns, Time Intelligence & Power Query", ["M08-C37-L37"]),
        ("C39", "L39", "Tableau Calculated Fields, Table Calcs & LOD Expressions", ["M08-C36-L36", "M07-C32-L32"]),
        ("C40", "L40", "Dashboard Interaction, Refresh, Row-Level Security & BI Governance", ["M08-C38-L38", "M08-C39-L39"]),
    ]),
    ("M09", "Business & Industry Analytics", "V10", "Intermediate-Advanced", "business_analytics", [
        ("C41", "L41", "KPI Trees, Metric Architecture & Unit Economics (CAC, LTV, Margin)", ["M01-C03-L03", "M08-C36-L36"]),
        ("C42", "L42", "Product, Marketing & Growth Analytics: Funnels, Cohorts & Churn", ["M09-C41-L41", "M04-C22-L22"]),
        ("C43", "L43", "Retail, Operations & Supply Chain Analytics: Inventory & Demand", ["M09-C41-L41"]),
        ("C44", "L44", "Finance, Healthcare, HR & Public-Sector Analytics (India & Global)", ["M09-C41-L41"]),
        ("C45", "L45", "Stakeholder Management, Ambiguous Briefs & Real-World Industry Practices", ["M09-C42-L42", "M09-C43-L43"]),
    ]),
    ("M10", "Advanced Analytics & Causal Foundations", "V11", "Advanced", "advanced_analytics", [
        ("C46", "L46", "Linear & Logistic Regression for Analysts: Diagnostics & Inference", ["M02-C11-L11", "M05-C27-L27"]),
        ("C47", "L47", "Time-Series Decomposition, Seasonality & Practical Forecasting", ["M10-C46-L46", "M05-C26-L26"]),
        ("C48", "L48", "Customer Segmentation, Clustering (RFM/K-Means) & Anomaly Detection", ["M10-C46-L46"]),
        ("C49", "L49", "A/B Testing at Scale: Power, SRM, Peeking & CUPED", ["M02-C10-L10", "M09-C42-L42"]),
        ("C50", "L50", "Causal Inference Foundations (DiD, Matching, IV) & Model Evaluation", ["M10-C49-L49", "M10-C46-L46"]),
    ]),
    ("M11", "Data Engineering, Cloud & Reproducibility", "V12", "Advanced", "data_engineering", [
        ("C51", "L51", "Data Formats (CSV, JSON, Parquet) & REST APIs for Analysts", ["M05-C23-L23"]),
        ("C52", "L52", "ETL vs ELT, Warehouses, Data Lakes & Lakehouses", ["M11-C51-L51", "M08-C36-L36"]),
        ("C53", "L53", "Pipelines, Orchestration & dbt Transformation Concepts", ["M11-C52-L52", "M04-C20-L20"]),
        ("C54", "L54", "Git, Reproducibility, Cloud Cost & Vendor Lock-In", ["M11-C53-L53"]),
    ]),
    ("M12", "Governance, Privacy & AI-Assisted Analytics", "V12", "Advanced", "ai_and_governance", [
        ("C55", "L55", "Data Governance, Access Control, Lineage & Quality SLAs", ["M11-C53-L53", "M08-C40-L40"]),
        ("C56", "L56", "Privacy, Anonymization, Security & Regulatory Compliance (DPDP/GDPR)", ["M12-C55-L55"]),
        ("C57", "L57", "AI-Assisted SQL, Analysis & Reporting with Human Verification", ["M12-C56-L56", "M04-C22-L22"]),
        ("C58", "L58", "Hallucination Audits, Prompt-Injection Defense & Safe AI Workflows", ["M12-C57-L57"]),
        ("C59", "L59", "Portfolio Craft, Executive Communication & Analyst Case Interviews", ["M09-C45-L45", "M07-C35-L35"]),
        ("C60", "L60", "Capstone Synthesis: Operating as a Full-Stack Senior Data Analyst", ["M12-C58-L58", "M12-C59-L59"]),
    ]),
]

# Build manifest and DAG
manifest = {"project": "Data Analytics Universe", "version": "V1", "modules": [], "lessons": []}
dag_nodes = []
dag_edges = []

for mod_id, mod_title, ver, level, folder, chapters in MODULES:
    mod_entry = {
        "module_id": mod_id,
        "title": mod_title,
        "target_version": ver,
        "level": level,
        "folder": folder,
        "chapters": []
    }
    for ch_id, l_id, title, prereqs in chapters:
        full_id = f"{mod_id}-{ch_id}-{l_id}"
        slug = title.lower().replace(' ', '_').replace(',', '').replace(':', '').replace('/', '_').replace('(', '').replace(')', '').replace('&', 'and').replace("'", '').replace('-', '_')
        filename = f"{folder}/{l_id}_{ch_id}_{slug}.md" 
        # clean double underscores
        while "__" in filename:
            filename = filename.replace("__", "_")
        lesson_entry = {
            "lesson_id": full_id,
            "module_id": mod_id,
            "chapter_id": ch_id,
            "title": title,
            "level": level,
            "target_version": ver,
            "prerequisites": prereqs,
            "estimated_minutes": 45 if "Beginner" in level else (60 if "Intermediate" in level else 75),
            "file_path": filename,
            "status": "planned"
        }
        mod_entry["chapters"].append({"chapter_id": ch_id, "lesson_id": full_id, "title": title})
        manifest["lessons"].append(lesson_entry)
        dag_nodes.append({"id": full_id, "module": mod_id, "title": title, "level": level})
        for p in prereqs:
            dag_edges.append({"from": p, "to": full_id})
    manifest["modules"].append(mod_entry)

# Verify DAG is acyclic (Kahn's algorithm)
in_deg = {n["id"]: 0 for n in dag_nodes}
adj = {n["id"]: [] for n in dag_nodes}
for e in dag_edges:
    assert e["from"] in in_deg, f"Missing prereq node: {e['from']}"
    assert e["to"] in in_deg, f"Missing target node: {e['to']}"
    adj[e["from"]].append(e["to"])
    in_deg[e["to"]] += 1

queue = [n for n, d in in_deg.items() if d == 0]
visited = []
while queue:
    cur = queue.pop(0)
    visited.append(cur)
    for nxt in adj[cur]:
        in_deg[nxt] -= 1
        if in_deg[nxt] == 0:
            queue.append(nxt)

assert len(visited) == len(dag_nodes), f"Cycle detected in prerequisite DAG! Visited {len(visited)}/{len(dag_nodes)}"

# Save curriculum_manifest.json
(ROOT / "curriculum/curriculum_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

# Save prerequisite_dag.json
dag_data = {"acyclic_verified": True, "node_count": len(dag_nodes), "edge_count": len(dag_edges), "topological_order": visited, "nodes": dag_nodes, "edges": dag_edges}
(ROOT / "curriculum/prerequisite_dag.json").write_text(json.dumps(dag_data, indent=2), encoding="utf-8")

# Save prerequisite_dag.md
dag_md = [
    "# Data Analytics Universe — Prerequisite DAG",
    "",
    f"- **Total Modules:** {len(MODULES)}",
    f"- **Total Chapters / Core Lessons:** {len(dag_nodes)}",
    f"- **Total Prerequisite Edges:** {len(dag_edges)}",
    "- **Cycle Verification:** PASSED (Kahn's topological sort verified 0 cycles).",
    "",
    "## Module-Level Dependency Graph",
    "```mermaid",
    "flowchart TD",
    '  M01["M01: Data Literacy & Math"]',
    '  M02["M02: Probability & Statistics"]',
    '  M03["M03: Excel & Google Sheets"]',
    '  M04["M04: SQL & Databases"]',
    '  M05["M05: Python for Analytics"]',
    '  M06["M06: Data Cleaning & EDA"]',
    '  M07["M07: Visualization & Storytelling"]',
    '  M08["M08: Business Intelligence"]',
    '  M09["M09: Business & Industry Analytics"]',
    '  M10["M10: Advanced Analytics & Causal"]',
    '  M11["M11: Data Engineering & Cloud"]',
    '  M12["M12: Governance, Privacy & AI"]',
    "  M01 --> M02",
    "  M01 --> M03",
    "  M01 --> M04",
    "  M01 --> M05",
    "  M02 --> M06",
    "  M04 --> M05",
    "  M05 --> M06",
    "  M06 --> M07",
    "  M03 --> M08",
    "  M04 --> M08",
    "  M07 --> M08",
    "  M08 --> M09",
    "  M04 --> M09",
    "  M02 --> M10",
    "  M05 --> M10",
    "  M09 --> M10",
    "  M05 --> M11",
    "  M08 --> M11",
    "  M11 --> M12",
    "  M08 --> M12",
    "  M09 --> M12",
    "```",
    "",
    "## Complete Lesson Prerequisite Table",
    "",
    "| Lesson ID | Module | Title | Level | Prerequisites |",
    "| :--- | :--- | :--- | :--- | :--- |"
]
for l in manifest["lessons"]:
    pr = ", ".join(l["prerequisites"]) if l["prerequisites"] else "None (Entry Point)"
    dag_md.append(f"| `{l['lesson_id']}` | {l['module_id']} | {l['title']} | {l['level']} | {pr} |")
(ROOT / "curriculum/prerequisite_dag.md").write_text("\n".join(dag_md) + "\n", encoding="utf-8")

# Save coverage_matrix.csv
with open(ROOT / "curriculum/coverage_matrix.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["lesson_id", "module_id", "chapter_id", "target_version", "title", "theory_status", "worked_example_verified", "assessment_linked", "visual_lab_linked", "file_path"])
    for l in manifest["lessons"]:
        w.writerow([l["lesson_id"], l["module_id"], l["chapter_id"], l["target_version"], l["title"], "planned", "no", "no", "no", l["file_path"]])

# Save content_schemas.json
schemas = {
    "lesson_schema": {
        "required_fields": [
            "lesson_id", "title", "level", "prerequisites", "learning_outcomes",
            "estimated_study_time_minutes", "motivating_problem", "intuition",
            "formal_definitions", "mathematical_derivation", "worked_examples",
            "real_world_usage", "when_to_use", "when_not_to_use",
            "alternatives_and_tradeoffs", "common_mistakes", "misconception_checks",
            "analogy_and_limits", "visual_specification", "practice_questions_with_solutions",
            "revision_summary", "cited_references"
        ]
    },
    "question_schema": {
        "required_fields": [
            "question_id", "lesson_id", "topic", "type", "difficulty",
            "learning_objective", "prompt", "options", "correct_answer",
            "option_rationales", "source_designation", "verification_status"
        ]
    },
    "dataset_schema": {
        "required_fields": [
            "dataset_id", "name", "provenance", "license", "schema",
            "units", "row_count", "missingness_summary", "known_biases",
            "privacy_review", "sha256_checksum", "reproducible_generation_or_acquisition"
        ]
    },
    "project_schema": {
        "required_fields": [
            "project_id", "title", "level", "stakeholder_brief", "datasets",
            "constraints", "milestones", "deliverables", "rubric",
            "reference_solution_path", "extension_tasks"
        ]
    },
    "storyboard_schema": {
        "required_fields": [
            "storyboard_id", "lesson_id", "scene", "characters", "dialogue",
            "data_state", "visual_focus", "caption", "alt_text"
        ]
    },
    "interactive_lab_schema": {
        "required_fields": [
            "lab_id", "lesson_id", "title", "controls", "state_model",
            "formulas", "sample_inputs", "expected_behavior", "edge_cases",
            "accessibility_spec", "mobile_layout"
        ]
    }
}
(ROOT / "curriculum/content_schemas.json").write_text(json.dumps(schemas, indent=2), encoding="utf-8")

# Save verified Source Registry
sources = [
    {
        "source_id": "SRC-001",
        "title": "PostgreSQL Current Documentation: 7.8. WITH Queries (Common Table Expressions)",
        "author_org": "PostgreSQL Global Development Group",
        "url": "https://www.postgresql.org/docs/current/queries-with.html",
        "access_date": "2026-12-16",
        "license": "PostgreSQL License (open-source)",
        "verification_status": "verified_via_search",
        "claims_supported": ["Recursive CTE evaluation semantics", "SEARCH and CYCLE clauses", "CTE materialization behavior"]
    },
    {
        "source_id": "SRC-002",
        "title": "PostgreSQL Current Documentation: 7.2. Table Expressions",
        "author_org": "PostgreSQL Global Development Group",
        "url": "https://www.postgresql.org/docs/current/queries-table-expressions.html",
        "access_date": "2026-12-16",
        "license": "PostgreSQL License (open-source)",
        "verification_status": "verified_via_search",
        "claims_supported": ["FROM/JOIN evaluation order", "WHERE three-valued logic filtering", "GROUP BY and HAVING semantics"]
    },
    {
        "source_id": "SRC-003",
        "title": "SQLite Documentation: Window Functions",
        "author_org": "SQLite Development Team",
        "url": "https://www.sqlite.org/windowfunctions.html",
        "access_date": "2026-12-16",
        "license": "Public Domain",
        "verification_status": "verified_via_search",
        "claims_supported": ["SQLite 11 built-in window functions", "RANGE vs ROWS frame boundaries", "FILTER clause on window functions"]
    },
    {
        "source_id": "SRC-004",
        "title": "SQLite Documentation: Recursive Common Table Expressions",
        "author_org": "SQLite Development Team",
        "url": "https://www.sqlite.org/lang_with.html",
        "access_date": "2026-12-16",
        "license": "Public Domain",
        "verification_status": "verified_via_search",
        "claims_supported": ["SQLite recursive CTE queue execution model", "Restrictions on aggregates/windows inside recursive term"]
    },
    {
        "source_id": "SRC-005",
        "title": "DuckDB Documentation: QUALIFY & WINDOW Clauses",
        "author_org": "DuckDB Foundation",
        "url": "https://duckdb.org/docs/2.0/sql/query_syntax/qualify",
        "access_date": "2026-12-16",
        "license": "MIT License",
        "verification_status": "verified_via_search",
        "claims_supported": ["QUALIFY clause filtering window function outputs directly in DuckDB/BigQuery vs CTE wrapping in PostgreSQL/SQLite"]
    },
    {
        "source_id": "SRC-006",
        "title": "pandas Documentation: Group by: split-apply-combine & Indexing",
        "author_org": "pandas Development Team (NumFOCUS)",
        "url": "https://pandas.pydata.org/docs/user_guide/groupby.html",
        "access_date": "2026-12-16",
        "license": "BSD 3-Clause License",
        "verification_status": "verified_via_search",
        "claims_supported": ["split-apply-combine semantics", "dropna behavior in groupby", "label-based inclusive slicing in .loc vs exclusive in .iloc"]
    },
    {
        "source_id": "SRC-007",
        "title": "Polars User Guide: Lazy API",
        "author_org": "Polars Contributors",
        "url": "https://docs.pola.rs/user-guide/lazy/",
        "access_date": "2026-12-16",
        "license": "MIT License",
        "verification_status": "verified_via_search",
        "claims_supported": ["LazyFrame query optimization and streaming execution in Polars"]
    },
    {
        "source_id": "SRC-008",
        "title": "NIST/SEMATECH e-Handbook of Statistical Methods (Handbook 151)",
        "author_org": "National Institute of Standards and Technology (NIST)",
        "url": "https://www.itl.nist.gov/div898/handbook/",
        "access_date": "2026-12-16",
        "license": "US Government Public Domain",
        "verification_status": "verified_via_search",
        "claims_supported": ["Exploratory data analysis principles", "Statistical intervals and process control", "Experimental design foundations"]
    },
    {
        "source_id": "SRC-009",
        "title": "OpenIntro Statistics Textbook Options",
        "author_org": "OpenIntro (Diez, Cetinkaya-Rundel, Barr)",
        "url": "https://www.openintro.org/stat/",
        "access_date": "2026-12-16",
        "license": "CC BY-SA 3.0",
        "verification_status": "verified_via_search",
        "claims_supported": ["Open-access introductory statistics curriculum structure and pedagogical progression"]
    },
    {
        "source_id": "SRC-010",
        "title": "Microsoft Support: XLOOKUP & Dynamic Array Formulas",
        "author_org": "Microsoft",
        "url": "https://support.microsoft.com/en-us/excel/functions/xlookup-function",
        "access_date": "2026-12-16",
        "license": "Proprietary Documentation (referenced for factual syntax)",
        "verification_status": "verified_via_search",
        "claims_supported": ["XLOOKUP syntax and default exact match", "Not available in Excel 2016/2019", "Dynamic array spilling and #SPILL! errors"]
    },
    {
        "source_id": "SRC-011",
        "title": "Microsoft Learn: Understand Star Schema and the Importance for Power BI",
        "author_org": "Microsoft",
        "url": "https://learn.microsoft.com/en-us/power-bi/guidance/star-schema",
        "access_date": "2026-12-16",
        "license": "CC BY 4.0 (Microsoft Learn Docs)",
        "verification_status": "verified_via_search",
        "claims_supported": ["Fact vs Dimension table roles", "Why star schema outperforms snowflake in VertiPaq", "SCD Type 1 and Type 2", "Role-playing dimensions and USERELATIONSHIP"]
    },
    {
        "source_id": "SRC-012",
        "title": "Tableau Help: Level of Detail Expressions",
        "author_org": "Salesforce / Tableau",
        "url": "https://help.tableau.com/current/pro/desktop/en-us/calculations_calculatedfields_lod.htm",
        "access_date": "2026-12-16",
        "license": "Proprietary Documentation (referenced for factual syntax)",
        "verification_status": "verified_via_search",
        "claims_supported": ["FIXED, INCLUDE, EXCLUDE LOD syntax", "Order of operations: FIXED ignores dimension filters unless promoted to Context Filter"]
    },
    {
        "source_id": "SRC-013",
        "title": "Matplotlib Quick Start & Figures/Axes Guide",
        "author_org": "Matplotlib Development Team",
        "url": "https://matplotlib.org/stable/users/explain/quick_start.html",
        "access_date": "2026-12-16",
        "license": "PSF-based Matplotlib License",
        "verification_status": "verified_via_search",
        "claims_supported": ["Object-oriented Figure/Axes API vs pyplot", "Artist hierarchy", "Log scales and constrained layout"]
    },
    {
        "source_id": "SRC-014",
        "title": "Seaborn User Guide & Tutorial (v0.13.2)",
        "author_org": "Michael Waskom / Seaborn Contributors",
        "url": "https://seaborn.pydata.org/tutorial.html",
        "access_date": "2026-12-16",
        "license": "BSD 3-Clause License",
        "verification_status": "verified_via_search",
        "claims_supported": ["Figure-level vs axes-level functions", "Long-form vs wide-form data", "Statistical estimation and bootstrapped CIs"]
    },
    {
        "source_id": "SRC-015",
        "title": "Netflix TechBlog: What is an A/B Test?",
        "author_org": "Netflix Technology Blog (Tingley, Zheng, Ejdemyr, Lane, McFarland)",
        "url": "https://netflixtechblog.com/what-is-an-a-b-test-b08cc1b57962",
        "access_date": "2026-12-16",
        "license": "Public Engineering Blog (cited for documented industry practice)",
        "verification_status": "verified_via_search",
        "claims_supported": ["Randomized assignment for causal claims in product UI changes", "Guardrail metrics such as customer service contacts"]
    },
    {
        "source_id": "SRC-016",
        "title": "Airbnb Engineering: Data Quality Score & Wall Framework",
        "author_org": "Airbnb Engineering & Data Science",
        "url": "https://medium.com/airbnb-engineering/data-quality-score-the-next-chapter-of-data-quality-at-airbnb-851dccda19c3",
        "access_date": "2026-12-16",
        "license": "Public Engineering Blog (cited for documented industry practice)",
        "verification_status": "verified_via_search",
        "claims_supported": ["Multi-dimensional automated Data Quality Score (0-100)", "Decoupled YAML-configured offline data quality checks (Wall)"]
    },
    {
        "source_id": "SRC-017",
        "title": "Airbnb Engineering: Experimentation & Measurement for SEO (Difference-in-Differences)",
        "author_org": "Airbnb Engineering & Data Science",
        "url": "https://medium.com/airbnb-engineering/experimentation-measurement-for-search-engine-optimization-b64136629760",
        "access_date": "2026-12-16",
        "license": "Public Engineering Blog (cited for documented industry practice)",
        "verification_status": "verified_via_search",
        "claims_supported": ["Market/page-level Difference-in-Differences with log-transformed outcomes and fixed effects when user-level randomization is infeasible"]
    },
    {
        "source_id": "SRC-018",
        "title": "World Bank Open Data — Summary Terms of Use",
        "author_org": "World Bank Group",
        "url": "https://data.worldbank.org/summary-terms-of-use",
        "access_date": "2026-12-16",
        "license": "CC BY 4.0",
        "verification_status": "verified_via_search",
        "claims_supported": ["Public development indicators available under CC BY 4.0 license"]
    }
]
(ROOT / "references/source_registry.json").write_text(json.dumps(sources, indent=2), encoding="utf-8")

src_md = ["# Source Registry", "", "All sources below were verified via live web search on `2026-12-16` unless explicitly labeled otherwise.", "", "| ID | Title | Organization | License | Status | URL |", "| :--- | :--- | :--- | :--- | :--- | :--- |"]
for s in sources:
    src_md.append(f"| `{s['source_id']}` | {s['title']} | {s['author_org']} | {s['license']} | {s['verification_status']} | {s['url']} |")
(ROOT / "references/source_registry.md").write_text("\n".join(src_md) + "\n", encoding="utf-8")

print(f"V1 structured artifacts built: {len(MODULES)} modules, {len(dag_nodes)} lessons, {len(dag_edges)} DAG edges, {len(sources)} verified sources.")
