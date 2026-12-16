# M06-C31-L31: Structured Exploratory Data Analysis (EDA) & Decision Logs

- **Level:** Intermediate | **Prerequisites:** `M06-C30-L30` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Follow a disciplined 4-phase EDA protocol (Univariate → Bivariate/Segmented → Temporal → Anomaly & Hypothesis Generation).
  2. Maintain a transparent **Analytical Decision Log** recording every filter, exclusion, and definition choice.
  3. Translate raw EDA findings into falsifiable hypotheses rather than post-hoc storytelling.

## 1. Motivating Problem (BazaarPulse Commerce)
Tara asks: *"Why did Q3 revenue dip in Week 8?"* Instead of jumping straight into a complex regression, Mira runs a structured 20-minute EDA: univariate checks reveal zero missing days, segmented breakdown isolates the dip exclusively to **Bengaluru Android orders**, and temporal inspection pinpoints a 6-hour UPI outage on August 19!

## 2. Intuition First
EDA (pioneered by John Tukey and codified in the NIST e-Handbook, `SRC-008`) is **detective work before courtroom testimony**. You interrogate the data systematically — shape, segments, time trends, and weird corners — so your assumptions are tested by reality before you build models or executive decks.

## 3. Four-Phase Structured EDA Protocol
1. **Phase 1 — Structural & Univariate:** Row count, grain, PK uniqueness, missingness %, distributions (histograms + P10/P50/P90/P99), top categories.
2. **Phase 2 — Bivariate & Segment Decomposition:** Slice KPIs by City, Platform (iOS/Android/Web), Segment (B2C/B2B), New vs. Returning — look for mix shifts and Simpson's Paradox (`M02-C11-L11`).
3. **Phase 3 — Temporal & Cohort Checks:** Daily/weekly trends, day-of-week seasonality, sudden step-changes (pipeline breaks vs. real product launches).
4. **Phase 4 — Decision Log & Next Hypotheses:** Document every cleaning choice (`data_cleaning/cleaning_decision_log.json`), list 2–3 prioritized hypotheses, and state what additional data or experiment would confirm/refute them.

## 4. Worked Example (BazaarPulse Q3 EDA Summary)
From `datasets/bazaarpulse_orders_clean.csv` (`497` clean rows):
- **Decision Log Verified:** `512` raw → `-12` exact duplicates → `-1` impossible 2029 date → `-2` negative values → `497` clean rows (`SHA-256` checksum logged).
- **Key Discovery:** `B2B_Corporate` represents `0.4%` of orders (`2/497`) yet accounts for a massive share of gross revenue (`₹100,900`), proving why executive dashboards must always toggle B2C vs. B2B!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **EDA vs. Confirmatory Inference:** Never treat a pattern discovered *during* EDA on a dataset as confirmed by running a $p$-value on the *exact same slice* (that is HARKing — Hypothesizing After the Results are Known!). Validate EDA discoveries on fresh holdout data or a prospective A/B test.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Skipping raw data inspection and trusting summary averages (Anscombe's Quartet / Datasaurus Dozen prove wildly different shapes share identical means, SDs, and correlations!).
- **Misconception Check:** *Should an analytical Decision Log be hidden in private scratch notes?* → **No.** Include a concise "Data Scope & Exclusions" appendix in every executive memo so Finance and Engineering can reproduce your exact number to the rupee.

## 7. Analogy & Its Limits
- **Analogy:** EDA is a pilot's pre-flight walk-around inspection — checking tires, fuel gauges, and flaps *before* takeoff rather than discovering a leak at 30,000 feet.
- **Limit:** Unstructured EDA can turn into an endless rabbit hole ("analysis paralysis"); time-box EDA to answer the specific decision question first.

## 8. Visual Specification
```mermaid
flowchart LR
  P1["1. Univariate
(Grain, Nulls, Shape)"] --> P2["2. Segmented
(City, B2C/B2B, Mix)"]
  P2 --> P3["3. Temporal
(Trends, Outages)"]
  P3 --> P4["4. Decision Log &
Falsifiable Hypotheses"]
```
*Alt text:* Four-stage structured EDA workflow progressing from univariate checks to segmented decomposition, temporal trends, and documented hypotheses.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why is it essential to log exact row counts removed at every cleaning step?
   - **Solution:** Enables full auditability, reconciles dashboard totals against raw finance ledgers, and catches unexpected spikes in dropped rows (e.g., if a bug suddenly causes 25% of rows to fail date parsing).
2. **Q2:** You notice during EDA that Thursday orders in Pune have a higher return rate ($p = 0.03$) after slicing 40 city-day combinations. Should you declare a confirmed effect?
   - **Solution:** **No** — treat it as an exploratory lead (multiple comparisons across 40 slices makes $p=0.03$ likely noise) and verify on fresh next-month data or investigate operational root causes.

## 10. Revision Summary & References
- Run disciplined 4-phase EDA, keep a reproducible Decision Log with checksums, and separate exploratory leads from confirmatory proof.
- **References:** `SRC-008` (NIST/SEMATECH e-Handbook Chapter 1: Exploratory Data Analysis).
