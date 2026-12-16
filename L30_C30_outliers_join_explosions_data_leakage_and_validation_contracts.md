# M06-C30-L30: Outliers, Join Explosions, Data Leakage & Validation Contracts

- **Level:** Intermediate-Advanced | **Prerequisites:** `M06-C29-L29` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Distinguish **data-entry errors** from **legitimate extreme values** and prove when removing an outlier is analytically WRONG.
  2. Detect and prevent **join explosions** (fan-out) and **target/temporal data leakage**.
  3. Write automated **data validation contracts** (row count, key uniqueness, value bounds, referential integrity).

## 1. Motivating Problem (BazaarPulse Commerce)
In `datasets/bazaarpulse_orders_clean.csv`, two orders (`BP-10100` at `₹48,500` and `BP-10350` at `₹52,400`) sit 50x above the `~₹550` B2C median. An automated IQR script flags and **deletes** both rows as "outliers." Tara reviews the quarterly revenue report and notices `₹100,900` of real, paid B2B corporate pantry revenue just vanished!

## 2. Intuition First
An outlier is a **question mark, not a trash-can instruction**. Before deleting *any* extreme value, ask: *"Is this sensor/human corruption (`age = 999`, `order = -₹500`), or is this a real whale customer / B2B bulk order?"*

## 3. When Removing an Outlier Is WRONG vs. RIGHT
- **WRONG to Remove (Flag & Segment Instead):**
  - Legitimate B2B bulk orders in a B2C marketplace (separate into `segment = 'B2B_Corporate'` and report B2C and B2B metrics cleanly!).
  - Genuine fraud spikes, server latency P99 tail events, or high-LTV "whale" customers (the tail *is* the business phenomenon!).
- **RIGHT to Quarantine/Fix:**
  - Physically impossible measurements (`delivery_minutes = -15`, `order_date = '2029-05-01'`), duplicate webhook retries, or decimal-point shift typos verified against source receipts.
- **Robust Alternative:** Instead of deleting real heavy tails when estimating typical behavior, use **Median/IQR**, **Winsorization** (capping at P99 with explicit disclosure), or **Log-transformation**.

### Data Leakage Prevention
- **Target Leakage:** Using a feature recorded *after* the outcome (e.g., using `refund_reason` or `cancellation_fee` to predict whether an order will be cancelled at checkout!).
- **Temporal Leakage:** Scaling/imputing on the *entire* dataset before train/test splitting, or using next week's rolling average to predict today's demand.

## 4. Worked Example (Verified in `data_cleaning/cleaning_decision_log.json`)
- Retaining and flagging the 2 `B2B_Corporate` orders (`is_high_value_b2b = True`) preserves **`₹100,900.00`** of true revenue while allowing product teams to compute B2C-only AOV cleanly (`df[~df.is_high_value_b2b]["order_value_inr"].mean()`).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Validation Contract Checklist (Run After Every Join & Cleaning Step):**
  1. `assert df["order_id"].is_unique`
  2. `assert (df["order_value_inr"] >= 0).all()`
  3. `assert len(joined_df) == len(left_df)` (for `many_to_one` lookup enrichment — catches join explosions immediately!)

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Blindly applying `df = df[z_score < 3]` to log-normal revenue data — chops off your top 1–3% highest-paying customers!
- **Misconception Check:** *If your churn model achieves 99.4% accuracy on historical data, should you celebrate immediately?* → **No!** Your very first hypothesis should be **data leakage** (e.g., a column like `account_closed_date` or `last_billing_failure_post_churn` sneaked into the feature set).

## 7. Analogy & Its Limits
- **Analogy:** Deleting B2B corporate orders from a revenue report because they are statistical outliers is like a fire department deleting the biggest wildfire of the year because it skewed the average fire size.
- **Limit:** In OLS regression (which minimizes squared error), one genuine extreme leverage point can rotate the entire slope — run regression *both with and without* the high-leverage segment (or model segments separately) and disclose both!

## 8. Visual Specification
```mermaid
flowchart TD
  OUT["Extreme Value Flagged
(IQR / Z-score)"] --> CHK{"Verified Data
Corruption?"}
  CHK -->|Yes: Impossible / Typo| QUAR["Quarantine & Log
in Decision Log"]
  CHK -->|No: Real B2B / Whale / Tail| KEEP["RETAIN! Flag Segment +
Report Robust & Total Stats"]
```
*Alt text:* Decision tree separating corrupted outliers (quarantine and log) from legitimate extreme values (retain, flag segment, and report both robust and total figures).

## 9. Practice Questions & Complete Solutions
1. **Q1:** You left-join `orders` (10,000 rows) to `promotions` on `promo_code`, and the result has 11,400 rows. What happened and how do you fix it?
   - **Solution:** **Join explosion (fan-out)** — `promotions` has duplicate `promo_code` rows (e.g., multiple date versions). Deduplicate or filter `promotions` to one active row per key (or join on `(promo_code, order_date BETWEEN start AND end)`) and assert `len(merged) == 10000`.
2. **Q2:** A model predicting customer 30-day churn includes `days_since_account_deletion`. What flaw is this?
   - **Solution:** Classic **target leakage** — the feature is only known *after* churn has already occurred.

## 10. Revision Summary & References
- Never delete outliers blindly; guard joins against fan-out with row-count assertions; audit every high-performing model for temporal/target leakage.
- **References:** `SRC-008` (NIST/SEMATECH EDA), `SRC-016` (Airbnb Data Quality).
