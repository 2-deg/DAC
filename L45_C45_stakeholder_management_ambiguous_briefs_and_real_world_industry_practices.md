# M09-C45-L45: Stakeholder Management, Ambiguous Briefs & Real-World Industry Practices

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
  REQ["Ambiguous Request
('Pull churn rate')"] --> CLF["5-Point Intake:
Decision, Def, Scope, SLA, Format"]
  CLF --> ANA["Execute & Reconcile"]
  ANA --> MEMO["Lead with Answer +
Explicit Denominator Footnote"]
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
