# M01-C03-L03: Ratios, Percentages, Weighted Averages & Denominator Traps

- **Level:** Beginner | **Prerequisites:** `M01-C01-L01` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Distinguish percentage change (relative) from percentage-point change (absolute).
  2. Compute weighted averages accurately and prove why taking the "average of averages" fails.
  3. Identify and fix denominator mismatches in conversion, retention, and margin metrics.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse operates in two hubs: **Mumbai** (10,000 orders, 92% on-time) and **Pune** (1,000 orders, 70% on-time). An operations slide averages the two city percentages: $(92\% + 70\%)/2 = 81.0\%$, triggering an emergency escalation from Tara. Mira checks the raw totals and finds the company-wide on-time rate is actually **90.0%**!

## 2. Intuition First
A ratio is a compressed fraction: $\frac{	ext{Numerator}}{	ext{Denominator}}$. Once you compress two fractions into percentages, you throw away their denominators (weights). Averaging percentages treats a tiny 10-order pilot zone as equally important as a 10,000-order flagship city. **Rule of thumb:** Always sum numerators first, sum denominators first, and divide *last*.

## 3. Formal Definitions & Mathematical Derivation
### Weighted Average
Given group means $\bar{x}_1, \dots, \bar{x}_k$ with denominators (weights) $n_1, \dots, n_k$:
$$\bar{x}_{	ext{overall}} = \frac{\sum_{i=1}^{k} n_i \bar{x}_i}{\sum_{i=1}^{k} n_i} = \frac{\sum_{i=1}^{k} 	ext{Numerator}_i}{\sum_{i=1}^{k} 	ext{Denominator}_i}$$
Notice that $\bar{x}_{	ext{overall}} = \frac{1}{k}\sum \bar{x}_i$ **only** when all $n_i$ are equal (or all $\bar{x}_i$ are equal).

### Percentage Points (pp) vs. Relative Percentage Change (%)
If conversion rises from $p_1 = 4.0\%$ to $p_2 = 5.0\%$:
- **Absolute change (percentage points):** $\Delta_{	ext{pp}} = 5.0 - 4.0 = \mathbf{+1.0	ext{ pp}}$ (or $+100	ext{ bps}$, basis points, where $1	ext{ pp} = 100	ext{ bps}$).
- **Relative change (%):** $\Delta_{\%} = \frac{5.0 - 4.0}{4.0} 	imes 100\% = \mathbf{+25.0\%}$.

### Asymmetry of Percentage Gains and Losses
A drop of $d$ followed by a rise of $d$ never returns to the original value:
$$V_0 (1 - d)(1 + d) = V_0 (1 - d^2) < V_0 \quad (	ext{for } d > 0)$$
To recover from a fractional loss $d$, you need a gain of $g = \frac{d}{1 - d}$. For example, a **20% drop** requires a $\frac{0.20}{0.80} = \mathbf{25.0\%}$ gain to break even.

## 4. Worked Examples (Verified Numerically)
1. **Mumbai + Pune On-Time Rate:**
   - Numerator: $10{,}000(0.92) + 1{,}000(0.70) = 9{,}200 + 700 = 9{,}900$ on-time orders.
   - Denominator: $10{,}000 + 1{,}000 = 11{,}000$ total orders.
   - True Overall Rate: $9{,}900 / 11{,}000 = \mathbf{90.00\%}$ (not $81.0\%$).
2. **Margin vs. Markup Trap:**
   - A SKU costs BazaarPulse `₹400` and sells for `₹500` (Gross Profit = `₹100`).
   - **Markup (cost denominator):** $100 / 400 = \mathbf{25.0\%}$.
   - **Gross Margin (revenue denominator):** $100 / 500 = \mathbf{20.0\%}$.
   - Confusing the two overstates profit margin by 5 percentage points!
3. **Harmonic Mean for Speed/Rates:**
   - A delivery rider travels 10 km outbound at `20 km/h` (0.50 h) and 10 km back at `30 km/h` (0.3333 h).
   - Total distance = `20 km`; total time = `0.8333 h`; true average speed = $20 / (5/6) = \mathbf{24.0	ext{ km/h}}$ (Harmonic mean $\frac{2}{\frac{1}{20}+\frac{1}{30}} = 24$, not arithmetic mean `25 km/h`).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use weighted averages:** Whenever aggregating rates, margins, conversion percentages, or ARPU across segments of unequal size.
- **When NOT to use weighted averages:** When intentionally computing an *equal-weight* benchmark (e.g., "average store manager score across all 50 stores regardless of store size") — in which case, state "unweighted store mean" explicitly.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Saying "churn grew 2%" when it moved from 4% to 6% (that is **+2 percentage points** or **+50% relative**!).
- **Mistake 2:** Comparing a numerator from Month $t$ (orders) against a denominator from Month $t-1$ without cohort alignment.
- **Misconception Check:** *If prices rise 10% in May and fall 10% in June, are prices back to April's level?* → **No.** $1.10 	imes 0.90 = 0.99$, which is **1% lower** than April.

## 7. Analogy & Its Limits
- **Analogy:** Mixing 10 liters of 92°C water with 1 liter of 70°C water does not produce 81°C water — volume weights the temperature (`90°C`).
- **Limit:** Physical mixing is linear; some business ratios (like viral K-factors or compounding churn) are nonlinear across time.

## 8. Visual Specification
```mermaid
flowchart TD
  M["Mumbai: 9,200 / 10,000 = 92%"] --> SUM["Sum Numerators: 9,900
Sum Denominators: 11,000"]
  P["Pune: 700 / 1,000 = 70%"] --> SUM
  SUM --> OK["Verified Weighted Rate: 90.0%"]
  M -.->|"WRONG: Unweighted avg"| BAD["81.0% (Denominator Trap)"]
  P -.->|"WRONG: Unweighted avg"| BAD
```
*Alt text:* Comparison diagram contrasting correct ratio-of-sums aggregation (90.0%) against the erroneous unweighted average of percentages (81.0%).

## 9. Practice Questions & Complete Solutions
1. **Q1:** Conversion rate drops from `2.5%` to `2.0%`. Express the change in both percentage points and relative percentage.
   - **Solution:** Absolute: `-0.5 pp` (`-50 bps`). Relative: `(2.0 - 2.5) / 2.5 = -20.0%`.
2. **Q2:** A product's revenue falls 40% during a monsoon outage. What percentage increase is needed next week to return to the pre-outage level?
   - **Solution:** $g = \frac{0.40}{1 - 0.40} = \frac{0.40}{0.60} = \mathbf{66.67\%}$.

## 10. Revision Summary & References
- Always specify the exact numerator and denominator, distinguish `%` from `pp`, and sum before dividing.
- **References:** `SRC-008` (NIST/SEMATECH e-Handbook).
