# M12-C59-L59: Portfolio Craft, Executive Communication & Analyst Case Interviews

- **Level:** Advanced | **Prerequisites:** `M09-C45-L45`, `M07-C35-L35` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Build standout **portfolio projects** grounded in real business decisions (not generic Titanic/Iris notebooks!).
  2. Ace live **SQL/Python technical screens** and **ambiguous business case interviews** (metric drop diagnosis, experiment design, sizing).
  3. Communicate findings using the **BLUF (Bottom Line Up Front)** structure in 3-minute executive readouts.

## 1. Motivating Problem (Career Readiness)
Two candidates apply for a Senior Analyst role at BazaarPulse. Candidate A shares a Kaggle Titanic notebook with 84% accuracy and zero business context. Candidate B shares a clean GitHub repository diagnosing quick-commerce cohort retention with runnable SQLite/PostgreSQL queries, a cleaning Decision Log, colorblind-safe charts, and a 1-page executive recommendation quantifying `+₹14L/quarter` margin impact. Candidate B gets the offer immediately.

## 2. What Makes a Top-1% Analytics Portfolio
1. **Starts with a Real Business Decision** (never *"I explored dataset X"*).
2. **Documents Messy Data Decisions** (explicitly shows defects found, outliers retained vs. quarantined, SHA-256/reproducibility).
3. **Demonstrates End-to-End Craft:** SQL extraction + Python stats/EDA + BI/Visual storytelling + 1-page Executive Memo at the top of `README.md`.
4. **Zero Fabricated Metrics:** Every chart, table, and claim reconciles directly to reproducible code/data in the repo.

## 3. Case Interview Playbook: "Metric X Dropped 10% Yesterday — Diagnose It!"
Always structure your answer aloud in **5 disciplined buckets**:
1. **Clarify & Scope:** Exact metric definition, time window, platform, geography, sudden cliff vs. gradual decay?
2. **Data / Instrumentation Bug First:** Pipeline lag, broken logging event, bot filter change, app release crash?
3. **Internal Product / Ops Changes:** New pricing/fee, checkout UI deploy, dark-store stockout, promo expired?
4. **Segment Decomposition (KPI Tree):** Slice by City × OS × New/Returning × Payment Method (UPI/COD) — isolate where the 10% drop lives!
5. **External Factors:** Seasonality (weekday vs weekend, holiday), monsoon weather, competitor flash sale, payment gateway (NPCI/UPI) outage.

## 4. Common Mistakes & Misconception Checks
- **Mistake 1:** Jumping immediately to *"Maybe a competitor launched a sale!"* before checking **data logging bugs** and **segment isolation**!
- **Misconception Check:** *In a live SQL interview, should you stay silent for 5 minutes and write perfect SQL, or think aloud?* → **Think aloud!** State table grain, check NULLs/duplicates explicitly, outline your CTE stages, and verify edge cases on a 3-row mental trace.

## 5. Analogy & Its Limits
- **Analogy:** A case interview is a **live pair-debugging session** — the interviewer wants to see how calmly and systematically you narrow a haystack down to one needle, not whether you memorized a magic trivia answer.
- **Limit:** Frameworks are scaffolds, not robotic checklists — adapt your questions immediately to hints the interviewer gives!

## 6. Visual Specification
```mermaid
flowchart LR
  DROP["Metric Dropped 10%"] --> B1["1. Clarify Definition"]
  B1 --> B2["2. Rule Out Logging/Pipeline Bug"]
  B2 --> B3["3. Segment KPI Tree
(City x OS x Payment)"]
  B3 --> B4["4. Internal vs External Root Cause"]
  B4 --> B5["5. Recommend Action + Guardrail"]
```
*Alt text:* Five-step root-cause diagnosis framework for analyst case interviews.

## 7. Practice Questions & Complete Solutions
1. **Q1:** Overall AOV dropped 12% overnight, yet AOV in *every single city* stayed flat! How is that possible?
   - **Solution:** **Mix shift / Simpson's Paradox** — low-AOV cities (e.g., Tier-2 promo launch) grew dramatically as a share of total order volume, pulling the weighted company AOV down even while every city's own AOV remained unchanged!
2. **Q2:** What belongs in the very first 10 lines of a portfolio project's `README.md`?
   - **Solution:** The business question, the headline quantified recommendation (BLUF), 1 flagship annotated visual, and instructions to reproduce the numbers.

## 8. Revision Summary & References
- Build decision-driven, reproducible portfolios; lead executive readouts with BLUF; and diagnose case-interview metric drops systematically from logging checks to segment decomposition.
- **References:** `SRC-015` (Netflix Experimentation Culture), `SRC-016` (Airbnb Data Quality Standards).
