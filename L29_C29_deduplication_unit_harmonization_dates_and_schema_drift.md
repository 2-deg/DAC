# M06-C29-L29: Deduplication, Unit Harmonization, Dates & Schema Drift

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
- Currency prefix stripping + negative-value quarantine removed `2` corrupted negative rows (`499 → 497`), yielding verified clean revenue **`₹395,143.84`**.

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
  QUAR --> CLN["Clean Table (497 rows)
+ SHA-256 + Decision Log"]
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
