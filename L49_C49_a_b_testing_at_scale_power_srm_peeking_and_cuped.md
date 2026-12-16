# M10-C49-L49: A/B Testing at Scale: Power, SRM, Peeking & CUPED

- **Level:** Advanced | **Prerequisites:** `M02-C10-L10`, `M09-C42-L42` | **Estimated Study Time:** 70 minutes
- **Learning Outcomes:**
  1. Audit every experiment for **Sample Ratio Mismatch (SRM)** using a $\chi^2$ goodness-of-fit test before looking at metric lifts.
  2. Prevent **Peeking (Optional Stopping)** inflation via fixed-horizon plans or sequential testing boundaries, and guard against **Novelty/Primacy Effects** and **Network Interference (SUTVA)**.
  3. Apply **CUPED** (pre-experiment covariate adjustment) to cut metric variance by 30–60% and detect smaller lifts faster.

## 1. Motivating Problem (BazaarPulse Commerce)
A 50/50 checkout experiment logs `51,800` Control users and `48,200` Treatment users, showing a `+2.4%` conversion lift ($p = 0.002$). Before shipping, Mira runs an **SRM check**: $\chi^2 = 129.60$ ($p < 10^{-29}$)! Engineering discovers a bug where slow Android devices crashed before logging Treatment exposure — leaving only fast, wealthier phones in Treatment! **Never trust an experiment with SRM.**

## 2. Intuition First
An A/B test is only as trustworthy as its **randomization integrity**. Even tiny logging bugs, bot traffic, or peeking every morning can turn a useless feature into a fake "statistically significant win."

## 3. Five Production Experimentation Pillars (`SRC-015`)
1. **Sample Ratio Mismatch (SRM) Gate (Run FIRST):** Test observed split $(n_A, n_B)$ against expected split via $\chi^2$ goodness-of-fit at strict $\alpha = 0.001$. If $p < 0.001$, **HALT** and debug instrumentation!
2. **Peeking & Sequential Testing:** Checking a fixed-horizon $t$-test daily for 14 days inflates false positives from `5%` to `~22%`. Either lock a fixed horizon (full 1–2 weekly cycles!) or use valid **Group Sequential / Always-Valid p-values**.
3. **Metric Hierarchy (`SRC-015`):**
   - **1 Primary OEC** (Overall Evaluation Criterion, e.g., Incremental Net Revenue per User).
   - **2–4 Guardrail Metrics** (e.g., App Crash Rate, Customer Support Contacts `SRC-015`, P95 Latency, Gross Margin %).
4. **CUPED Variance Reduction:** Define adjusted outcome $Y_{\text{cuped} = Y - \theta(X - \bar{X})$, where $X$ is the user's pre-experiment value of the same metric and $\theta = \frac{\text{Cov}(Y, X)}{\text{Var}(X)}$. This preserves the exact unbiased treatment effect while reducing variance by a factor of $(1 - \rho_{XY}^2)$!
5. **Interference / SUTVA Violations:** In two-sided marketplaces (BazaarPulse riders sharing one city pool!), giving Treatment users faster dispatch steals riders from Control users — violating independence! Use **Switchback Experiments** (randomize time blocks) or **Geo Cluster Randomization** instead.

## 4. Worked Example (Verified in `verification/v11_advanced_verification.json`)
- **SRM Audit:** `51,800` vs `48,200` on 50/50 split → $\chi^2 = \mathbf{129.60}$, $p = 5.01e-30$ → **SEVERE SRM — DO NOT SHIP!**
- **CUPED Simulation ($\rho = 0.70$, $n = 5{,}000$):** Optimal $\hat{\theta} = 0.7060$ reduced outcome variance by **`49.4%`** (theoretical $0.70^2 = 49.0\%$), cutting required experiment duration nearly in half!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Clustered Randomization:** Always randomize at the **user** (or **household/city**) level when the metric is user-level; randomizing by pageview while analyzing user retention creates cross-arm contamination!

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Running an experiment for only 3 days (Mon–Wed) and generalizing to weekend grocery shoppers. Always run full multiples of 7 days (minimum 1–2 weeks) to span weekly seasonality and let **novelty effects** decay.
- **Misconception Check:** *Does CUPED bias the average treatment effect if $X$ is measured BEFORE randomization?* → **No!** Because $X$ is strictly pre-treatment, $E[X_B - X_A] = 0$, so $E[Y_{\text{cuped},B} - Y_{\text{cuped},A}] = E[Y_B - Y_A]$ identically!

## 7. Analogy & Its Limits
- **Analogy:** CUPED is like testing a new running shoe by measuring each runner's **improvement over last month's personal time** rather than raw finish times — removing individual baseline noise makes the shoe's true effect jump out cleanly.
- **Limit:** CUPED cannot help brand-new users who have zero pre-experiment history ($X = 0$).

## 8. Visual Specification
```mermaid
flowchart LR
  SRM["1. SRM Check
(chi2 p >= 0.001?)"] -->|FAIL| HALT["HALT & Debug
Instrumentation"]
  SRM -->|PASS| CUPED["2. Compute Lift +
CUPED + 95% CI"]
  CUPED --> GRD["3. Verify Guardrails
(Support, Crashes, Margin)"]
  GRD --> SHIP["4. Ship / Iterate Decision"]
```
*Alt text:* Production A/B testing decision gate requiring SRM clearance before CUPED lift estimation, guardrail checks, and shipping decisions.

## 9. Practice Questions & Complete Solutions
1. **Q1:** If pre-experiment spend correlates with post-experiment spend at $\rho = 0.80$, by what % does CUPED reduce variance (and required sample size)?
   - **Solution:** $\rho^2 = 0.80^2 = \mathbf{64\%}$ variance reduction (requiring only `36%` of the original sample size!).
2. **Q2:** Why does user-level A/B testing fail when testing a new rider-dispatch algorithm inside a single city?
   - **Solution:** **Marketplace interference (SUTVA violation)** — Treatment and Control orders compete for the same finite pool of riders. Use **time-based Switchback** or **city-level cluster randomization**.

## 10. Revision Summary & References
- Gate every test on SRM, pair one primary metric with guardrails, run full weekly cycles without peeking, use CUPED for variance reduction, and switch to cluster/switchback designs under marketplace interference.
- **References:** `SRC-015` (Netflix TechBlog: What is an A/B Test? & Guardrail Metrics).
