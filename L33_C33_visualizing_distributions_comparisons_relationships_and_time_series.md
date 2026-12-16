# M07-C33-L33: Visualizing Distributions, Comparisons, Relationships & Time Series

- **Level:** Intermediate | **Prerequisites:** `M07-C32-L32` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Reveal hidden multimodality and skew using histograms, KDEs, ECDFs, and box+strip combinations (`SRC-014`).
  2. Replace cluttered "spaghetti" multi-line charts with **small multiples (facets)** and highlight-one-vs-rest views.
  3. Choose appropriate geographic map types (choropleth normalized by population vs. proportional symbol maps).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's B2C order values (`datasets/bazaarpulse_orders_clean.csv`) have Mean = **`₹594`** and Median = **`₹531`**. A single bar showing Mean `₹594` hides the long right tail! Plotting a histogram + KDE with annotated Mean and Median lines (`visualization/charts/fig2_b2c_order_distribution.png`) immediately shows Tara why typical orders sit below the mean.

## 2. Intuition First
Never summarize a rich distribution with a single bar ("dynamite plot" / bar of means). Showing the actual distribution prevents two wildly different customer behaviors from looking identical.

## 3. Core Visual Patterns
- **Distributions (`SRC-014`):**
  - *Histogram:* Always test 2–3 bin widths (too few hides bimodal peaks; too many looks like static noise).
  - *ECDF (Empirical Cumulative Distribution Function):* Zero binning parameters — reads exact percentiles (e.g., *"90% of orders arrive under 31 min"*) right off the Y-axis!
- **Relationships:** Scatter plots with transparency (`alpha=0.4`) or 2D hexbin/density contours when $n > 5{,}000$ to avoid overplotting.
- **Time Series:** Plot consistent time intervals; annotate major events (outages, Diwali launches) directly on the line; use **small multiples (facets)** when comparing >4 lines.
- **Maps:** **Never** plot raw counts (total orders) on a geographic choropleth map — it just becomes a population map! Normalize to rates (e.g., orders per 1,000 households) or use proportional circles.

## 4. Worked Example (Verified Artifact: `visualization/charts/fig2_b2c_order_distribution.png`)
- Generated directly from `datasets/bazaarpulse_orders_clean.csv` excluding the 2 flagged B2B orders (`> ₹48,000`), clearly annotating Median (`₹531`) vs Mean (`₹594`) with clean despined axes.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Small Multiples Rule:** Always lock **shared Y-axis scales** across faceted subplots when comparing magnitudes across cities (unless explicitly labeled "independent scales to compare shapes").

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using dual Y-axes with independently tweaked scales to make two unrelated metrics appear correlated. Prefer two stacked synchronized panels sharing one X-axis!
- **Misconception Check:** *Can a boxplot show that a distribution is bimodal (two separate peaks)?* → **No!** A boxplot only shows $Q_1$, median, $Q_3$, and whiskers; pair it with a violin plot, swarm/strip plot, or histogram (`SRC-014`).

## 7. Analogy & Its Limits
- **Analogy:** Small multiples are like a filmstrip — holding the frame constant lets your eyes instantly spot which city deviates from the pattern.
- **Limit:** Beyond ~12–16 small multiples on one slide, individual panels shrink too small to read; group into top-5 + "Other" or use interactive drill-down.

## 8. Visual Specification
```mermaid
flowchart LR
  D["bazaarpulse_orders_clean.csv"] --> SEP["Separate B2C vs 2 B2B Outliers"]
  SEP --> HIST["Histogram + KDE
+ Median & Mean Vlines"]
  HIST --> FIG["fig2_b2c_order_distribution.png"]
```
*Alt text:* Workflow producing the B2C order value histogram and KDE chart with annotated median and mean vertical lines.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why is an ECDF plot often superior to a histogram when checking SLA compliance ("what % of orders took <= 25 min")?
   - **Solution:** An ECDF has no arbitrary bin-width sensitivity and lets you read the exact cumulative fraction at `x = 25` directly off the Y-axis (`SRC-014`).
2. **Q2:** Why shouldn't you map raw total COVID cases or total retail orders on a state-level choropleth?
   - **Solution:** Large-population states (e.g., Uttar Pradesh, Maharashtra) always appear darkest purely due to population size; map **per-capita rates** instead.

## 10. Revision Summary & References
- Show full distributions (histogram/ECDF), replace spaghetti lines with small multiples, and normalize choropleth maps per capita.
- **References:** `SRC-014` (Seaborn User Guide: Distributions & Categorical Plots), `SRC-013` (Matplotlib Documentation).
