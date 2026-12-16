# M10-C48-L48: Customer Segmentation, Clustering (RFM/K-Means) & Anomaly Detection

- **Level:** Advanced | **Prerequisites:** `M10-C46-L46` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Build actionable **RFM (Recency, Frequency, Monetary)** customer segments and contrast rule-based RFM vs. **K-Means Clustering**.
  2. Standardize features before distance-based clustering and evaluate cluster quality using **Elbow (Inertia)**, **Silhouette Score**, and **Business Actionability**.
  3. Implement robust **Anomaly Detection** (Modified Z-Score via MAD, Rolling IQR, Isolation Forest concepts) for KPI alerting.

## 1. Motivating Problem (BazaarPulse Commerce)
Mira runs K-Means on two raw features: `orders_count` (range `1–40`) and `annual_spend_inr` (range `₹500–₹80,000`) without scaling. Because squared Euclidean distance is dominated 10,000-to-1 by rupee magnitude, K-Means completely ignores order frequency and merely slices customers into spend brackets! Standardizing (`z-score` after log-transforming skewed spend) reveals 4 distinct, actionable behavioral personas.

## 2. Intuition First
- **RFM Segmentation** is transparent, rule-based, and immediately understood by Marketing (`Champions`, `At-Risk High-Value`, `New Explorers`, `Dormant`).
- **K-Means** partitions customers into $K$ centroids minimizing within-cluster squared Euclidean distance — great when combining 5+ behavioral dimensions (category affinity, discount sensitivity, delivery slot preference).

## 3. Core Methods & Anomaly Alerting
- **Mandatory K-Means Pre-Processing:**
  1. Log-transform heavily right-skewed positive features (`log1p(spend)`).
  2. Standardize every feature to mean `0`, SD `1` (`(x - mean)/std`) so all features contribute equally to Euclidean distance.
  3. Set fixed `random_state` and inspect stability across multiple initializations (`k-means++`).
- **Choosing $K$:** Combine **Silhouette Score** ($s \in [-1, 1]$, higher = better separation) with **Actionability** — 14 mathematically optimal clusters are useless if Marketing can only execute 4 targeted campaigns!
- **KPI Anomaly Detection (Robust Against Skew & Seasonality):**
  - Classic $z$-score breaks when one spike inflates $\bar{x}$ and $s$. Prefer **Modified Z-Score using MAD** (Median Absolute Deviation):
    $$M_i = \frac{0.6745 (x_i - \text{median})}{\text{MAD}, \quad |M_i| > 3.5 \implies \text{Anomaly}$$
  - For seasonal daily KPIs, run MAD/IQR on **seasonally adjusted residuals** (e.g., compare Tuesday against the last 8 Tuesdays — never Tuesday against Sunday!).

## 4. Worked Example: RFM Action Matrix
| Segment | Profile | Concrete Business Action |
| :--- | :--- | :--- |
| **Champions** | High R, High F, High M | Early access to new launches, VIP support (do NOT waste steep discount coupons!) |
| **At-Risk Whales** | Low R (60+ days silent), High F, High M | Personalized win-back outreach + diagnostic survey |
| **Promo Hunters** | High F, Low Margin, 90% coupon usage | Cap coupon eligibility; test minimum-basket thresholds |

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use RFM over K-Means:** Whenever 3 core variables (`R, F, M`) suffice — stakeholders instantly understand exact cutoff rules and cluster boundaries never shift unpredictably on monthly refreshes.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Running K-Means on unscaled features or including raw categorical IDs (`city_id = 1, 2, 3, 4`) as numeric distances!
- **Misconception Check:** *Does K-Means work well on arbitrary non-spherical or heavily overlapping density shapes?* → **No** — K-Means assumes roughly spherical, equal-variance clusters; use **DBSCAN** or **Gaussian Mixture Models (GMM)** for irregular shapes.

## 7. Analogy & Its Limits
- **Analogy:** Unscaled K-Means is like measuring someone's height in millimeters (`1,750`) and their age in years (`28`) — height dominates the math purely because of the unit chosen!
- **Limit:** Unsupervised clusters have no ground-truth labels; validate usefulness by testing whether targeted treatments actually lift retention/margin per cluster in an A/B test.

## 8. Visual Specification
```mermaid
flowchart LR
  RAW["Customer Behavior Table"] --> PREP["Log-Transform Skew +
Z-Score Standardize"]
  PREP --> KM["K-Means (K=3..6)
Check Silhouette + Stability"]
  KM --> ACT["Label Personas +
Assign Targeted Playbooks"]
```
*Alt text:* Customer segmentation pipeline from log-transformation and standardization through K-Means evaluation to actionable marketing playbooks.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why is Modified Z-Score (using Median & MAD) superior to standard Z-Score for detecting sudden revenue outages?
   - **Solution:** A single massive outage or flash-sale spike inflates the arithmetic mean and standard deviation (masking effect), whereas Median and MAD have a 50% breakdown point and remain rock-steady.
2. **Q2:** Why shouldn't you give your `Champions` segment 30% off coupons?
   - **Solution:** Champions already buy frequently at full price — discounting them destroys gross margin on non-incremental purchases!

## 10. Revision Summary & References
- Prefer transparent RFM when 3 dimensions suffice, always log-transform and scale before K-Means, and monitor seasonal KPIs with MAD-based residual anomaly detection.
- **References:** `SRC-008` (NIST/SEMATECH Outlier & Exploratory Detection).
