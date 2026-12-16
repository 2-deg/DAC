# M09-C42-L42: Product, Marketing & Growth Analytics: Funnels, Cohorts & Churn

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
- **Stickiness:** $\text{DAU} / \text{MAU}$ (Daily / Monthly Active Users — meaningful for daily habits like messaging/quick-commerce; misleading for infrequent purchases like travel or mattresses, where Weekly/Quarterly ratios fit better!).
- **Logo Churn vs. Net Dollar Retention (NDR — SaaS / Subscriptions):**
  $$\text{NDR} = \frac{\text{Starting MRR} + \text{Expansion} - \text{Contraction} - \text{Churned MRR}}{\text{Starting MRR}}$$
  NDR `> 100%` means existing cohorts grow organically even with zero new sales!
- **Marketing Measurement Hierarchy:** Last-Touch Clicks (fast, biased toward bottom-of-funnel retargeting) < Multi-Touch Attribution < **Geo-Lift / Holdout Experiments** & **Marketing Mix Modeling (MMM)** (causal!).

## 4. Worked Example: SaaS / Subscription NDR
Starting cohort MRR = `₹10,00,000`. Over 12 months: Expansion upgrades = `+₹2,40,000`, Contraction downgrades = `-₹60,000`, Churned MRR = `-₹1,00,000`:
$$\text{NDR} = \frac{10{,}00{,}000 + 2{,}40{,}000 - 60{,}000 - 1{,}00{,}000}{10{,}00{,}000} = \mathbf{108.0\%}$$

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
  ACQ["Acquisition
(Paid vs Organic)"] --> ACT["Activation
(1st Delivered Order)"]
  ACT --> RET["Cohort Retention
(Does curve flatten?)"]
  RET --> EXP["Expansion & NDR
(Basket Growth / Pass)"]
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
