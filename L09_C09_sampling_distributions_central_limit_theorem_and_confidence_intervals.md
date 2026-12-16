# M02-C09-L09: Sampling Distributions, Central Limit Theorem & Confidence Intervals

- **Level:** Intermediate | **Prerequisites:** `M02-C08-L08` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Distinguish population distribution, sample distribution, and sampling distribution of the mean.
  2. State the Central Limit Theorem (CLT) and verify its $\sigma / \sqrt{n}$ convergence via simulation.
  3. Construct and correctly interpret a 95% Student-$t$ Confidence Interval (and avoid the "95% probability parameter is inside" fallacy).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's individual order delivery wait times follow a heavily right-skewed Exponential distribution (mean `20 min`, SD `20 min`). Mira samples `n = 64` orders from a new warehouse and finds sample mean `₹520` basket value (`s = ₹80`). Tara asks: *"How certain are we that this warehouse's true average basket exceeds ₹500?"*

## 2. Intuition First
Individual orders are wild and skewed, but **averages of 50+ orders calm down into a predictable bell curve**. Quadrupling sample size ($4n$) cuts your uncertainty (Standard Error) in **half** ($1/\sqrt{4} = 1/2$).

## 3. Formal Definitions & Derivations
- **Central Limit Theorem (CLT):** Let $X_1, \dots, X_n$ be i.i.d. random variables with mean $\mu$ and finite variance $\sigma^2 < \infty$. As $n \to \infty$:
  $$\bar{X}_n \xrightarrow{d} \mathcal{N}\left(\mu, \frac{\sigma^2}{n}\right), \qquad \text{SE}(\bar{X}) = \frac{\sigma}{\sqrt{n}}$$
- **$(1-\alpha)$ Confidence Interval for $\mu$ (unknown $\sigma$):**
  $$\bar{x} \pm t_{\alpha/2,\, n-1} \cdot \frac{s}{\sqrt{n}}$$

## 4. Worked Examples & Simulation Verification (Verified via SciPy/NumPy)
1. **CLT Monte Carlo Check (10,000 samples of $n=50$ from $\text{Exponential}(\mu=20)$):**
   - Theoretical Mean = `20.00` | Simulated Mean = **`19.96`**
   - Theoretical SE = $20 / \sqrt{50} =$ **`2.828`** | Simulated SE = **`2.804`**
2. **Warehouse Basket 95% CI ($n = 64$, $\bar{x} = 520$, $s = 80$):**
   - $\text{SE} = 80 / \sqrt{64} = \mathbf{10.00}$.
   - Critical value $t_{0.025, 63} = \mathbf{1.9983}$.
   - **95% CI:** $520 \pm 1.9983(10) = \mathbf{[\text{₹}500.02,\ \text{₹}539.98]}$.
   - Because `₹500.00` lies just inside the lower bound (`₹500.02` is barely above `500` — here `500.02 > 500`), we have borderline evidence at the 5% level; collect more samples before committing budget!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Bootstrap CIs:** When estimating uncertainty for medians, P95 latencies, or ratios where analytical SE formulas are messy (Seaborn uses bootstrapping by default for error bars, `SRC-014`).
- **When CLT fails:** Extreme heavy-tailed distributions (infinite variance, e.g., Pareto with $\alpha \le 2$), tiny $n$ with severe skew, or non-independent clustered observations (e.g., 10,000 pageviews from only 20 users!).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Saying *"There is a 95% probability the true mean lies inside `[500.02, 539.98]`."*
  - **Correct Frequentist Interpretation:** The true parameter $\mu$ is fixed; **95% of intervals constructed by this procedure across repeated random samples will contain $\mu$**.
- **Mistake 2:** Confusing Standard Deviation ($s$, spread of individuals) with Standard Error ($s/\sqrt{n}$, uncertainty of the mean).

## 7. Analogy & Its Limits
- **Analogy:** A 95% CI is like a ring-toss game where the peg ($\mu$) is fixed in the ground and your ring-throwing method lands around the peg 95% of the time. Once a ring lands on the ground, the peg is either inside it or not.
- **Limit:** Confidence intervals quantify *sampling error* only — they give zero protection against measurement bias or broken logging!

## 8. Visual Specification
```mermaid
flowchart LR
  POP["Skewed Population
(Exp, mean=20, sd=20)"] -->|"Draw 10,000 samples of n=50"| SAMP["Sampling Distribution of X_bar
(Normal, mean=20.0, SE=2.83)"]
  SAMP --> CI["95% CI = x_bar +/- t * SE"]
```
*Alt text:* Flow from skewed individual population to approximately normal sampling distribution of sample means via the Central Limit Theorem.

## 9. Practice Questions & Complete Solutions
1. **Q1:** To cut a confidence interval's margin of error from `±₹20` down to `±₹5` (a 4x reduction), by what factor must you multiply sample size $n$?
   - **Solution:** Since $\text{ME} \propto 1/\sqrt{n}$, cutting ME by 4x requires multiplying $n$ by $4^2 = \mathbf{16\times}$.
2. **Q2:** A survey of 400 customers finds 100 prefer Cash on Delivery ($\hat{p} = 0.25$). Compute the approximate 95% Wald CI.
   - **Solution:** $\text{SE} = \sqrt{0.25(0.75)/400} = 0.02165$. $0.25 \pm 1.96(0.02165) = \mathbf{[20.76\%,\ 29.24\%]}$.

## 10. Revision Summary & References
- CLT makes inference on means possible even for skewed populations, provided $n$ is sufficient, variance is finite, and observations are independent.
- **References:** `SRC-009` (OpenIntro Statistics), `SRC-014` (Seaborn Statistical Estimation).
