# M09-C41-L41: KPI Trees, Metric Architecture & Unit Economics (CAC, LTV, Margin)

- **Level:** Intermediate-Advanced | **Prerequisites:** `M01-C03-L03`, `M08-C36-L36` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Decompose a North Star metric into an algebraic **KPI Driver Tree** so every drop isolates cleanly to a root lever.
  2. Calculate **CAC**, **Contribution-Margin LTV**, **LTV:CAC Ratio**, and **CAC Payback Period** accurately (avoiding the Gross-Revenue LTV error).
  3. Distinguish **GMV**, **Net Revenue**, **Gross Margin**, and **Contribution Margin (CM1/CM2/CM3)** in marketplace and retail P&Ls.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse spends `₹600` to acquire a new customer (**CAC**). Each customer spends `₹1,200/month` with a `25%` gross margin (`₹300/month` contribution) and `10%` monthly churn. A pitch deck divides `₹1,200 / 0.10 = ₹12,000` and claims an **"LTV:CAC of 20x!"** Arjun catches the classic startup error: LTV must use **Gross/Contribution Margin (`₹300`)**, not Gross Revenue (`₹1,200`)! True LTV is **`₹3,000`**, giving a healthy (but honest) **5.0x LTV:CAC** and **2.0-month payback**.

## 2. Intuition First
A **KPI Tree** turns vague executive panic (*"Revenue dropped 8%!"*) into a surgical equation:
$$\text{Net Revenue} = \text{Traffic} \times \text{Conversion Rate} \times \text{Orders per Buyer} \times \text{AOV} \times (1 - \text{Return/Cancel Rate})$$
When Revenue moves, multiply-check each leaf node — you know within 5 minutes whether traffic fell, checkout broke, or returns spiked!

## 3. Formal Unit Economics Formulas
- **Customer Acquisition Cost (CAC):** $\text{CAC} = \frac{\text{Sales + Marketing Spend (Aligned Period)}}{\text{New Paying Customers Acquired}}$
- **Simple Steady-State LTV (Margin-Adjusted):** $\text{LTV} = \frac{\text{ARPU} \times \text{Gross Margin \%}}{\text{Monthly Churn Rate}}$ *(Assumes constant hazard; for real cohorts, sum observed discounted cumulative contribution margin over 12/24/36 months!)*
- **CAC Payback Period:** $\text{Payback (Months)} = \frac{\text{CAC}}{\text{Monthly Contribution Margin per Customer}}$
- **Marketplace Margin Ladder (Indian Quick-Commerce Context):**
  - **GMV:** Total checkout basket value including GST & seller share.
  - **Net Revenue:** Delivered GMV minus cancellations, returns, GST, and promo discounts.
  - **CM1 (Gross Profit):** Net Revenue $-$ COGS.
  - **CM2 (Fulfillment Margin):** CM1 $-$ last-mile rider payout $-$ packaging $-$ payment gateway fee (UPI vs Card).
  - **CM3 (Contribution After Marketing):** CM2 $-$ performance marketing & coupons.

## 4. Worked Example (Verified Numerically)
- `CAC = ₹600`, `Monthly ARPU = ₹1,200`, `Gross Margin = 25%` → `Monthly Margin = ₹300`, `Monthly Churn = 10%`:
  - **LTV (Margin-Based):** $300 / 0.10 = \mathbf{\text{₹}3{,}000}$
  - **LTV : CAC:** $3{,}000 / 600 = \mathbf{5.0\times}$ (benchmark healthy range typically $\ge 3\times$)
  - **Payback Period:** $600 / 300 = \mathbf{2.0\text{ months}}$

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
