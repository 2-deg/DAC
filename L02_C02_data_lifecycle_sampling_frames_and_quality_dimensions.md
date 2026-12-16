# M01-C02-L02: Data Lifecycle, Sampling Frames & Quality Dimensions

- **Level:** Beginner | **Prerequisites:** `M01-C01-L01` | **Estimated Study Time:** 45 minutes
- **Learning Outcomes:**
  1. Trace an analytics record across the six stages of the data lifecycle (capture → ingestion → storage → transformation → consumption → archival/deletion).
  2. Diagnose sampling-frame coverage bias, survivorship bias, and non-response bias before running any statistic.
  3. Quantify the six core data quality dimensions (Completeness, Accuracy, Consistency, Timeliness, Uniqueness, Validity).

## 1. Motivating Problem (BazaarPulse Commerce)
Tara asks Mira: *"What is our average customer spend across India?"* Mira queries `orders_completed` and reports **₹1,120**. Dev Sharma warns her: *"You only queried customers who completed at least one order on the iOS app during the Diwali promo — you missed 42% of registered Android users who abandoned checkout due to a UPI gateway timeout."* Mira's math was accurate, but her **sampling frame** did not match the **target population**.

## 2. Intuition First
Statistical formulas assume your rows fairly represent the world you care about. If the net you cast into the ocean only catches fish larger than 10 cm, no amount of fancy calculus will tell you the average size of all fish in the ocean.

## 3. Formal Definitions
### Target Population vs. Sampling Frame vs. Realized Sample
- **Target Population ($U$):** The complete group about which a business decision will be made (e.g., all active BazaarPulse households in Q4 2026).
- **Sampling Frame ($F$):** The actual database table, email list, or event log from which observations are drawn. **Coverage Bias** occurs whenever $F 
eq U$.
- **Realized Sample ($S$):** The subset that actually responds or completes logging. **Non-Response Bias** occurs when responders systematically differ from non-responders.

### Six Core Data Quality Dimensions (aligned with industry governance frameworks, `SRC-016`)
1. **Completeness:** Fraction of required fields populated ($	ext{Non-Null} / 	ext{Total}$).
2. **Accuracy:** Agreement between recorded values and real-world ground truth.
3. **Consistency:** Agreement across systems (e.g., Finance ledger revenue matches Warehouse `fact_orders` revenue).
4. **Timeliness (Freshness):** Latency between real-world event and analytical availability.
5. **Uniqueness:** Absence of unintended duplicate entities (`COUNT(*) == COUNT(DISTINCT order_id)`).
6. **Validity:** Conformance to domain rules (e.g., `order_total >= 0`, `delivery_ts >= order_ts`).

## 4. Worked Example: Quantifying Survivorship & Coverage Bias
**Problem:** BazaarPulse runs an in-app NPS popup shown *only* to users who opened the app 3+ times this month (60% of the user base, true mean NPS = +42). The remaining 40% are low-engagement/churning users (true mean NPS = -18, never shown the popup).
- **Observed Sample Mean:** $+42.0$.
- **True Population Mean:** $0.60(42) + 0.40(-18) = 25.2 - 7.2 = +18.0$.
- **Coverage Bias:** $+42.0 - (+18.0) = \mathbf{+24.0	ext{ NPS points}}$ overestimate!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to audit the sampling frame:** Before every survey, churn analysis, or funnel readout. Airbnb's Data Quality Score (`SRC-016`) formalizes this by scoring warehouse assets 0–100 across accuracy, reliability, and stewardship so consumers know trustworthiness before querying.
- **When NOT to blindly collect more data:** Adding 10 million more biased rows shrinks standard error while keeping bias untouched — giving you a **precisely wrong** answer (the Big Data Paradox).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Confusing "large $n$" with "unbiased sample."
- **Mistake 2:** Ignoring silent pipeline lag (Timeliness) and reporting today's partial day as a "40% revenue crash."
- **Misconception Check:** *If a table has 0% NULL values, is its Accuracy guaranteed to be 100%?* → **No.** A column where every missing city was defaulted to `"Mumbai"` has 100% Completeness and terrible Accuracy.

## 7. Analogy & Its Limits
- **Analogy:** Asking people exiting a gym whether they enjoy exercising gives a clean, complete dataset with massive sampling-frame bias.
- **Limit:** Unlike a gym exit, digital logs often hide *why* rows are missing (e.g., ad-blockers stripping telemetry silently from privacy-conscious desktop users).

## 8. Visual Specification
```mermaid
flowchart LR
  U["Target Population
(All Customers)"] --> F["Sampling Frame
(Logged App Users)"]
  F --> S["Realized Sample
(Survey Responders)"]
  U -.->|"Coverage Gap"| CG["Unobserved Users"]
  F -.->|"Non-Response"| NR["Silent Non-Responders"]
```
*Alt text:* Diagram illustrating attrition from Target Population to Sampling Frame (Coverage Gap) and Realized Sample (Non-Response).

## 9. Practice Questions & Complete Solutions
1. **Q1:** A table has 50,000 rows, 49,500 distinct `order_id`s, and 250 rows where `delivery_ts < order_ts`. Which two quality dimensions are violated, and what are their violation rates?
   - **Solution:** **Uniqueness** (500 duplicate rows = `1.00%`) and **Validity** (250 impossible timestamps = `0.50%`).
2. **Q2:** Why does analyzing only currently active subscribers underestimate average customer churn?
   - **Solution:** Classic **survivorship bias** — churned customers have already left the active table, so the sampling frame excludes the exact failure events you want to measure.

## 10. Revision Summary & References
- Always verify who is *missing* from a table before trusting averages; measure all six quality dimensions explicitly.
- **References:** `SRC-008` (NIST/SEMATECH), `SRC-016` (Airbnb Data Quality Score).
