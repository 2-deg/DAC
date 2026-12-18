# M01-C04-L04: Algebra, Functions, Growth Rates & Logarithms for Analysts

- **Level:** Beginner | **Prerequisites:** `M01-C03-L03` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Model linear vs. exponential business processes (fixed + variable costs, compounding growth, CAGR).
  2. Apply logarithms to convert multiplicative changes into additive scales and tame right-skewed revenue distributions.
  3. Interpret log-linear and log-log regression coefficients (elasticities) accurately.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse grew annual GMV from **₹100 Cr** in 2022 to **₹219.7 Cr** in 2025 (3 years). A marketing slide divides total growth `119.7% / 3 = 39.9%` per year. Arjun checks the compounding math: $100 	imes (1.399)^3 = 	ext{₹273.8 Cr}$ — off by ₹54 Cr! The true **Compound Annual Growth Rate (CAGR)** is **30.0%**.

## 2. Intuition First
Addition models **constant absolute increments** (adding ₹10 Cr every year). Multiplication models **constant proportional growth** (growing 30% every year). Logarithms are the bridge between the two worlds: taking $\ln(\cdot)$ turns multiplication into addition, powers into scaling, and exponential curves into straight lines.

## 3. Formal Definitions & Derivations
### Break-Even Linear Cost Function
$$	ext{Total Cost}(q) = F + v \cdot q, \quad 	ext{Revenue}(q) = p \cdot q$$
Break-even volume occurs where $	ext{Revenue} = 	ext{Total Cost}$:
$$q^* = \frac{F}{p - v}$$
where $(p - v)$ is the **unit contribution margin**.

### Compound Growth & CAGR
The growth model $V_t = V_0 (1 + r)^t$ implies:

$$
\text{CAGR} = \left(\frac{V_t}{V_0}\right)^{1/t} - 1
$$

### Logarithm Identities for Analysts
- $\ln(a \cdot b) = \ln(a) + \ln(b)$ (multiplicative shocks become additive)
- $\ln(a / b) = \ln(a) - \ln(b)$ (ratios become symmetric differences: $+10\%$ and $-9.09\%$ have equal magnitude $\pm 0.0953$ in log space!)
- **Small-change approximation:** For $|r| \ll 1$, $\ln(1 + r) \approx r$.
- **Rule of 72 (exact: $\ln 2 \approx 0.6931$):** Doubling time $t_{	ext{double}} = \frac{\ln 2}{\ln(1+r)} \approx \frac{69.3}{100r} \approx \frac{72}{100r}$.

## 4. Worked Examples (Verified Numerically)
1. **CAGR Check:** $V_0 = 100$, $V_3 = 219.7$, $t = 3$:
   $$	ext{CAGR} = (219.7 / 100)^{1/3} - 1 = (2.197)^{1/3} - 1 = 1.30 - 1 = \mathbf{30.0\%}$$
2. **Dark-Store Break-Even:** Fixed monthly rent/staff $F = 	ext{₹600,000}$, average order revenue $p = 	ext{₹500}$, variable fulfillment/COGS $v = 	ext{₹380}$ (contribution margin = `₹120`/order):
   $$q^* = \frac{600{,}000}{500 - 380} = \mathbf{5{,}000	ext{ orders/month}}$$
3. **Price Elasticity via Log-Log:** If $\ln(	ext{Units}) = 10.5 - 1.4 \ln(	ext{Price})$, a 1% price increase predicts a **-1.4%** drop in units sold (elastic demand).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to log-transform:** Right-skewed strictly positive ratio metrics (revenue, page traffic — as Airbnb does in its SEO Difference-in-Differences model `SRC-017` to regularize heteroscedasticity), or multi-order-of-magnitude growth charts.
- **When NOT to log-transform:** When values contain zeros or negative numbers (e.g., net profit). Avoid blindly using $\ln(x + 1)$ without checking sensitivity to units (`₹` vs `₹ Cr` changes the $+1$ shift dramatically!).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Dividing multi-year cumulative growth by $t$ instead of taking the $t$-th root.
- **Mistake 2:** Exponentiating a mean of logs and calling it the arithmetic mean (Jensen's inequality: $e^{E[\ln X]} \le E[X]$ — it gives the **geometric mean**).
- **Misconception Check:** *Does $\ln(0)$ exist?* → **No** ($\lim_{x	o 0^+} \ln x = -\infty$).

## 7. Analogy & Its Limits
- **Analogy:** A logarithmic scale is a **zoom lens for orders of magnitude** — giving the jump from ₹10 to ₹100 the exact same visual space as ₹1,000 to ₹10,000.
- **Limit:** Non-technical executives often misread linear-looking lines on log charts as linear growth; always label log axes explicitly and annotate doubling intervals.

## 8. Visual Specification
```mermaid
flowchart LR
  MUL["Multiplicative World
(Compounding, Ratios, Skew)"] -->|"Apply ln(x)"| ADD["Additive World
(Linear Models, Symmetric % Diff)"]
  ADD -->|"Apply exp(y)"| MUL
```
*Alt text:* Bidirectional mapping showing how natural logarithms transform multiplicative processes into additive ones and exponentiation maps back.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Active users grew from `50,000` to `200,000` in 4 years. Compute the exact CAGR.
   - **Solution:** $(200{,}000 / 50{,}000)^{1/4} - 1 = 4^{0.25} - 1 = \sqrt{2} - 1 \approx \mathbf{41.42\%}$.
2. **Q2:** At 12% annual growth, compute exact doubling time vs. Rule of 72.
   - **Solution:** Exact: $\ln(2)/\ln(1.12) = 0.69315 / 0.11333 = \mathbf{6.12	ext{ years}}$. Rule of 72: $72/12 = \mathbf{6.0	ext{ years}}$.

## 10. Revision Summary & References
- Use CAGR for multi-period rates, contribution margin for break-even analysis, and logs for multiplicative/skewed positive quantities.
- **References:** `SRC-017` (Airbnb Engineering SEO DiD log-outcome modeling), `SRC-008` (NIST/SEMATECH).
