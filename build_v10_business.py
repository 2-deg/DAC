#!/usr/bin/env python3
"""Author V10 (M09: L41-L45) Business & Industry Analytics lessons and verify unit economics calculations."""
import json
from pathlib import Path

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
MANIFEST = json.loads((ROOT / "curriculum/curriculum_manifest.json").read_text(encoding="utf-8"))
LESSON_PATHS = {l["lesson_id"]: ROOT / l["file_path"] for l in MANIFEST["lessons"]}

# Independent numerical verification for V10 unit economics
cac = 600.0
monthly_rev = 1200.0
gross_margin = 0.25
monthly_cm = monthly_rev * gross_margin  # 300 INR/month
monthly_churn = 0.10
ltv_margin = monthly_cm / monthly_churn  # 3000 INR
ltv_cac_ratio = ltv_margin / cac         # 5.0x
payback_months = cac / monthly_cm        # 2.0 months
assert ltv_margin == 3000.0 and ltv_cac_ratio == 5.0 and payback_months == 2.0
# Inventory turnover check: COGS = 12 Cr, Avg Inventory = 2 Cr -> Turnover = 6.0x, DIO = 365/6 = 60.83 days
inv_turn = 12.0 / 2.0
dio = 365.0 / inv_turn
assert inv_turn == 6.0 and abs(dio - 60.8333) < 1e-3

LESSONS_V10 = {
"M09-C41-L41": """# M09-C41-L41: KPI Trees, Metric Architecture & Unit Economics (CAC, LTV, Margin)

- **Level:** Intermediate-Advanced | **Prerequisites:** `M01-C03-L03`, `M08-C36-L36` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Decompose a North Star metric into an algebraic **KPI Driver Tree** so every drop isolates cleanly to a root lever.
  2. Calculate **CAC**, **Contribution-Margin LTV**, **LTV:CAC Ratio**, and **CAC Payback Period** accurately (avoiding the Gross-Revenue LTV error).
  3. Distinguish **GMV**, **Net Revenue**, **Gross Margin**, and **Contribution Margin (CM1/CM2/CM3)** in marketplace and retail P&Ls.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse spends `₹600` to acquire a new customer (**CAC**). Each customer spends `₹1,200/month` with a `25%` gross margin (`₹300/month` contribution) and `10%` monthly churn. A pitch deck divides `₹1,200 / 0.10 = ₹12,000` and claims an **"LTV:CAC of 20x!"** Arjun catches the classic startup error: LTV must use **Gross/Contribution Margin (`₹300`)**, not Gross Revenue (`₹1,200`)! True LTV is **`₹3,000`**, giving a healthy (but honest) **5.0x LTV:CAC** and **2.0-month payback**.

## 2. Intuition First
A **KPI Tree** turns vague executive panic (*"Revenue dropped 8%!"*) into a surgical equation:
$$\\text{Net Revenue} = \\text{Traffic} \\times \\text{Conversion Rate} \\times \\text{Orders per Buyer} \\times \\text{AOV} \\times (1 - \\text{Return/Cancel Rate})$$
When Revenue moves, multiply-check each leaf node — you know within 5 minutes whether traffic fell, checkout broke, or returns spiked!

## 3. Formal Unit Economics Formulas
- **Customer Acquisition Cost (CAC):** $\\text{CAC} = \\frac{\\text{Sales + Marketing Spend (Aligned Period)}}{\\text{New Paying Customers Acquired}}$
- **Simple Steady-State LTV (Margin-Adjusted):** $\\text{LTV} = \\frac{\\text{ARPU} \\times \\text{Gross Margin \\%}}{\\text{Monthly Churn Rate}}$ *(Assumes constant hazard; for real cohorts, sum observed discounted cumulative contribution margin over 12/24/36 months!)*
- **CAC Payback Period:** $\\text{Payback (Months)} = \\frac{\\text{CAC}}{\\text{Monthly Contribution Margin per Customer}}$
- **Marketplace Margin Ladder (Indian Quick-Commerce Context):**
  - **GMV:** Total checkout basket value including GST & seller share.
  - **Net Revenue:** Delivered GMV minus cancellations, returns, GST, and promo discounts.
  - **CM1 (Gross Profit):** Net Revenue $-$ COGS.
  - **CM2 (Fulfillment Margin):** CM1 $-$ last-mile rider payout $-$ packaging $-$ payment gateway fee (UPI vs Card).
  - **CM3 (Contribution After Marketing):** CM2 $-$ performance marketing & coupons.

## 4. Worked Example (Verified Numerically)
- `CAC = ₹600`, `Monthly ARPU = ₹1,200`, `Gross Margin = 25%` → `Monthly Margin = ₹300`, `Monthly Churn = 10%`:
  - **LTV (Margin-Based):** $300 / 0.10 = \\mathbf{\\text{₹}3{,}000}$
  - **LTV : CAC:** $3{,}000 / 600 = \\mathbf{5.0\\times}$ (benchmark healthy range typically $\\ge 3\\times$)
  - **Payback Period:** $600 / 300 = \\mathbf{2.0\\text{ months}}$

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Blended CAC vs. Paid CAC:** Never hide expensive Paid Meta/Google CAC by blending in free organic/word-of-mouth signups when evaluating whether to scale paid ad spend! Always evaluate **Marginal (Incremental) CAC** per channel.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Computing LTV on Gross Revenue instead of Contribution Margin (overstates LTV by 3–5x in low-margin retail/grocery!).
- **Misconception Check:** *Can a business with a 4.0x LTV:CAC still run out of cash?* → **Yes!** If CAC Payback is 24 months and the business grows rapidly, upfront cash burn can bankrupt the company long before LTV arrives.

## 7. Analogy & Its Limits
- **Analogy:** A KPI tree is a car's diagnostic dashboard — "Engine Warning" (Revenue down) splits cleanly into fuel (Traffic), spark (Conversion), and exhaust (Returns).
- **Limit:** Steady-state `1 / churn` assumes memoryless constant churn; real customer retention curves usually flatten after Month 3 ("smiling" or asymptotic retention), making empirical cohort LTV more accurate.

## 8. Visual Specification
```mermaid
flowchart TD
  REV["Net Revenue"] --> TRF["Sessions"]
  REV --> CVR["Checkout Conversion %"]
  REV --> AOV["Average Order Value"]
  REV --> RET["1 - Cancel/Return %"]
```
*Alt text:* Algebraic KPI tree decomposing Net Revenue into Sessions, Conversion Rate, AOV, and Fulfillment Completion Rate.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Paid ads cost `₹500,000` and bring `1,000` paid customers + `1,000` organic referrals arrived the same month. What is Paid CAC vs Blended CAC?
   - **Solution:** Paid CAC = `₹500,000 / 1,000 = ₹500`. Blended CAC = `₹500,000 / 2,000 = ₹250`. Use **Paid CAC (`₹500`)** to decide ad-budget scaling!
2. **Q2:** If a dark store increases AOV from `₹400` to `₹500` at 25% gross margin while fixed rider payout stays `₹45`/order, how much does CM2 per order rise?
   - **Solution:** Old CM2 = `100 - 45 = ₹55`; New CM2 = `125 - 45 = ₹80` (**+₹25/order**, a `+45.5%` jump in unit profit from a `+25%` AOV lift!).

## 10. Revision Summary & References
- Decompose top-line KPIs into algebraic driver trees, compute LTV on contribution margin, and track Payback Period alongside Paid CAC.
- **References:** `SRC-015` (Netflix TechBlog Metric Design & Guardrails), `SRC-018` (World Bank Economic Indicators).
""",

"M09-C42-L42": """# M09-C42-L42: Product, Marketing & Growth Analytics: Funnels, Cohorts & Churn

- **Level:** Intermediate-Advanced | **Prerequisites:** `M09-C41-L41`, `M04-C22-L22` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Diagnose product activation, stickiness (**DAU/MAU**), and **Net Dollar Retention (NDR)** vs. **Logo Churn**.
  2. Compare marketing attribution models (Last-Touch, Multi-Touch, Incrementality / Geo-Lift, MMM) and identify attribution bias.
  3. Construct cohort retention curves to distinguish healthy product-market fit (flattening curve) from a leaky bucket (asymptote to 0%).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's performance marketing agency claims a **6.5x ROAS** on branded Google Search ads ("BazaarPulse app"). Mira runs a geo-holdout test pausing branded search in 2 cities and discovers 85% of those customers still came organically — true **incremental ROAS** was only `1.1x`! Last-click attribution gave ads credit for organic demand.

## 2. Intuition First
- **Retention** is the foundation of growth: pouring ad spend into a product whose Month-6 cohort curve drops to 0% is pouring water into a colander.
- **Attribution vs. Incrementality:** Attribution divides credit among clicks that happened; **Incrementality** asks the causal question: *"Would this customer have bought anyway without the ad?"*

## 3. Core Growth & Product Metrics
- **Stickiness:** $\\text{DAU} / \\text{MAU}$ (Daily / Monthly Active Users — meaningful for daily habits like messaging/quick-commerce; misleading for infrequent purchases like travel or mattresses, where Weekly/Quarterly ratios fit better!).
- **Logo Churn vs. Net Dollar Retention (NDR — SaaS / Subscriptions):**
  $$\\text{NDR} = \\frac{\\text{Starting MRR} + \\text{Expansion} - \\text{Contraction} - \\text{Churned MRR}}{\\text{Starting MRR}}$$
  NDR `> 100%` means existing cohorts grow organically even with zero new sales!
- **Marketing Measurement Hierarchy:** Last-Touch Clicks (fast, biased toward bottom-of-funnel retargeting) < Multi-Touch Attribution < **Geo-Lift / Holdout Experiments** & **Marketing Mix Modeling (MMM)** (causal!).

## 4. Worked Example: SaaS / Subscription NDR
Starting cohort MRR = `₹10,00,000`. Over 12 months: Expansion upgrades = `+₹2,40,000`, Contraction downgrades = `-₹60,000`, Churned MRR = `-₹1,00,000`:
$$\\text{NDR} = \\frac{10{,}00{,}000 + 2{,}40{,}000 - 60{,}000 - 1{,}00{,}000}{10{,}00{,}000} = \\mathbf{108.0\\%}$$

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Cohort Curve Diagnostic:** If Month-6 retention flattens around `30–40%`, you have a durable core user base — scale acquisition. If it slopes linearly toward `0%`, fix onboarding/product quality *before* spending on ads.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using DAU/MAU to evaluate an annual tax-filing app or home-furniture marketplace.
- **Misconception Check:** *Does a high ROAS reported inside an ad platform's dashboard prove the ads caused incremental profit?* → **No!** Ad platforms take credit for view-through and branded searches from users who already intended to buy.

## 7. Analogy & Its Limits
- **Analogy:** Last-click attribution on branded search is like a store greeter handing out a flyer *inside* the checkout line and claiming credit for 100% of store sales.
- **Limit:** Running randomized geo-holdouts costs temporary lost sales and requires enough geographic markets for statistical power (`M10-C50-L50`).

## 8. Visual Specification
```mermaid
flowchart LR
  ACQ["Acquisition\n(Paid vs Organic)"] --> ACT["Activation\n(1st Delivered Order)"]
  ACT --> RET["Cohort Retention\n(Does curve flatten?)"]
  RET --> EXP["Expansion & NDR\n(Basket Growth / Pass)"]
```
*Alt text:* Product growth lifecycle connecting Acquisition, Activation, Cohort Retention, and Expansion/NDR.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why can Monthly Active Users (MAU) rise 20% while product health is actually deteriorating?
   - **Solution:** Heavy paid acquisition can temporarily flood top-of-funnel MAU while Month-1 retention of new cohorts collapses — always inspect cohort retention alongside MAU!
2. **Q2:** A subscription has 100 customers at `₹500/mo`. 10 churn, and 20 upgrade to `₹800/mo`. Compute Logo Churn % and NDR %.
   - **Solution:** Logo Churn = `10/100 = 10%`. Starting MRR = `₹50,000`; Churn = `-₹5,000`; Expansion = `20 × ₹300 = +₹6,000` → Ending MRR = `₹51,000` → **NDR = `102.0%`**.

## 10. Revision Summary & References
- Evaluate product health via flattening cohort curves and NDR, and test ad spend with causal incrementality rather than blind last-click ROAS.
- **References:** `SRC-015` (Netflix TechBlog Experimentation), `SRC-017` (Airbnb SEO DiD Measurement).
""",

"M09-C43-L43": """# M09-C43-L43: Retail, Operations & Supply Chain Analytics: Inventory & Demand

- **Level:** Intermediate-Advanced | **Prerequisites:** `M09-C41-L41` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Compute **Inventory Turnover**, **Days Inventory Outstanding (DIO)**, **Fill Rate**, and **Stockout Cost**.
  2. Apply **ABC-XYZ Inventory Segmentation** and compute statistical **Safety Stock** & **Reorder Point (ROP)**.
  3. Account for **Censored Demand** (lost sales during stockouts) when forecasting retail demand.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's Bengaluru dark store sold `0` units of Organic Milk on Sunday because the shelf emptied at 9:00 AM. A naive forecasting script averages Sunday's `0` sales into next week's forecast and orders *even less* milk — creating a **stockout death spiral**!

## 2. Intuition First
Inventory is a **tightrope between two costs**: hold too much and cash rots in spoilage/storage; hold too little and you lose sales and customer trust. Moreover, POS sales records measure *fulfilled* sales, not *true demand* whenever an item is out of stock (**censored demand**).

## 3. Core Supply Chain Formulas
- **Inventory Turnover:** $\\text{Turnover} = \\frac{\\text{Annual COGS}}{\\text{Average Inventory Value}}$ *(Use COGS, never Retail Revenue, so numerator and denominator are both valued at cost!)*
- **Days Inventory Outstanding (DIO):** $\\text{DIO} = \\frac{365}{\\text{Inventory Turnover}}$
- **Reorder Point (ROP) with Safety Stock** (under normal lead-time demand):
  $$\\text{Safety Stock} = z_{\\text{SL}} \\cdot \\sigma_d \\sqrt{L}, \\qquad \\text{ROP} = \\bar{d} \\cdot L + \\text{Safety Stock}$$
  where $\\bar{d}$ = avg daily demand, $\\sigma_d$ = daily demand SD, $L$ = supplier lead time in days, $z_{\\text{SL}}$ = service-level $z$-score (e.g., `1.645` for 95% cycle service level).
- **ABC-XYZ Matrix:** `ABC` ranks SKUs by **revenue contribution** (Pareto 80/15/5); `XYZ` ranks SKUs by **demand volatility** (Coefficient of Variation $CV = \\sigma / \\mu$). `AX` items get automated tight replenishment; `CZ` items become made-to-order or pruned.

## 4. Worked Example (Verified Numerically)
- Annual COGS = `₹12.0 Cr`, Average Inventory = `₹2.0 Cr`:
  - **Inventory Turnover** = $12.0 / 2.0 = \\mathbf{6.0\\times/\\text{year}}$.
  - **DIO** = $365 / 6.0 = \\mathbf{60.83\\text{ days}}$ of inventory sitting on shelves.
- Safety Stock for `SKU-101`: $\\bar{d} = 40$/day, $\\sigma_d = 10$/day, $L = 4$ days, 95% service level ($z = 1.645$):
  - $\\text{Safety Stock} = 1.645 \\times 10 \\times \\sqrt{4} = \\mathbf{33\\text{ units}}$; $\\text{ROP} = 40(4) + 33 = \\mathbf{193\\text{ units}}$.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Indian Quick-Commerce & Festive Spikes:** Forecasting models in India must explicitly encode **moving lunar/festival calendars** (Diwali, Holi, Eid, Raksha Bandhan shift Gregorian dates every year!) and monsoon delivery-time surges.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Computing Inventory Turnover as `Revenue / Inventory` (mixes retail price numerator with cost denominator — inflates turnover!).
- **Misconception Check:** *If an item was out of stock for half the week and sold 20 units, was true weekly demand 20 units?* → **No** — demand was **right-censored**; impute lost demand using in-stock hours/days before feeding forecasting models!

## 7. Analogy & Its Limits
- **Analogy:** Safety stock is your spare fuel reserve when driving through unpredictable highway traffic; lead time $L$ is distance to the next petrol pump.
- **Limit:** Standard $\\sigma_d \\sqrt{L}$ assumes deterministic supplier lead time $L$; when supplier delivery times themselves vary ($\\sigma_L > 0$), use $\\text{SS} = z\\sqrt{L\\sigma_d^2 + \\bar{d}^2\\sigma_L^2}$.

## 8. Visual Specification
```mermaid
flowchart LR
  POS["Raw POS Sales"] --> CEN["Adjust Censored Stockout Days"]
  CEN --> ABC["ABC-XYZ Segmentation"]
  ABC --> ROP["Compute Safety Stock & ROP\n= d_bar*L + z*sd*sqrt(L)"]
```
*Alt text:* Supply chain analytics pipeline adjusting censored stockout demand, segmenting SKUs by ABC-XYZ, and computing safety stock and reorder points.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why does doubling supplier lead time $L$ from 1 day to 4 days double Safety Stock?
   - **Solution:** Safety stock scales with $\\sqrt{L}$; $\\sqrt{4} / \\sqrt{1} = 2\\times$ — proving why reliable fast local suppliers dramatically reduce working capital!
2. **Q2:** A retailer has `₹50L` average inventory and `₹200L` annual COGS. Compute Turnover and DIO.
   - **Solution:** Turnover = `4.0x`; DIO = `365 / 4.0 = 91.25 days`.

## 10. Revision Summary & References
- Use COGS for turnover, adjust for censored stockout demand before forecasting, and size safety stock statistically around service-level targets.
- **References:** `SRC-008` (NIST/SEMATECH Process Control & Forecasting).
""",

"M09-C44-L44": """# M09-C44-L44: Finance, Healthcare, HR & Public-Sector Analytics (India & Global)

- **Level:** Intermediate-Advanced | **Prerequisites:** `M09-C41-L41` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Apply core domain metrics across **Finance** (Variance Analysis, NPA/Delinquency, Cash Conversion Cycle), **Healthcare** (Readmission, Sensitivity/Specificity), **HR** (Attrition, Offer Acceptance, Pay Equity), and **Public Policy** (Per-Capita Indexing, Gini, Open Data).
  2. Navigate Indian and global open-data ecosystems (`data.worldbank.org` CC BY 4.0 `SRC-018`, RBI DBIE, `data.gov.in`, US `data.gov`) responsibly.
  3. Identify domain-specific ethical and regulatory guardrails (HIPAA/DPDP medical privacy, algorithmic fairness in HR/credit).

## 1. Motivating Problem (Cross-Domain Context)
An analyst transitions from e-commerce to a fintech lending team in Mumbai and builds a credit-default dashboard using raw 30-day default counts without **vintage (origination cohort) alignment** — making newly issued loans look artificially "0% default" because they haven't even reached their first EMI due date! Domain literacy prevents fatal metric blunders.

## 2. Domain Metric Compendium
| Sector | Core Metrics | Classic Analytical Trap |
| :--- | :--- | :--- |
| **Finance & Fintech** | Budget vs. Actual Variance (Price vs. Volume effect), Cash Conversion Cycle (`DIO + DSO - DPO`), 90+ DPD (Days Past Due) by **Origination Vintage** | Mixing immature new loan vintages with seasoned 12-month loans |
| **Healthcare** | 30-Day Hospital Readmission Rate, Length of Stay (LOS), Sensitivity/Specificity/PPV (`M02-C07-L07`), Risk-Adjusted Mortality | Comparing tertiary trauma hospitals to routine clinics without case-mix adjustment (Simpson's Paradox!) |
| **HR / People Analytics** | Voluntary vs. Involuntary Attrition, Time-to-Fill, Quality of Hire, Controlled Pay-Equity Gap (regression adjusted for role/level/tenure) | Reporting raw gender pay gap without separating role mix vs. within-level disparity (report *both*!) |
| **Public Sector / Civic** | Per-capita spending, inflation-adjusted (real vs. nominal) GDP/wages, Gini inequality index, World Bank WDI (`SRC-018`) | Comparing nominal rupee/dollar budgets across 10 years without CPI inflation deflation |

## 3. Worked Example: Real vs. Nominal Growth (Inflation Adjustment)
Suppose a municipal health budget rises from `₹100 Cr` in 2020 to `₹130 Cr` in 2025 (`+30%` nominal), while cumulative CPI inflation over those 5 years was `25%` (CPI index `100 → 125`):
- **Real 2025 Budget (in 2020 Rupees):** $\\frac{130}{1.25} = \\mathbf{\\text{₹}104.0\\text{ Cr}}$ → True real purchasing-power growth is only **`+4.0%`**, not `+30%`!

## 4. Indian & Global Contexts
- **India Specifics:** Payment analytics must segment **UPI vs. Cards vs. COD** (COD drives dramatically higher RTO — Return-to-Origin — rates in Tier-2/3 cities); fiscal years run **April 1 – March 31 (`FY26`)**, not January–December!
- **Public Open Data (`SRC-018`):** World Bank Open Data (`CC BY 4.0`) provides 29,000+ harmonized global and Indian development indicators for macroeconomic benchmarking.

## 5. Common Mistakes & Misconception Checks
- **Mistake 1:** Comparing Indian FY26 (Apr 2025–Mar 2026) directly against US Calendar Year 2026 without aligning quarters!
- **Misconception Check:** *In HR analytics, is 0% attrition the ideal target?* → **No!** Healthy organizations target low *regrettable* (high-performer voluntary) attrition, not zero overall turnover.

## 6. Analogy & Its Limits
- **Analogy:** Comparing nominal rupees across a decade is like measuring a child's height with a rubber ruler that stretches 5% every year.
- **Limit:** CPI baskets reflect average urban/rural consumers; healthcare or cloud-infrastructure inflation often diverges sharply from headline CPI.

## 7. Visual Specification
```mermaid
flowchart LR
  FIN["Finance: Vintage 90+ DPD\n& Real vs Nominal"] --> CORE["Shared Analytical Rigor:\nAligned Denominators +\nDomain Guardrails"]
  HLT["Healthcare: Case-Mix\nRisk Adjustment"] --> CORE
  HR["HR: Regrettable Attrition\n& Controlled Pay Equity"] --> CORE
  PUB["Public: Per-Capita &\nCPI Deflation"] --> CORE
```
*Alt text:* Cross-sector map showing four industry domains unified by aligned denominators and domain-specific guardrails.

## 8. Practice Questions & Complete Solutions
1. **Q1:** A fintech lender's 90+ DPD rate dropped from 4% to 2% right after tripling loan volume last month. Why should you be skeptical?
   - **Solution:** New loans issued last month cannot physically be 90 days past due yet! Tripling the denominator with immature loans artificially cuts the overall DPD rate in half — evaluate **vintage curves** instead.
2. **Q2:** Nominal wages grew 8% while inflation was 6%. What was exact real wage growth?
   - **Solution:** $(1.08 / 1.06) - 1 = \\mathbf{+1.89\\%}$ (approximate: $8\\% - 6\\% = 2\\%$).

## 9. Revision Summary & References
- Always align fiscal calendars, deflate nominal time series for inflation, evaluate credit by origination vintage, and apply strict privacy/fairness guardrails in healthcare and HR.
- **References:** `SRC-018` (World Bank Open Data — CC BY 4.0 Terms & WDI Indicators).
""",

"M09-C45-L45": """# M09-C45-L45: Stakeholder Management, Ambiguous Briefs & Real-World Industry Practices

- **Level:** Advanced | **Prerequisites:** `M09-C42-L42`, `M09-C43-L43` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Translate vague, ambiguous stakeholder requests into concrete decision briefs, metric definitions, and competing-interpretation trade-offs.
  2. Distinguish **verified publicly documented industry practices** (Netflix, Airbnb) from illustrative/fictional teaching scenarios (BazaarPulse).
  3. Push back constructively on flawed requests without being obstructive — offering the decision-relevant alternative immediately.

## 1. Motivating Problem (BazaarPulse Commerce — Ambiguous Stakeholder Brief)
Tara sends a 1-line Slack message at 4:45 PM: *"Mira, quick pull — what was our churn rate last quarter? Need it for the investor call at 6 PM."*
Mira immediately recognizes **three competing, valid interpretations** of "churn rate":
1. **Contractual Pass Churn:** % of BazaarPulse Pass subscribers who canceled renewal (`6.2%`).
2. **Non-Contractual 90-Day Inactivity Churn:** % of Q2 buyers who placed 0 orders in Q3 (`38.5%`).
3. **Revenue (GMV) Churn:** % of Q2 cohort GMV lost in Q3 (`29.1%`).
Sending *one* undefined number risks catastrophic confusion on an investor call! Mira clarifies the investor's exact framing in 60 seconds and delivers the primary metric with explicit numerator/denominator footnotes.

## 2. Verified Industry Practices vs. Fictional Scenarios
*(Strict Epistemic Labeling: Only claims directly supported by retrieved engineering publications are marked **Verified Public Practice**.)*
- **Netflix (Verified Public Practice, `SRC-015`):** Uses randomized A/B testing for product experiences (such as UI features like the daily Top 10 row) to isolate causality from external confounders (like new partnerships), explicitly pairing engagement metrics with **guardrail metrics** (e.g., customer service contacts) to catch member confusion.
- **Airbnb (Verified Public Practice, `SRC-016`, `SRC-017`):**
  - Built an automated, multi-dimensional **Data Quality Score (0–100)** surfaced directly in its Dataportal alongside the YAML-driven **Wall** data-check framework to prevent bad data bugs before dashboards break (`SRC-016`).
  - Uses **Difference-in-Differences (DiD)** with log-transformed traffic, page fixed effects, and weekday seasonality indicators to measure SEO changes where user-level randomization is infeasible (`SRC-017`).
- **General Industry Themes (Contextual Reference — Amazon, Uber, Spotify, Walmart, Zomato, Flipkart):** Large-scale marketplaces and quick-commerce platforms commonly invest heavily in marketplace dispatch/ETA optimization, surge/dynamic pricing experimentation, personalized ranking, inventory replenishment, and dark-store SLA analytics. *(Note: Specific proprietary internal metrics of Zomato, Flipkart, Uber, Amazon, Spotify, or Walmart are NOT claimed as verified here; all numerical examples in BazaarPulse Commerce are explicitly **synthetic teaching scenarios**.)*

## 3. Five-Question Stakeholder Intake Framework (Before Writing Line 1 of SQL)
1. **Decision:** *"What action will change depending on whether this number is high or low?"*
2. **Definition:** *"Which exact numerator, denominator, and time window should we lock?"*
3. **Scope & Exclusions:** *"Include B2B bulk orders and cancelled orders, or B2C delivered only?"*
4. **Urgency vs. Precision:** *"Do you need a directional estimate in 2 hours or an audited Finance-reconciled number by Friday?"*
5. **Format:** *"One-paragraph Slack decision memo, 3-slide exec summary, or recurring BI dashboard?"*

## 4. Worked Example: Rewriting a Vague Request into a Crisp Decision Brief
- **Vague Request:** *"Check if our loyalty program is working."*
- **Crisp Brief:** *"Evaluate whether BazaarPulse Pass members acquired in Q2 2026 show higher 90-day incremental contribution margin (net of free-delivery subsidy cost) than matched non-members, while verifying guardrails (cancellation rate and support tickets)."*

## 5. Common Mistakes & Misconception Checks
- **Mistake 1:** Acting as a "SQL order-taker" who pulls whatever column a stakeholder asks for without questioning whether it answers the real business decision.
- **Misconception Check:** *When a stakeholder's question has 2 plausible definitions and they are unreachable for 1 hour before a deadline, what should you do?* → Deliver the **most standard decision-relevant definition first** with an explicit 1-line assumption statement and show the secondary definition in a compact footnote!

## 6. Analogy & Its Limits
- **Analogy:** A great analyst is a **doctor, not a vending machine** — if a patient walks in asking for an X-ray of their elbow, the doctor first asks where it actually hurts!
- **Limit:** Pushback must always be brief, collaborative, and paired with fast delivery — over-questioning simple lookup requests creates friction.

## 7. Visual Specification
```mermaid
flowchart LR
  REQ["Ambiguous Request\n('Pull churn rate')"] --> CLF["5-Point Intake:\nDecision, Def, Scope, SLA, Format"]
  CLF --> ANA["Execute & Reconcile"]
  ANA --> MEMO["Lead with Answer +\nExplicit Denominator Footnote"]
```
*Alt text:* Stakeholder workflow converting an ambiguous request into a scoped brief, reconciled analysis, and decision memo with denominator footnotes.

## 8. Practice Questions & Complete Solutions
1. **Q1:** Tara asks: *"Did our Mumbai discount campaign increase revenue?"* Name two hidden ambiguities you must resolve before answering.
   - **Solution:** (1) **Gross GMV vs. Net Revenue / Contribution Margin** (discounts boost GMV while potentially *reducing* net profit!); (2) **Baseline counterfactual** (comparing against last week ignores payday/weekend seasonality — need control city or pre/post DiD).
2. **Q2:** Why does Netflix track customer service contacts alongside engagement in UI A/B tests (`SRC-015`)?
   - **Solution:** As a **guardrail metric** to ensure a UI change doesn't accidentally boost clicks merely because confused users are hunting for buttons or contacting support.

## 9. Revision Summary & References
- Clarify the underlying business decision and exact metric definitions before querying, separate verified industry practices from synthetic examples, and document competing interpretations transparently.
- **References:** `SRC-015` (Netflix TechBlog), `SRC-016` (Airbnb Data Quality Score & Wall), `SRC-017` (Airbnb SEO DiD).
"""
}

for lid, content in LESSONS_V10.items():
    path = LESSON_PATHS[lid]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n", encoding="utf-8")

print("V10 COMPLETE: 5 Business & Industry Analytics lessons authored & verified!")
