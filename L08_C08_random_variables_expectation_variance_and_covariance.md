# M02-C08-L08: Random Variables, Expectation, Variance & Covariance

- **Level:** Intermediate | **Prerequisites:** `M02-C06-L06`, `M02-C07-L07` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Compute expected value $E[X]$ and variance $\text{Var}(X)$ for discrete business payoffs.
  2. Apply linearity of expectation ($E[aX + bY] = aE[X] + bE[Y]$) and variance combination rules including covariance.
  3. Explain why portfolio/metric diversification reduces total variance when covariance is negative or zero.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse offers a `₹49` "On-Time Guarantee" coupon: if an order is late (probability `10%`), BazaarPulse pays a `₹150` refund; if on time (`90%`), payout is `₹0`. Tara asks whether the guarantee is profitable per order and how much financial volatility it introduces across 1,000 daily orders.

## 2. Intuition First
- **Expectation ($E[X]$)** is the long-run average payoff per trial.
- **Variance ($\text{Var}(X)$)** measures squared spread around that expectation.
- **Covariance ($\text{Cov}(X, Y)$)** measures whether two random quantities move together (positive: rain spikes both umbrella demand and delivery delays) or opposite (negative: hedging).

## 3. Formal Definitions & Identities
- **Discrete Expectation & Variance:**
  $$E[X] = \sum_x x\,P(X=x), \qquad \text{Var}(X) = E[(X - \mu)^2] = E[X^2] - (E[X])^2$$
- **Linearity of Expectation (holds EVEN when $X$ and $Y$ are dependent!):**
  $$E[aX + bY + c] = aE[X] + bE[Y] + c$$
- **Variance of a Linear Combination:**
  $$\text{Var}(aX + bY) = a^2\text{Var}(X) + b^2\text{Var}(Y) + 2ab\,\text{Cov}(X, Y)$$
  where $\text{Cov}(X, Y) = E[(X - \mu_X)(Y - \mu_Y)] = E[XY] - E[X]E[Y]$ and Pearson correlation $\rho_{XY} = \frac{\text{Cov}(X,Y)}{\sigma_X \sigma_Y}$.

## 4. Worked Example (Verified Numerically)
Net profit $X$ from one On-Time Guarantee:
- On-time ($0.90$): $X = +49$ | Late ($0.10$): $X = 49 - 150 = -101$.
- **Expected profit per order:** $E[X] = 0.90(49) + 0.10(-101) = 44.1 - 10.1 = \mathbf{+\text{₹}34.00}$.
- **Variance per order:** $E[X^2] = 0.90(49^2) + 0.10((-101)^2) = 2160.9 + 1020.1 = 3181.0$; $\text{Var}(X) = 3181.0 - 34^2 = 3181 - 1156 = \mathbf{2{,}025}$ ($\sigma = \mathbf{\text{₹}45.00}$).
- **1,000 Independent Orders:** Expected daily profit = `₹34,000`; SD of daily profit = $\sqrt{1000} \times 45 = \mathbf{\text{₹}1{,}423.02}$.
- **Monsoon Caveat:** During a city-wide storm, late orders are *positively correlated* ($\text{Cov}(X_i, X_j) > 0$), so actual daily variance explodes far above the independent estimate!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use:** Expected-value pricing, A/B metric variance decomposition, inventory safety stock, and financial risk modeling.
- **When NOT to assume independence:** Clustered events (weather, server outages, multiple orders from the same customer) have positive covariance — ignoring it massively understates risk and produces fake narrow confidence intervals.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Adding standard deviations directly ($\sigma_{X+Y} \neq \sigma_X + \sigma_Y$ unless $\rho = +1$; variances add, not SDs).
- **Misconception Check:** *Does $\text{Cov}(X,Y) = 0$ guarantee that $X$ and $Y$ are independent?* → **No.** If $X \sim \text{Uniform}(-1, 1)$ and $Y = X^2$, $\text{Cov}(X,Y) = 0$ even though $Y$ is a deterministic function of $X$.

## 7. Analogy & Its Limits
- **Analogy:** Variance is like financial shock energy; independent risks cancel somewhat ($\sqrt{n}$ growth), whereas correlated risks march in lockstep ($n$ growth, like soldiers breaking a bridge).
- **Limit:** Variance treats upside volatility and downside loss symmetrically; risk analysts often supplement it with Value-at-Risk (VaR) or Expected Shortfall.

## 8. Visual Specification
```mermaid
flowchart LR
  IND["Independent Orders
Cov = 0"] --> SD1["Total SD grows as sqrt(n)"]
  COR["Monsoon Correlated Orders
Cov > 0"] --> SD2["Total SD grows up to n
(Tail Risk Explosion)"]
```
*Alt text:* Diagram contrasting square-root-n volatility scaling for independent orders against linear-n risk explosion under positive covariance.

## 9. Practice Questions & Complete Solutions
1. **Q1:** If $\text{Var}(X) = 16$, $\text{Var}(Y) = 9$, and $\text{Cov}(X, Y) = 6$, compute $\text{Var}(X + Y)$ and $\text{Var}(X - Y)$.
   - **Solution:** $\text{Var}(X+Y) = 16 + 9 + 2(6) = \mathbf{37}$. $\text{Var}(X-Y) = 16 + 9 - 2(6) = \mathbf{13}$.
2. **Q2:** A promo gives 20% of users ₹100 cashback and 80% ₹0. Compute $E[X]$ and $\sigma_X$.
   - **Solution:** $E[X] = 20$. $\text{Var}(X) = 100^2 (0.2)(0.8) = 1600 \implies \sigma_X = \mathbf{40}$.

## 10. Revision Summary & References
- Expectation is always linear; variance requires adding the covariance term $2ab\,\text{Cov}(X,Y)$ whenever variables are not independent.
- **References:** `SRC-009` (OpenIntro Statistics), `SRC-008` (NIST/SEMATECH).
