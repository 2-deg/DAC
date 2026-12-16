# M09-C44-L44: Finance, Healthcare, HR & Public-Sector Analytics (India & Global)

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
- **Real 2025 Budget (in 2020 Rupees):** $\frac{130}{1.25} = \mathbf{\text{₹}104.0\text{ Cr}}$ → True real purchasing-power growth is only **`+4.0%`**, not `+30%`!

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
  FIN["Finance: Vintage 90+ DPD
& Real vs Nominal"] --> CORE["Shared Analytical Rigor:
Aligned Denominators +
Domain Guardrails"]
  HLT["Healthcare: Case-Mix
Risk Adjustment"] --> CORE
  HR["HR: Regrettable Attrition
& Controlled Pay Equity"] --> CORE
  PUB["Public: Per-Capita &
CPI Deflation"] --> CORE
```
*Alt text:* Cross-sector map showing four industry domains unified by aligned denominators and domain-specific guardrails.

## 8. Practice Questions & Complete Solutions
1. **Q1:** A fintech lender's 90+ DPD rate dropped from 4% to 2% right after tripling loan volume last month. Why should you be skeptical?
   - **Solution:** New loans issued last month cannot physically be 90 days past due yet! Tripling the denominator with immature loans artificially cuts the overall DPD rate in half — evaluate **vintage curves** instead.
2. **Q2:** Nominal wages grew 8% while inflation was 6%. What was exact real wage growth?
   - **Solution:** $(1.08 / 1.06) - 1 = \mathbf{+1.89\%}$ (approximate: $8\% - 6\% = 2\%$).

## 9. Revision Summary & References
- Always align fiscal calendars, deflate nominal time series for inflation, evaluate credit by origination vintage, and apply strict privacy/fairness guardrails in healthcare and HR.
- **References:** `SRC-018` (World Bank Open Data — CC BY 4.0 Terms & WDI Indicators).
