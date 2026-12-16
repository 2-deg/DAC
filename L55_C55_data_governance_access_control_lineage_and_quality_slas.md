# M12-C55-L55: Data Governance, Access Control, Lineage & Quality SLAs

- **Level:** Advanced | **Prerequisites:** `M11-C53-L53`, `M08-C40-L40` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Implement **Role-Based Access Control (RBAC)** and the **Principle of Least Privilege** across warehouses and BI tools.
  2. Trace end-to-end **Data Lineage** from raw source to executive KPI so upstream changes never silently break downstream boards.
  3. Define measurable **Data Contracts & Quality SLAs** (freshness, completeness, uniqueness, ownership).

## 1. Motivating Problem (BazaarPulse Commerce)
An engineer renames `order_total` to `gross_total_inr` in the checkout microservice without warning. Three nightly pipelines fail, and Finance's morning revenue dashboard silently displays `₹0`. With **Data Contracts, Lineage Graphs, and automated Quality SLAs**, the breaking rename is flagged in CI *before* merge!

## 2. Core Governance Pillars (`SRC-016`)
- **Ownership & Stewardship:** Every Gold table has one named owner (team + Slack channel), documented grain, and a certified metric dictionary.
- **Least Privilege (RBAC):** Analysts query masked/curated Silver & Gold views (`pii_masked_customers`); raw PII tables (phone, email, Aadhaar/PAN, address) are restricted strictly to authorized compliance/security roles with audit logging.
- **Data Quality Scoring (`SRC-016`):** Following Airbnb's published Data Quality Score model, score warehouse assets transparently across Accuracy, Reliability/Freshness, and Stewardship so analysts immediately see whether a table is Certified or Experimental.

## 3. Worked Example: BazaarPulse Gold Table Data Contract
- **Asset:** `gold.fct_delivered_orders` | **Owner:** `analytics-eng@bazaarpulse.in`
- **Freshness SLA:** Updated daily by `06:00 IST` (Alert if `> 06:30 IST`).
- **Schema Assertions:** `order_id` (`unique`, `not_null`), `net_revenue_inr >= 0`, `row_count_delta` within `±35%` of 7-day rolling median (unless flagged festival day).

## 4. Common Mistakes & Misconception Checks
- **Mistake 1:** Treating governance as bureaucratic PDFs nobody reads instead of automated CI/CD tests and lineage metadata.
- **Misconception Check:** *Should every intern have read access to raw production customer phone numbers and payment tokens to build a city revenue chart?* → **No!** Violates Least Privilege — city revenue requires only `order_id`, `city`, `order_date`, and `net_revenue_inr`!

## 5. Analogy & Its Limits
- **Analogy:** Data lineage is a **city's electrical circuit breaker map** — before shutting off a switch upstream, you know every single room (dashboard) that will lose power.
- **Limit:** Overly rigid governance on experimental scratchpads slows down innovation; enforce strict SLAs on **Gold/Certified** assets while keeping personal sandbox schemas lightweight.

## 6. Visual Specification
```mermaid
flowchart LR
  SRC["Source App"] -->|"Data Contract"| WH["Gold Certified Table
(Owner + Freshness SLA)"]
  RBAC["RBAC / Least Privilege
(PII Masked)"] --> WH
  WH --> LIN["Lineage Graph ->
Certified Dashboards"]
```
*Alt text:* Data governance model linking source data contracts, RBAC PII masking, certified Gold tables, and downstream lineage graphs.

## 7. Practice Questions & Complete Solutions
1. **Q1:** What is the Principle of Least Privilege in analytics?
   - **Solution:** Granting each user or service account only the minimum tables, columns, and rows strictly required to perform their job function.
2. **Q2:** Why does surfacing a Data Quality Score directly in a data catalog improve upstream engineering behavior (`SRC-016`)?
   - **Solution:** Creates transparent visibility and accountability for producers while helping consumers judge trustworthiness before making business decisions.

## 8. Revision Summary & References
- Automate governance via Data Contracts, enforce Least Privilege on PII, track end-to-end lineage, and publish clear freshness/quality SLAs.
- **References:** `SRC-016` (Airbnb Engineering: Data Quality Score & Wall Framework).
