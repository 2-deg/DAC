#!/usr/bin/env python3
"""Author V7 (M06: L28-L31) Data Cleaning & EDA lessons, generate messy/clean datasets + decision log."""
import hashlib
import json
from pathlib import Path
import numpy as np
import pandas as pd

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
MANIFEST = json.loads((ROOT / "curriculum/curriculum_manifest.json").read_text(encoding="utf-8"))
LESSON_PATHS = {l["lesson_id"]: ROOT / l["file_path"] for l in MANIFEST["lessons"]}

# --- 1. Generate Deterministic Messy BazaarPulse Dataset (520 raw rows -> ~500 clean rows) ---
rng = np.random.default_rng(2026)
n_base = 500
cities_clean = ["Mumbai", "Bengaluru", "Delhi-NCR", "Hyderabad", "Pune"]
base_dates = pd.date_range("2026-07-01", "2026-09-30", freq="D")

rows = []
for i in range(1, n_base + 1):
    oid = f"BP-{10000 + i}"
    cid = f"CUST-{rng.integers(1001, 1250)}"
    city = str(rng.choice(cities_clean, p=[0.30, 0.25, 0.20, 0.15, 0.10]))
    dt = pd.Timestamp(rng.choice(base_dates))
    val = round(float(rng.lognormal(mean=6.3, sigma=0.45)), 2)
    deliv_min = round(float(rng.normal(24, 6)), 1)
    deliv_min = max(8.0, deliv_min)
    # MNAR missingness: customers with slow deliveries (>32 min) are far less likely to leave ratings or leave low ratings
    if deliv_min > 32:
        rating = np.nan if rng.random() < 0.65 else int(rng.choice([1, 2, 3], p=[0.5, 0.3, 0.2]))
    else:
        rating = np.nan if rng.random() < 0.15 else int(rng.choice([4, 5], p=[0.35, 0.65]))
    segment = "B2C"
    # Inject 2 genuine B2B corporate pantry bulk orders (legitimate high-value outliers — DO NOT DROP!)
    if i in (100, 350):
        val = 48500.00 if i == 100 else 52400.00
        segment = "B2B_Corporate"
        rating = 5

    # Deliberately inject documented defects into raw export
    raw_city = city
    if i % 25 == 0:
        raw_city = " " + city.lower() + " "
    elif i % 40 == 0 and city == "Mumbai":
        raw_city = "Bombay"
    raw_date = dt.strftime("%d/%m/%Y") if i % 15 == 0 else dt.strftime("%Y-%m-%d")
    raw_val = f"INR {val:.2f}" if i % 20 == 0 else (f"-{val:.2f}" if i in (77, 212) else f"{val:.2f}")
    rows.append({
        "order_id": oid, "customer_id": cid, "city": raw_city, "order_date": raw_date,
        "order_value": raw_val, "delivery_minutes": deliv_min, "rating": rating, "segment": segment
    })

# Inject 12 exact duplicate rows (webhook retry bug) and 3 impossible future dates
df_raw = pd.DataFrame(rows)
dupes = df_raw.iloc[:12].copy()
df_raw = pd.concat([df_raw, dupes], ignore_index=True)
df_raw.loc[5, "order_date"] = "2029-05-01"  # impossible future date defect

raw_path = ROOT / "datasets/bazaarpulse_orders_raw.csv"
raw_path.parent.mkdir(parents=True, exist_ok=True)
df_raw.to_csv(raw_path, index=False)

# --- 2. Author & Run Reproducible Cleaning Pipeline ---
CLEAN_SCRIPT = """#!/usr/bin/env python3
\"\"\"Reproducible BazaarPulse Data Cleaning Pipeline with Decision Log (V7).\"\"\"
import hashlib
import json
from pathlib import Path
import pandas as pd

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
raw_path = ROOT / "datasets/bazaarpulse_orders_raw.csv"
clean_path = ROOT / "datasets/bazaarpulse_orders_clean.csv"
log_path = ROOT / "data_cleaning/cleaning_decision_log.json"

df = pd.read_csv(raw_path, dtype={"order_id": str, "customer_id": str})
raw_rows = len(df)

# Step 1: Exact deduplication on order_id (webhook retry defect)
dup_count = int(df.duplicated(subset=["order_id"]).sum())
df = df.drop_duplicates(subset=["order_id"], keep="first").copy()

# Step 2: City canonicalization (strip whitespace, title-case, alias map)
city_alias = {"bombay": "Mumbai", "mumbai": "Mumbai", "bengaluru": "Bengaluru", "delhi-ncr": "Delhi-NCR", "hyderabad": "Hyderabad", "pune": "Pune"}
df["city"] = df["city"].str.strip().str.lower().map(city_alias)
assert df["city"].isna().sum() == 0, "Unmapped city found!"

# Step 3: Mixed date parsing & impossible future-date quarantine
parsed_iso = pd.to_datetime(df["order_date"], format="%Y-%m-%d", errors="coerce")
parsed_dmy = pd.to_datetime(df["order_date"], format="%d/%m/%Y", errors="coerce")
df["order_date"] = parsed_iso.fillna(parsed_dmy)
future_mask = df["order_date"] > pd.Timestamp("2026-10-01")
future_dropped = int(future_mask.sum())
df = df[~future_mask].copy()

# Step 4: Currency string stripping & negative-sign error quarantine
df["order_value_inr"] = df["order_value"].astype(str).str.replace("INR", "", regex=False).str.strip().astype(float)
neg_mask = df["order_value_inr"] < 0
neg_dropped = int(neg_mask.sum())
df = df[~neg_mask].copy()

# Step 5: Preserve legitimate B2B corporate outliers (flag, DO NOT DROP!)
df["is_high_value_b2b"] = df["segment"] == "B2B_Corporate"
b2b_count = int(df["is_high_value_b2b"].sum())

# Step 6: Preserve MNAR missing ratings as NaN + explicit indicator (DO NOT mean-impute!)
df["rating_missing_flag"] = df["rating"].isna().astype(int)
missing_ratings = int(df["rating_missing_flag"].sum())

df_clean = df[["order_id", "customer_id", "city", "order_date", "order_value_inr", "delivery_minutes", "rating", "rating_missing_flag", "segment", "is_high_value_b2b"]]
df_clean.to_csv(clean_path, index=False)

def sha256(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

decision_log = {
    "raw_rows": raw_rows,
    "clean_rows": len(df_clean),
    "decisions": [
        {"step": 1, "defect": "Webhook retry duplicates", "action": "drop_duplicates(order_id)", "rows_affected": dup_count},
        {"step": 2, "defect": "City casing & 'Bombay' alias", "action": "canonical_alias_map", "rows_affected": "all standardized"},
        {"step": 3, "defect": "Mixed YYYY-MM-DD / DD/MM/YYYY + 1 future 2029 date", "action": "dual_format_parse + quarantine future date", "rows_affected": future_dropped},
        {"step": 4, "defect": "Mixed 'INR ' prefix + 2 negative order values", "action": "strip currency + quarantine negative values", "rows_affected": neg_dropped},
        {"step": 5, "defect": "2 B2B_Corporate orders > INR 48,000", "action": "RETAINED & flagged (legitimate bulk orders; dropping would understate revenue by ~INR 100.9k)", "rows_affected": b2b_count},
        {"step": 6, "defect": "MNAR missing ratings correlated with slow delivery", "action": "RETAINED as NaN + missingness flag (mean imputation would mask dissatisfaction)", "rows_affected": missing_ratings}
    ],
    "raw_sha256": sha256(raw_path),
    "clean_sha256": sha256(clean_path),
    "clean_total_revenue_inr": round(float(df_clean["order_value_inr"].sum()), 2)
}
log_path.write_text(json.dumps(decision_log, indent=2), encoding="utf-8")
print(json.dumps(decision_log, indent=2))
"""

clean_script_path = ROOT / "data_cleaning/clean_bazaarpulse.py"
clean_script_path.parent.mkdir(parents=True, exist_ok=True)
clean_script_path.write_text(CLEAN_SCRIPT.strip() + "\n", encoding="utf-8")

import subprocess
res = subprocess.run(["python3", str(clean_script_path)], capture_output=True, text=True, check=True)
dlog = json.loads(res.stdout)
assert dlog["raw_rows"] == 512 and dlog["clean_rows"] == 497

# --- 3. Author V7 Lessons (L28-L31) ---
LESSONS_V7 = {
"M06-C28-L28": """# M06-C28-L28: Systematic Data Profiling & Missingness Mechanisms (MCAR/MAR/MNAR)

- **Level:** Intermediate | **Prerequisites:** `M05-C25-L25`, `M02-C06-L06` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Execute a 6-point rapid data profile (grain, row count, null rates, cardinality, min/max/quantiles, invalid values) before any analysis.
  2. Diagnose **MCAR**, **MAR**, and **MNAR** missingness mechanisms and choose defensible handling strategies.
  3. Prove why naive mean imputation biases variance downward and hides MNAR signal.

## 1. Motivating Problem (BazaarPulse Commerce)
In `datasets/bazaarpulse_orders_raw.csv`, `__MISSING_RATINGS__` orders have missing `rating` values. A junior intern fills all missing ratings with the column mean (`4.4`). Mira checks delivery times for missing vs. non-missing ratings and discovers that slow deliveries (`> 32 min`) are **4x more likely** to have missing ratings — classic **MNAR/MAR**! Imputing `4.4` erased the exact operational problem Tara needed to fix.

## 2. Intuition First
Missingness is often **information**, not empty air. Ask *"Why is this cell blank?"* before deciding whether to drop, impute, or keep a missingness indicator flag.

## 3. Formal Taxonomy (Rubin's Missingness Framework)
| Mechanism | Formal Meaning | BazaarPulse Example | Valid Handling |
| :--- | :--- | :--- | :--- |
| **MCAR** (Missing Completely At Random) | Missingness independent of observed & unobserved values | Random 1% network packet drop across all devices | Complete-case analysis is unbiased (slight power loss) |
| **MAR** (Missing At Random) | Missingness depends *only* on **observed** variables | Android v4.1 app fails to log `referral_code`, iOS logs 100% | Model/stratify on `device_os`, or multiple imputation |
| **MNAR** (Missing Not At Random) | Missingness depends on the **unobserved value itself** | Angry customers skip the rating prompt; high earners skip income field | **Never mean-impute!** Retain `NaN`, add `is_missing` flag, run sensitivity bounds |

## 4. Worked Example (Verified in `data_cleaning/clean_bazaarpulse.py`)
- Profiling `bazaarpulse_orders_raw.csv` (`512` raw rows) immediately caught: `12` exact duplicates, `1` future date (`2029-05-01`), `2` negative revenue entries, `"Bombay"`/`" mumbai "` aliases, `"INR "` text prefixes, `2` legitimate B2B bulk orders, and `__MISSING_RATINGS__` missing ratings.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to drop rows:** Verified corrupted records (exact duplicates, impossible negative quantities) when <1–2% of rows and documented in a **Decision Log**.
- **When NOT to mean-impute:** Almost never in inferential statistics! Mean imputation artificially spikes the distribution at $\\bar{x}$, shrinks standard errors, and produces false-positive $p$-values.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Treating sentinel values (`-999`, `"N/A"`, `1900-01-01`, `0`) as real numbers instead of converting them to `NaN`/`NULL` during ingestion.
- **Misconception Check:** *Can a statistical test on the observed data alone prove data is MNAR rather than MAR?* → **No** — by definition, MNAR depends on the *unobserved* values; diagnosing MNAR requires domain knowledge or follow-up sampling.

## 7. Analogy & Its Limits
- **Analogy:** Replacing missing restaurant reviews from angry walk-outs with the average rating of happy regulars is like grading an exam by giving every absent student the class average.
- **Limit:** In predictive ML pipelines, tree models (LightGBM/XGBoost) can natively split on missingness (`NaN` branch), whereas OLS regression requires explicit encoding.

## 8. Visual Specification
```mermaid
flowchart TD
  M["Missing Values Detected"] --> Q1{"Depends on observed\ncolumns only?"}
  Q1 -->|No, pure noise| MCAR["MCAR: Safe to drop\nif small %"]
  Q1 -->|Yes| MAR["MAR: Stratify or\nMultiple Imputation"]
  Q1 -->|Depends on missing\nvalue itself| MNAR["MNAR: Keep NaN +\nMissingness Flag + Bounds"]
```
*Alt text:* Diagnostic flowchart distinguishing MCAR, MAR, and MNAR missingness and selecting appropriate analytical responses.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why does replacing 30% missing salaries with the column mean distort a hypothesis test?
   - **Solution:** It artificially shrinks sample variance $s^2$ and standard error while keeping $n$ inflated, causing over-narrow confidence intervals and inflated Type I error (false positives).
2. **Q2:** A survey shows 40% missing responses for `monthly_debt_inr` concentrated among users who just defaulted. Which mechanism?
   - **Solution:** **MNAR** (or MAR conditional on observed default status — keep missingness explicit and never mean-impute).

## 10. Revision Summary & References
- Profile every table before modeling, diagnose MCAR/MAR/MNAR using domain context, and preserve missingness flags rather than blindly imputing means.
- **References:** `SRC-008` (NIST/SEMATECH EDA), `SRC-016` (Airbnb Data Quality Framework).
""",

"M06-C29-L29": """# M06-C29-L29: Deduplication, Unit Harmonization, Dates & Schema Drift

- **Level:** Intermediate | **Prerequisites:** `M06-C28-L28` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Distinguish exact duplicates (webhook retries) from fuzzy/entity duplicates (same customer, two spellings) and deduplicate safely.
  2. Standardize mixed units, currencies, timezones (UTC storage → local display), and mixed date formats (`DD/MM/YYYY` vs `MM/DD/YYYY`).
  3. Detect and defend against upstream **Schema Drift** using automated schema assertions.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's payment webhook retried 12 times during a network blip, inserting 12 duplicate `order_id` rows into `bazaarpulse_orders_raw.csv`, while a regional franchise uploaded `"Bombay"` alongside `" mumbai "` and `"15/08/2026"` alongside `"2026-08-15"`. Without systematic standardization, Mumbai's revenue was split across three rows and overstated by 12 duplicate orders!

## 2. Intuition First
Computers are hyper-literal: `"Mumbai"`, `" mumbai "`, and `"Bombay"` are three completely unrelated universes to `GROUP BY`. Canonicalization maps messy surface strings onto one authoritative lookup dictionary.

## 3. Core Cleaning Rules
- **Deduplication Rule:** Always specify the **business primary key** (`subset=["order_id"]`) and tie-breaker ordering (e.g., keep latest `updated_at` via `ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1`) rather than arbitrary row order.
- **Date & Timezone Rule:** Parse mixed formats with explicit format masks (`%Y-%m-%d`, `%d/%m/%Y`) — **never** rely on ambiguous locale auto-guessing (`04/05/2026` could be April 5 or May 4!). Store timestamps in **UTC** (ISO-8601) and convert to `Asia/Kolkata` (IST) only at presentation/business-day boundaries.
- **Schema Drift Defense:** Validate expected columns, dtypes, and nullability at pipeline entry (e.g., `assert set(expected_cols).issubset(df.columns)` or Pydantic/Pandera/dbt tests) so silent upstream renames fail loudly instead of silently outputting zeros!

## 4. Worked Example (Verified in `data_cleaning/clean_bazaarpulse.py`)
- Exact deduplication removed `12` webhook retry rows (`512 → 500`).
- Canonical city mapping collapsed `" mumbai "`, `"Bombay"`, and `"Mumbai"` cleanly into `5` validated cities with `0` unmapped values.
- Dual-format explicit date parsing + future-date quarantine caught the `2029-05-01` defect (`500 → 499`).
- Currency prefix stripping + negative-value quarantine removed `2` corrupted negative rows (`499 → 497`), yielding verified clean revenue **`₹__CLEAN_REV__`**.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Airbnb Wall Framework (`SRC-016`):** Decouples YAML-configured schema, non-empty partition, and freshness checks from ETL DAGs so bad data is quarantined *before* executives see broken dashboards.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Comparing daily order volumes across India (IST, UTC+5:30) and Singapore (SGT, UTC+8:00) using raw UTC dates — splits India's peak evening dinner orders across two UTC calendar days!
- **Misconception Check:** *Is `df.drop_duplicates()` (with no arguments) enough to deduplicate orders?* → **No!** If a retry updated `ingested_at` by 2 seconds, full-row `drop_duplicates()` misses it completely; always deduplicate on the business key `order_id`!

## 7. Analogy & Its Limits
- **Analogy:** Schema validation is airport customs — every incoming suitcase (table) is checked against a manifest before entering the domestic terminal (analytics warehouse).
- **Limit:** Strict schema checks can halt a morning report if an upstream team adds a harmless new column; distinguish **breaking drift** (removed/renamed/retyped columns) from **additive drift** (new optional columns).

## 8. Visual Specification
```mermaid
flowchart LR
  RAW["Raw CSV (512 rows)"] --> DEDUP["Dedupe on order_id (-12)"]
  DEDUP --> NORM["Canonicalize Cities & Dates"]
  NORM --> QUAR["Quarantine Future/Neg (-3)"]
  QUAR --> CLN["Clean Table (497 rows)\n+ SHA-256 + Decision Log"]
```
*Alt text:* Step-by-step data cleaning pipeline reducing 512 raw rows to 497 verified rows with explicit quarantine counts.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why is `pd.to_datetime(col)` without `format=` risky for international CSV exports?
   - **Solution:** Ambiguous dates like `03/04/2026` can be parsed inconsistently as March 4 (US) vs April 3 (India/UK), silently shifting orders into the wrong month.
2. **Q2:** A merchant table mixes weights in `g` and `kg`. What must happen before computing average shipping weight?
   - **Solution:** Extract numeric value and unit into separate columns, convert all rows to one canonical unit (`grams`), and document the conversion factor.

## 10. Revision Summary & References
- Deduplicate on business keys, canonicalize strings/units/timezones explicitly, and enforce schema contracts at pipeline ingestion.
- **References:** `SRC-006` (pandas Documentation), `SRC-016` (Airbnb Wall Data Quality Framework).
""",

"M06-C30-L30": """# M06-C30-L30: Outliers, Join Explosions, Data Leakage & Validation Contracts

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
  OUT["Extreme Value Flagged\n(IQR / Z-score)"] --> CHK{"Verified Data\nCorruption?"}
  CHK -->|Yes: Impossible / Typo| QUAR["Quarantine & Log\nin Decision Log"]
  CHK -->|No: Real B2B / Whale / Tail| KEEP["RETAIN! Flag Segment +\nReport Robust & Total Stats"]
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
""",

"M06-C31-L31": """# M06-C31-L31: Structured Exploratory Data Analysis (EDA) & Decision Logs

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
  P1["1. Univariate\n(Grain, Nulls, Shape)"] --> P2["2. Segmented\n(City, B2C/B2B, Mix)"]
  P2 --> P3["3. Temporal\n(Trends, Outages)"]
  P3 --> P4["4. Decision Log &\nFalsifiable Hypotheses"]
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
"""
}

for lid, content in LESSONS_V7.items():
    path = LESSON_PATHS[lid]
    path.parent.mkdir(parents=True, exist_ok=True)
    content = content.replace("__MISSING_RATINGS__", str(dlog["decisions"][5]["rows_affected"])).replace("__CLEAN_REV__", f"{dlog['clean_total_revenue_inr']:,.2f}")
    path.write_text(content.strip() + "\n", encoding="utf-8")

print("V7 COMPLETE: 4 Cleaning/EDA lessons authored + raw/clean CSVs & decision log verified!")
