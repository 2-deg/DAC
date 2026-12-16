# M02-C06-L06: Descriptive Statistics, Shape & Probability Distributions

- **Level:** Beginner | **Prerequisites:** `M01-C03-L03` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Choose between mean/standard deviation and median/IQR based on skewness and outlier presence.
  2. Identify and parameterize five core analytical distributions: Bernoulli, Binomial, Poisson, Normal, and Exponential/Log-Normal.
  3. Interpret skewness, kurtosis, and empirical percentiles (P50, P90, P99) in SLA monitoring.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's quick-commerce SLA promises delivery in under 25 minutes. Mira pulls 10 recent rider trips (in minutes): `[14, 16, 17, 18, 18, 19, 20, 21, 22, 95]` (one rider had a flat tire). The arithmetic mean is **26.0 minutes**, suggesting the entire zone is failing SLA — even though 90% of orders arrived in 22 minutes or less!

## 2. Intuition First
Every summary statistic compresses a distribution into one or two numbers, discarding shape. The **mean** is the physical balance point (center of mass) — one extreme outlier far to the right drags the balance point heavily. The **median** is the 50th percentile rank — immune to how far away the extreme value sits.

## 3. Formal Definitions & Core Distributions
- **Sample Mean & Sample Variance (Bessel's Correction $n-1$):**
  $$\bar{x} = \frac{1}{n}\sum_{i=1}^n x_i, \quad s^2 = \frac{1}{n-1}\sum_{i=1}^n (x_i - \bar{x})^2$$
  Dividing by $n-1$ makes $s^2$ an unbiased estimator of population variance $\sigma^2$ because estimating $\bar{x}$ consumes one degree of freedom.
- **Interquartile Range (IQR):** $\text{IQR} = Q_3 - Q_1$; Tukey outlier fences sit at $Q_1 - 1.5\,\text{IQR}$ and $Q_3 + 1.5\,\text{IQR}$.

| Distribution | Support | Parameters | Business Phenomenon | Mean / Variance |
| :--- | :--- | :--- | :--- | :--- |
| **Bernoulli** | $\{0, 1\}$ | $p$ | Single checkout conversion (yes/no) | $p$ / $p(1-p)$ |
| **Binomial** | $\{0,\dots,n\}$ | $n, p$ | Conversions out of $n$ independent sessions | $np$ / $np(1-p)$ |
| **Poisson** | $\{0,1,2,\dots\}$ | $\lambda$ | Support tickets or orders arriving per minute | $\lambda$ / $\lambda$ |
| **Normal** | $(-\infty,\infty)$ | $\mu, \sigma^2$ | Measurement noise, sample means (via CLT) | $\mu$ / $\sigma^2$ |
| **Exponential / Log-Normal** | $(0,\infty)$ | $\lambda$ / $\mu,\sigma$ | Wait times between orders / Order values (right-skewed) | $1/\lambda$ / $1/\lambda^2$ |

## 4. Worked Example (Verified via NumPy/SciPy)
For delivery times `[14, 16, 17, 18, 18, 19, 20, 21, 22, 95]`:
- **Mean:** `26.00 min` | **Sample SD ($s$):** `24.36 min`
- **Median (P50):** `18.50 min` | **$Q_1$:** `17.25` | **$Q_3$:** `20.75` | **IQR:** `3.50 min`
- **Upper Tukey Fence:** $Q_3 + 1.5\,\text{IQR} = 20.75 + 1.5(3.50) = 26.00$ min → `95` min is flagged as an extreme outlier.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Mean:** Additive financial totals (total revenue = $n \times \text{mean order value}$ — you cannot multiply $n \times \text{median}$ to get total revenue!).
- **When to use Median & P90/P99:** Latency, delivery times, household income, or customer wait times where typical experience and tail risk matter more than total sum.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Assuming every bell-shaped dataset is Normal (heavy-tailed Student-$t$ or Cauchy distributions look bell-shaped but have vastly more extreme events).
- **Misconception Check:** *Can you compute total company revenue by multiplying customer count by median spend?* → **No.** For right-skewed spend, $\text{median} < \text{mean}$, so multiplying by the median systematically understates total revenue.

## 7. Analogy & Its Limits
- **Analogy:** If a billionaire walks into a neighborhood cafe of 20 people, the **mean** net worth explodes by ₹50 Cr while the **median** barely moves.
- **Limit:** Ignoring extreme values via the median is dangerous in risk/insurance/fraud analytics, where the rare extreme tail drives 80% of total financial loss.

## 8. Visual Specification
```mermaid
flowchart LR
  DATA["Inspect Histogram & Boxplot"] --> SKEW{"Symmetric & Light-Tailed?"}
  SKEW -->|Yes| MEAN["Report Mean & SD"]
  SKEW -->|No: Skewed / Outliers| MED["Report Median, IQR & P90/P99
(+ Mean if total sum matters)"]
```
*Alt text:* Flowchart guiding analysts to report Mean and SD for symmetric light-tailed distributions and Median/IQR/Percentiles for skewed distributions.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Orders arrive at a dark store as a Poisson process with $\lambda = 4$ orders/minute. What is the probability of receiving exactly 0 orders in a given minute?
   - **Solution:** $P(X=0) = e^{-4} 4^0 / 0! = e^{-4} \approx \mathbf{0.0183}$ (`1.83%`).
2. **Q2:** Why does sample variance divide by $n-1$ instead of $n$?
   - **Solution:** Sample deviations around $\bar{x}$ are smaller on average than deviations around the true $\mu$ (losing 1 degree of freedom because $\sum(x_i - \bar{x}) = 0$); dividing by $n-1$ corrects this downward bias.

## 10. Revision Summary & References
- Always pair a measure of center with a measure of spread and inspect shape before choosing parametric summaries.
- **References:** `SRC-008` (NIST/SEMATECH e-Handbook), `SRC-009` (OpenIntro Statistics).
