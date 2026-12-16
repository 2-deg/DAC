# M06-C28-L28: Systematic Data Profiling & Missingness Mechanisms (MCAR/MAR/MNAR)

- **Level:** Intermediate | **Prerequisites:** `M05-C25-L25`, `M02-C06-L06` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Execute a 6-point rapid data profile (grain, row count, null rates, cardinality, min/max/quantiles, invalid values) before any analysis.
  2. Diagnose **MCAR**, **MAR**, and **MNAR** missingness mechanisms and choose defensible handling strategies.
  3. Prove why naive mean imputation biases variance downward and hides MNAR signal.

## 1. Motivating Problem (BazaarPulse Commerce)
In `datasets/bazaarpulse_orders_raw.csv`, `85` orders have missing `rating` values. A junior intern fills all missing ratings with the column mean (`4.4`). Mira checks delivery times for missing vs. non-missing ratings and discovers that slow deliveries (`> 32 min`) are **4x more likely** to have missing ratings — classic **MNAR/MAR**! Imputing `4.4` erased the exact operational problem Tara needed to fix.

## 2. Intuition First
Missingness is often **information**, not empty air. Ask *"Why is this cell blank?"* before deciding whether to drop, impute, or keep a missingness indicator flag.

## 3. Formal Taxonomy (Rubin's Missingness Framework)
| Mechanism | Formal Meaning | BazaarPulse Example | Valid Handling |
| :--- | :--- | :--- | :--- |
| **MCAR** (Missing Completely At Random) | Missingness independent of observed & unobserved values | Random 1% network packet drop across all devices | Complete-case analysis is unbiased (slight power loss) |
| **MAR** (Missing At Random) | Missingness depends *only* on **observed** variables | Android v4.1 app fails to log `referral_code`, iOS logs 100% | Model/stratify on `device_os`, or multiple imputation |
| **MNAR** (Missing Not At Random) | Missingness depends on the **unobserved value itself** | Angry customers skip the rating prompt; high earners skip income field | **Never mean-impute!** Retain `NaN`, add `is_missing` flag, run sensitivity bounds |

## 4. Worked Example (Verified in `data_cleaning/clean_bazaarpulse.py`)
- Profiling `bazaarpulse_orders_raw.csv` (`512` raw rows) immediately caught: `12` exact duplicates, `1` future date (`2029-05-01`), `2` negative revenue entries, `"Bombay"`/`" mumbai "` aliases, `"INR "` text prefixes, `2` legitimate B2B bulk orders, and `85` missing ratings.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to drop rows:** Verified corrupted records (exact duplicates, impossible negative quantities) when <1–2% of rows and documented in a **Decision Log**.
- **When NOT to mean-impute:** Almost never in inferential statistics! Mean imputation artificially spikes the distribution at $\bar{x}$, shrinks standard errors, and produces false-positive $p$-values.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Treating sentinel values (`-999`, `"N/A"`, `1900-01-01`, `0`) as real numbers instead of converting them to `NaN`/`NULL` during ingestion.
- **Misconception Check:** *Can a statistical test on the observed data alone prove data is MNAR rather than MAR?* → **No** — by definition, MNAR depends on the *unobserved* values; diagnosing MNAR requires domain knowledge or follow-up sampling.

## 7. Analogy & Its Limits
- **Analogy:** Replacing missing restaurant reviews from angry walk-outs with the average rating of happy regulars is like grading an exam by giving every absent student the class average.
- **Limit:** In predictive ML pipelines, tree models (LightGBM/XGBoost) can natively split on missingness (`NaN` branch), whereas OLS regression requires explicit encoding.

## 8. Visual Specification
```mermaid
flowchart TD
  M["Missing Values Detected"] --> Q1{"Depends on observed
columns only?"}
  Q1 -->|No, pure noise| MCAR["MCAR: Safe to drop
if small %"]
  Q1 -->|Yes| MAR["MAR: Stratify or
Multiple Imputation"]
  Q1 -->|Depends on missing
value itself| MNAR["MNAR: Keep NaN +
Missingness Flag + Bounds"]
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
