# M10-C50-L50: Causal Inference Foundations (DiD, Matching, IV) & Model Evaluation

- **Level:** Advanced | **Prerequisites:** `M10-C49-L49`, `M10-C46-L46` | **Estimated Study Time:** 70 minutes
- **Learning Outcomes:**
  1. Estimate causal effects when A/B testing is impossible using **Difference-in-Differences (DiD)** (`SRC-017`), **Propensity Score Matching (PSM)**, and **Instrumental Variables (IV)** intuition.
  2. Validate the **Parallel Trends** assumption in DiD using pre-period event-study checks.
  3. Evaluate predictive classification models honestly using **Precision-Recall (PR-AUC)**, **ROC-AUC**, **Calibration (Brier Score)**, and leakage-free Cross-Validation.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse launches a city-wide billboard & TV campaign exclusively in **Pune** (impossible to randomize individual viewers!). Pune daily orders jump from `100 → 128` (`+28`). Tara wants to credit the billboards for `+28` orders/day. Mira checks matched control city **Hyderabad** (no billboards): Hyderabad also rose from `110 → 122` (`+12`) due to a national festive week! Using **Difference-in-Differences**, the true causal lift is `28 - 12 = +16 orders/day` (not `+28`!).

## 2. Intuition First
When you can't flip a coin (A/B test), you must construct the most credible **counterfactual** — *"What would have happened to Pune if the billboards had never gone up?"* DiD uses a parallel-moving control group's time shift to subtract out macro seasonality and nationwide trends (`SRC-017`).

## 3. Quasi-Experimental Causal Toolkit
| Method | Core Identifying Assumption | BazaarPulse / Industry Example |
| :--- | :--- | :--- |
| **Difference-in-Differences (DiD)** | **Parallel Trends:** Absent treatment, Treated and Control would have evolved along parallel paths | Geo billboard lift; Airbnb SEO page-level DiD (`SRC-017`) |
| **Propensity Score Matching / IPW** | **Unconfoundedness (Selection on Observables):** No unmeasured confounders remain after matching on $P(T=1\mid X)$ | Evaluating loyalty pass ROI among existing buyers |
| **Regression Discontinuity (RDD)** | Smoothness across an arbitrary cutoff threshold | Free-delivery threshold at `₹499` (`₹498` vs `₹500` baskets!) |
| **Instrumental Variables (IV)** | Relevance + Exclusion Restriction (instrument affects $Y$ *only* through $X$) | Randomized push-notification encouragement to adopt an app feature |

### Formal 2×2 DiD Estimator
$$\hat{\tau}_{\text{DiD} = (\bar{Y}_{\text{Treat, Post} - \bar{Y}_{\text{Treat, Pre}) - (\bar{Y}_{\text{Ctrl, Post} - \bar{Y}_{\text{Ctrl, Pre})$$
*(Verified example: $(128 - 100) - (122 - 110) = 28 - 12 = \mathbf{16}$).*

### Model Evaluation & Calibration for Analysts
- **Imbalanced Classes (1% Fraud):** Never judge by **Accuracy** (predicting "Not Fraud" always gives 99% accuracy!). Use **Precision-Recall AUC (PR-AUC)** and **business-cost-weighted threshold selection**.
- **Probability Calibration:** A churn model outputting `0.30` is **calibrated** only if ~30% of users scored around `0.30` actually churn (check via Reliability Diagram & Brier Score). Uncalibrated probabilities ruin Expected-Value ROI calculations!

## 4. Worked Example: Airbnb SEO DiD Architecture (`SRC-017`)
As documented by Airbnb Engineering (`SRC-017`), when testing SEO landing-page changes where user randomization isn't feasible, they model `log(traffic_it)` with treatment indicator, post indicator, `treatment × post` interaction (the causal estimator!), page fixed effects $\alpha_i$, time trend $t$, and weekday indicators $\text{dow}_j$.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Mandatory Pre-Trend Check for DiD:** Always plot Treated vs. Control for 4–8 periods *before* launch! If Pune was already accelerating faster than Hyderabad before the billboards went up, Parallel Trends fails and DiD overstates the lift.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Claiming Propensity Score Matching removes *unobserved* confounding — **FALSE!** Matching balances only *observed* covariates; unobserved motivation/intent can still bias estimates!
- **Misconception Check:** *Can a classifier have a high ROC-AUC (`0.92`) and still have poor calibration?* → **Yes!** ROC-AUC evaluates *ranking order* only — multiplying all probabilities by `0.5` leaves ROC-AUC unchanged while destroying calibration!

## 7. Analogy & Its Limits
- **Analogy:** DiD is comparing the height growth of a fertilized plant against an unfertilized twin plant sitting on the exact same sunny windowsill — subtracting shared sunlight leaves only the fertilizer's effect.
- **Limit:** If a local monsoon hits only the treated city in the post period (a time-varying shock), even perfect pre-period parallel trends cannot save a single-city DiD — use multiple cities or **Synthetic Control**.

## 8. Visual Specification
```mermaid
flowchart TD
  Q{"Can you randomize
(A/B Test)?"} -->|Yes| AB["Randomized Experiment
(Gold Standard)"]
  Q -->|No| Q2{"Sharp eligibility
cutoff?"}
  Q2 -->|Yes| RDD["Regression Discontinuity"]
  Q2 -->|No| Q3{"Pre/Post data +
Parallel Control?"}
  Q3 -->|Yes| DID["Difference-in-Differences
(Verify Pre-Trends!)"]
  Q3 -->|No| PSM["Propensity Matching
+ Sensitivity Bounds"]
```
*Alt text:* Causal inference decision tree routing between A/B tests, Regression Discontinuity, Difference-in-Differences, and Propensity Matching.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Treated store sales rose from `₹200k` to `₹250k`; parallel control store rose from `₹180k` to `₹205k`. Compute the DiD estimate.
   - **Solution:** $(250 - 200) - (205 - 180) = 50 - 25 = \mathbf{+\text{₹}25\text{k}$.
2. **Q2:** Why is **Precision-Recall AUC** preferred over **Accuracy** on a 0.5% fraud dataset?
   - **Solution:** Accuracy is dominated by the 99.5% True Negatives; PR-AUC focuses directly on trade-offs between catching rare frauds (Recall) and avoiding false customer blocks (Precision).

## 10. Revision Summary & References
- Use DiD (with verified pre-trends), RDD, or Matching when randomization isn't possible; evaluate imbalanced classifiers with PR-AUC, calibration, and leakage-free validation.
- **References:** `SRC-017` (Airbnb Engineering: Experimentation & Measurement for SEO via DiD), `SRC-015` (Netflix TechBlog).
