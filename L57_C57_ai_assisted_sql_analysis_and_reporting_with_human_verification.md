# M12-C57-L57: AI-Assisted SQL, Analysis & Reporting with Human Verification

- **Level:** Advanced | **Prerequisites:** `M12-C56-L56`, `M04-C22-L22` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Use LLMs productively as a **pair-analyst** for SQL refactoring, regex drafting, boilerplate Pandas/Matplotlib code, and executive-summary editing.
  2. Apply the **4-Step Human Verification Protocol** (Schema Check → Grain/Row-Count Audit → Edge-Case/NULL Check → Independent Reconciliation) on every AI-generated query or statistic.
  3. Supply clean, anonymized schema context (`CREATE TABLE` DDL + 3 synthetic sample rows) instead of real PII.

## 1. Motivating Problem (BazaarPulse Commerce)
Mira asks an AI assistant to write a SQL query computing Monthly Active Customer Repeat Rate. The AI generates sleek, valid-looking PostgreSQL — which runs with zero syntax errors — but silently joins `orders` to `order_items` before `SUM(order_total)`, **tripling revenue**, and uses `WHERE coupon_code != 'WELCOME10'` which drops all `NULL`s! Because Mira runs her **4-Step Verification Protocol**, she catches both bugs in 90 seconds before Tara ever sees the chart.

## 2. Intuition First
LLMs are extraordinary **syntax accelerators** and terrible **unsupervised auditors**. They optimize for plausible-looking code, not for your warehouse's hidden grain mismatches, NULL semantics, or business definitions. **You own every number that leaves your desk.**

## 3. High-Leverage vs. High-Risk AI Analytics Tasks
| High-Leverage (Fast + Easy to Verify) | High-Risk (Never Trust Blindly!) |
| :--- | :--- |
| Translating PostgreSQL ↔ BigQuery ↔ DuckDB syntax | Computing arithmetic/stats in plain LLM prose without running code |
| Drafting Matplotlib styling, regex patterns, dbt `schema.yml` | Assuming table join cardinality without inspecting PK/FK uniqueness |
| Explaining unfamiliar legacy SQL or M-code | Interpreting business causality or picking KPI definitions without stakeholder context |
| Structuring an executive memo from *verified* numbers | Uploading raw customer CSVs/PII to external consumer AI tools (**FORBIDDEN!**) |

## 4. The 4-Step Human Verification Protocol
1. **Schema & Dialect Check:** Confirm every table, column name, and function actually exists in your target engine (catches hallucinated columns/functions).
2. **Grain & Row-Count Check:** Assert `COUNT(*)` before vs. after joins; test on 1–2 known customer IDs by hand!
3. **NULL & Edge-Case Check:** Audit `!=`, `NOT IN`, zero denominators, and `Cancelled`/`Returned` status filters.
4. **Independent Reconciliation:** Recompute the headline total using a second independent query or Finance ledger and verify `delta == 0.00`.

## 5. Common Mistakes & Misconception Checks
- **Mistake 1:** Asking an LLM *"What is the average of these 500 numbers?"* in pure text instead of running Python/SQL — LLMs predict text tokens, not exact floating-point arithmetic!
- **Misconception Check:** *If AI-generated SQL executes without syntax errors, is the business answer guaranteed to be correct?* → **Absolutely not!** The most dangerous analytics bugs (fan-out joins, wrong denominators, NULL exclusion) run cleanly with zero errors!

## 6. Analogy & Its Limits
- **Analogy:** An AI coding assistant is a **brilliant, lightning-fast junior intern who never admits uncertainty** — you delegate drafting to them and ALWAYS review their work before signing the audit!
- **Limit:** Over-relying on AI before mastering SQL/Stats fundamentals destroys your ability to *spot* subtle AI errors — fundamentals remain non-negotiable.

## 7. Visual Specification
```mermaid
flowchart LR
  DDL["Anonymized DDL +
Synthetic Sample Rows"] --> AI["AI Drafts SQL / Code"]
  AI --> V1["1. Schema & NULL Audit"]
  V1 --> V2["2. Row-Count & Hand Check"]
  V2 --> V3["3. Finance Reconciliation"]
  V3 --> PUB["Verified Analyst Deliverable"]
```
*Alt text:* Safe human-in-the-loop AI workflow from anonymized DDL input through three mandatory verification gates before publication.

## 8. Practice Questions & Complete Solutions
1. **Q1:** What context should you give an AI tool to help write a complex SQL query safely?
   - **Solution:** The exact anonymized `CREATE TABLE` schemas, primary keys/grain, target SQL dialect (e.g., PostgreSQL 16), business metric definition, and 3–5 **synthetic** sample rows — never real PII!
2. **Q2:** Why must you test AI-generated SQL on 1 specific `customer_id` by hand?
   - **Solution:** Tracing 3 orders for one known customer immediately exposes join fan-out, off-by-one window frames, or missing `NULL` rows that look invisible in a 10-million-row aggregate.

## 9. Revision Summary & References
- Use AI to accelerate syntax and formatting, pass only anonymized schemas/synthetic rows, and run the 4-Step Verification Protocol on every output.
- **References:** `SRC-001` (PostgreSQL Docs), `SRC-006` (pandas Docs).
