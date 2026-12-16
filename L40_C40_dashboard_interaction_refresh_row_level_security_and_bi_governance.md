# M08-C40-L40: Dashboard Interaction, Refresh, Row-Level Security & BI Governance

- **Level:** Advanced | **Prerequisites:** `M08-C38-L38`, `M08-C39-L39` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Design executive dashboards using the **Overview → Breakdown → Detail** progressive disclosure layout with intentional cross-filtering.
  2. Configure **Dynamic Row-Level Security (RLS)** so regional managers see only their authorized cities via `USERPRINCIPALNAME()` / `USERNAME()`.
  3. Establish BI governance: certified datasets, incremental refresh, metric dictionaries, and dashboard validation checklists.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse has 5 regional hub managers. Mira initially creates 5 separate copies of the Power BI dashboard (`Dashboard_Mumbai.pbix`, `Dashboard_Pune.pbix`, ...). Every time Tara asks to change one KPI formula, Mira has to edit 5 files — and accidentally leaves Pune running last month's formula! Consolidating into **1 Certified Semantic Model + Dynamic RLS** eliminates version drift and protects confidential regional margins.

## 2. Intuition First
A dashboard is a **living software product**, not a one-time screenshot. Without certified definitions, scheduled refresh monitoring, and Row-Level Security, organizations rapidly drown in "Metric Chaos" (3 dashboards showing 3 different revenue numbers in the same board meeting).

## 3. Core BI Governance Pillars
1. **Layout & Interaction Discipline:**
   - Top Strip: 3–5 KPI Cards (Current Value, Target/Budget, YoY/MoM Delta, Sparkline).
   - Middle Tier: 2–3 Diagnostic Breakdowns (City Bar, Daily Trend, Funnel/Cohort).
   - Bottom / Drill-Through Page: Granular Order-Level Exception Table (never dump 50,000 raw rows on Page 1!).
   - Limit visuals per page to **<= 6–8** so queries stay sub-second and cognitive load stays low.
2. **Dynamic Row-Level Security (RLS):**
   - Maintain a security mapping table `sec_user_city(user_email, city_sk)` filtering `dim_city`.
   - Power BI Role Filter on `sec_user_city`: `[user_email] = USERPRINCIPALNAME()`.
   - Always test using **"View As Role"** before publishing! Note: RLS applies to *Viewer* workspace roles; Workspace Admins/Members bypass RLS!
3. **Refresh & Certification:**
   - Use **Incremental Refresh** (refresh only the last 7 days of hot partitions while archiving historical years) to cut warehouse compute cost and refresh time.
   - Stamp golden models as **Certified** with an in-dashboard **"Metric Definitions & Last Refreshed Timestamp"** footer!

## 4. Worked Example: Dashboard Pre-Launch Validation Checklist (See `business_intelligence/bazaarpulse_bi_dashboard_spec.md`)
Before publishing any BazaarPulse dashboard, Mira signs off 6 gates:
1. Total Revenue reconciles within `₹0.01` against Finance SQL source of truth.
2. All filters/slicers tested for blank states and zero-division edge cases.
3. Dynamic RLS verified via "View As" for at least 2 regional managers + 1 executive.
4. Load time measured via Performance Analyzer (`< 2.5 sec` cold load).
5. Colorblind contrast & descriptive titles verified (`M07-C35-L35`).
6. Data freshness timestamp displayed prominently in top-right header.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Self-Serve vs. Governed BI:** Give business teams self-serve access *on top of* a **Certified Semantic Model** (thin reports connected to one shared model) so they can build custom charts while every team still shares identical DAX/SQL KPI definitions.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Granting regional managers "Contributor" or "Member" workspace access — **bypasses Power BI RLS completely** and exposes confidential competitor/city margins! Always assign RLS users to the **Viewer** role (or Power BI App audience).
- **Misconception Check:** *Does hiding a page or column in a BI report provide real data security?* → **No!** Hiding is UI convenience only; enforce real security at the warehouse or RLS layer.

## 7. Analogy & Its Limits
- **Analogy:** A Certified Semantic Model with Dynamic RLS is like a single bank vault where every employee's badge opens only their assigned safety deposit box — instead of photocopying cash into 5 unlocked folders.
- **Limit:** Complex many-to-many RLS rules can add query overhead; test query plans under realistic concurrent user loads.

## 8. Visual Specification
```mermaid
flowchart LR
  WH["Certified SQL Warehouse"] --> SM["Single Certified Semantic Model
(Star Schema + DAX + Incremental Refresh)"]
  SEC["sec_user_city
(Dynamic RLS)"] --> SM
  SM --> EXEC["Executive Overview
(All India)"]
  SM --> MGR["Regional Managers
(RLS Filtered to Own City)"]
```
*Alt text:* Governed BI architecture serving both executives and RLS-filtered regional managers from one certified semantic model.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why did a Mumbai hub manager see Bengaluru's confidential margin data even though Mira configured Dynamic RLS on `dim_city`?
   - **Solution:** Likely assigned the manager a Workspace Admin/Member/Contributor role (which bypasses RLS in Power BI) instead of **Viewer**, or forgot to check "Apply security filter in both directions" when bridging through a mapping table.
2. **Q2:** Why should every executive dashboard display a `Last Refreshed` timestamp?
   - **Solution:** Prevents executives from mistaking a stalled pipeline (stale data from 3 days ago) for a real-time business drop.

## 10. Revision Summary & References
- Build one certified semantic model, secure it with Dynamic RLS on Viewer roles, optimize with incremental refresh, and validate reconciliation and speed before launch.
- **References:** `SRC-011` (Microsoft Learn Power BI Guidance), `SRC-012` (Tableau Help).
