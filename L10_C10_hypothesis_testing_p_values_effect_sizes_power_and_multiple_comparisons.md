# M02-C10-L10: Hypothesis Testing, p-Values, Effect Sizes, Power & Multiple Comparisons

- **Level:** Intermediate | **Prerequisites:** `M02-C09-L09` | **Estimated Study Time:** 65 minutes
- **Learning Outcomes:**
  1. Execute and interpret one- and two-sample tests (Welch's $t$-test, two-proportion $z$-test, $\chi^2$).
  2. Distinguish statistical significance ($p$-value) from practical significance (effect size / Cohen's $d$ / business ROI).
  3. Compute statistical power and required sample size per arm, and apply Bonferroni / Benjamini-Hochberg (FDR) corrections for multiple testing.

## 1. Motivating Problem (BazaarPulse Commerce)
Tara's growth team runs 20 simultaneous UI tweaks and celebrates the one tweak with $p = 0.041$. Arjun asks: *"If all 20 tweaks had zero true effect, what is the probability of getting at least one $p < 0.05$ purely by chance?"* The answer: $1 - (0.95)^{20} = \mathbf{64.15\%}$! Without multiple-testing control and pre-registered power analysis, the team is shipping noise.

## 2. Intuition First
Hypothesis testing is a **courtroom trial**: the Null Hypothesis ($H_0$: no effect) is presumed innocent. The **$p$-value** measures how surprising our observed data would be if $H_0$ were true. A tiny $p$-value does *not* prove the effect is large or profitable — with 10 million users, a meaningless ₹0.10 lift can yield $p < 0.0001$.

## 3. Formal Definitions & Error Matrix
| Reality $\backslash$ Decision | Fail to Reject $H_0$ | Reject $H_0$ |
| :--- | :--- | :--- |
| **$H_0$ True (No Effect)** | Correct ($1 - \alpha$) | **Type I Error** (False Positive, $\alpha$) |
| **$H_1$ True (Real Effect)** | **Type II Error** (False Negative, $\beta$) | **Statistical Power** ($1 - \beta$) |

- **Welch's Two-Sample $t$-Statistic** (preferred default over Student's equal-variance $t$-test):
  $$t = \frac{\bar{x}_B - \bar{x}_A}{\sqrt{s_B^2/n_B + s_A^2/n_A}}$$
- **Effect Size (Cohen's $d$):** $d = \frac{\bar{x}_B - \bar{x}_A}{s_{\text{pooled}}}$ (benchmarks: `0.2` small, `0.5` medium, `0.8` large).
- **Multiple Comparisons:**
  - **Bonferroni (FWER control):** Test each of $m$ hypotheses at $\alpha^* = \alpha / m$ (strict, conservative).
  - **Benjamini-Hochberg (FDR control):** Sort $p_{(1)} \le \dots \le p_{(m)}$; reject up to largest $k$ where $p_{(k)} \le \frac{k}{m} q$.

## 4. Worked Examples (Verified via SciPy)
1. **Welch's $t$-Test (Synthetic Checkout Redesign, $n_A = n_B = 200$):**
   - Control Mean = `₹488.83`, Treatment Mean = `₹517.21` (lift = `+₹28.37`).
   - Welch $t = 2.222$, two-sided $p = 0.0268$, Cohen's $d = 0.222$.
2. **Sample Size for Two-Proportion A/B Test:**
   - Baseline conversion $p_1 = 5.0\%$, Minimum Detectable Effect (MDE) = `+1.0 pp` ($p_2 = 6.0\%$), $\alpha = 0.05$ (two-sided), Power $= 80\%$:
   - Required sample size: **`8,158` users per arm** (`16,316` total). Running with only 1,000 users per arm is severely underpowered!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Netflix Practice (`SRC-015`):** Pair primary hypothesis tests with **guardrail metrics** (e.g., customer service contacts) so a statistically significant engagement lift doesn't silently degrade user experience.
- **When NOT to rely solely on $p < 0.05$:** Always report point estimate + 95% CI + business impact in INR/USD alongside $p$.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1 (Peeking):** Stopping an A/B test on Day 3 the moment $p$ dips below `0.05` inflates the false-positive rate from 5% to 25%+.
- **Mistake 2:** Interpreting $p = 0.18$ as "proving there is no effect" (absence of evidence is not evidence of absence — check power!).

## 7. Analogy & Its Limits
- **Analogy:** Power is the **wattage of your microscope** — trying to spot a 0.2% conversion lift with 500 users is like searching for bacteria with a magnifying glass.
- **Limit:** Even an infinitely powered microscope cannot fix a biased experiment (confounding or Sample Ratio Mismatch).

## 8. Visual Specification
```mermaid
flowchart LR
  DESIGN["1. Pre-register H0, MDE,
alpha=0.05, power=0.80"] --> SIZE["2. Compute Required n
(e.g. 8,149 / arm)"]
  SIZE --> RUN["3. Run Fixed Horizon
(No Peeking)"]
  RUN --> EVAL["4. Report Lift, 95% CI,
p-value & Guardrails"]
```
*Alt text:* Four-step disciplined hypothesis testing pipeline from pre-registration and power calculation to fixed-horizon evaluation.

## 9. Practice Questions & Complete Solutions
1. **Q1:** You run 10 independent A/B tests with $\alpha = 0.05$ and zero true effects. What is the probability of at least one false positive, and what is the Bonferroni-adjusted threshold?
   - **Solution:** $1 - 0.95^{10} = \mathbf{40.13\%}$. Bonferroni threshold: $0.05 / 10 = \mathbf{0.005}$.
2. **Q2:** Why prefer Welch's $t$-test over the pooled-variance Student's $t$-test by default?
   - **Solution:** Welch's $t$-test does not assume equal population variances and loses virtually zero power when variances actually are equal.

## 10. Revision Summary & References
- Pre-compute sample size, report effect sizes and confidence intervals alongside $p$-values, and control multiplicity whenever slicing segments or testing variants.
- **References:** `SRC-009` (OpenIntro Statistics), `SRC-015` (Netflix TechBlog A/B Testing).
