# M01-C01-L01: Data Types, Measurement Scales & Representation

- **Level:** Beginner | **Prerequisites:** None | **Estimated Study Time:** 45 minutes
- **Learning Outcomes:**
  1. Classify any business variable into Nominal, Ordinal, Interval, or Ratio scales (Stevens' taxonomy) and identify permissible mathematical operations.
  2. Distinguish structured, semi-structured, and unstructured data representations and storage trade-offs.
  3. Diagnose silent type-coercion bugs (e.g., numeric IDs, postal codes, currency stored as strings or floats).

## 1. Motivating Problem (BazaarPulse Commerce)
On her first Monday at **BazaarPulse Commerce**, Mira Nair pulls an order export containing `pin_code` (e.g., `560001`), `rating` (`1` to `5` stars), `delivery_temp_c` (`4.5°C` for cold-chain groceries), and `order_value_inr` (`₹840.00`). She runs `df.mean()` across all numeric columns and proudly emails Tara Kapoor that the "average PIN code is `412,834.6`" and that "a 4-star delivery is twice as good as a 2-star delivery." Arjun Mehta gently pulls her aside: *"Your code ran without errors, Mira, but two of your conclusions are mathematically meaningless."*

## 2. Intuition First
Numbers in a dataset do not automatically behave like numbers in arithmetic. A PIN code uses digits merely as a **label**; a star rating uses digits to express **rank order**; Celsius temperature measures **equal intervals** without a true zero of thermal energy; and Indian Rupees measure **true ratios** where zero genuinely means the absence of money. Treating a label or rank as a ratio variable produces plausible-looking nonsense.

## 3. Formal Definitions & Measurement Scales
Following S. S. Stevens' measurement scale framework (standard across statistical methodology, `SRC-008`, `SRC-009`):

| Scale | Ordering? | Equal Intervals? | True Zero? | Permissible Summary Stats | BazaarPulse Example |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **Nominal** | No | No | No | Mode, counts, proportions, $\chi^2$ | `city`, `payment_method`, `pin_code`, `sku_id` |
| **Ordinal** | Yes | No | No | Median, percentiles, IQR, Spearman $ho$ | `nps_tier` (Detractor/Passive/Promoter), `star_rating` (1–5) |
| **Interval** | Yes | Yes | No | Mean, std dev, differences ($x_2 - x_1$) | `cold_chain_temp_c`, calendar dates (`2026-12-16`) |
| **Ratio** | Yes | Yes | Yes | All above + ratios ($x_2 / x_1$), geometric mean | `order_value_inr`, `delivery_minutes`, `units_sold` |

### Data Structure Spectrum
1. **Structured Data:** Fixed tabular schema with typed columns (PostgreSQL tables, Parquet, clean CSV). Ideal for SQL aggregation and BI star schemas.
2. **Semi-Structured Data:** Self-describing hierarchical records with flexible keys (JSON event logs from the BazaarPulse mobile app, XML invoices). Requires schema-on-read or flattening before relational joins.
3. **Unstructured Data:** Free-form customer support transcripts, delivery proof photos, voice notes. Requires NLP/computer vision feature extraction before quantitative aggregation.

## 4. Worked Example with Hand Calculation & Dimensional Check
**Problem:** BazaarPulse cold-chain sensors log two grocery boxes: Box A at `4°C` and Box B at `8°C`. A junior ops manager claims Box B is "twice as warm" as Box A. Verify using dimensional conversion to Kelvin ($T_K = T_C + 273.15$).

- **Step 1 (Celsius):** $8 / 4 = 2.0$ (apparent 2x ratio).
- **Step 2 (Convert to Kelvin, a true ratio scale):**
  - Box A: $T_A = 4 + 273.15 = 277.15	ext{ K}$
  - Box B: $T_B = 8 + 273.15 = 281.15	ext{ K}$
- **Step 3 (True thermal ratio):** $281.15 / 277.15 = 1.0144$ (only **1.44%** warmer in absolute thermal energy!).
- **Step 4 (Difference check):** $8^\circ	ext{C} - 4^\circ	ext{C} = 4^\circ	ext{C} = 281.15	ext{ K} - 277.15	ext{ K} = 4	ext{ K}$. Differences are invariant; ratios are invalid on interval scales.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to enforce strict types:** Always at ingestion (SQL `DECIMAL(12,2)` for money, `VARCHAR` for IDs/PIN codes to preserve leading zeros like `00412`, ISO-8601 `YYYY-MM-DD` for dates).
- **When NOT to use floating-point (`FLOAT`/`DOUBLE`):** Never store monetary ledger balances in binary IEEE-754 floats (`0.1 + 0.2 = 0.30000000000000004`); use integer paise/cents or fixed-point `NUMERIC`/`DECIMAL`.
- **Alternatives & Trade-offs:** Treating 5-point Likert ratings as interval to compute a mean is widespread in product analytics for sensitivity, *provided* the analyst also checks the distribution (e.g., % 5-star vs % 1-star, called **top-box / bottom-box rates**) so bimodal polarization is never hidden by a 3.0 mean.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Storing phone numbers, SKU codes, or postal codes as integers → strips leading zeros and triggers accidental aggregation in BI tools.
- **Mistake 2:** Computing arithmetic mean on skewed bimodal Likert scores (50% 1-star + 50% 5-star = 3.0 average, identical to 100% 3-star).
- **Misconception Check:** *True or False: "Zero rupees (`₹0`) in `discount_inr` means the variable is interval, not ratio."* → **False.** `₹0` represents a true absence of discount; `₹200` is genuinely twice `₹100`, making currency a **ratio** scale.

## 7. Analogy & Its Limits
- **Analogy:** Measurement scales are like **jersey numbers (Nominal), race finish positions 1st/2nd/3rd (Ordinal), calendar years (Interval), and race finish times in seconds (Ratio)**. You can average finish times, subtract calendar years, take the median finish position, and only count jersey numbers.
- **Where it breaks down:** Real business metrics sometimes straddle scales (e.g., credit scores `300–900` are engineered to behave monotonically and approximately log-odds-linear, even though `0` is undefined).

## 8. Visual Specification
```mermaid
flowchart LR
  V["Raw Column"] --> Q1{"Can values be
ordered?"}
  Q1 -->|No| NOM["Nominal
(Mode, Counts)"]
  Q1 -->|Yes| Q2{"Are intervals
equal?"}
  Q2 -->|No| ORD["Ordinal
(Median, IQR)"]
  Q2 -->|Yes| Q3{"True physical
zero?"}
  Q3 -->|No| INT["Interval
(Mean, Diff)"]
  Q3 -->|Yes| RAT["Ratio
(Mean, Ratios, %)"]
```
*Alt text:* Decision flowchart classifying a raw variable into Nominal, Ordinal, Interval, or Ratio scales by testing ordering, equal intervals, and true zero.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Classify `delivery_partner_id`, `order_priority` (`Low/Med/High`), `temperature_f`, and `basket_weight_grams`.
   - **Solution:** `delivery_partner_id` = Nominal; `order_priority` = Ordinal; `temperature_f` = Interval; `basket_weight_grams` = Ratio.
2. **Q2:** A support survey has 100 responses: 45 gave `1`, 10 gave `3`, and 45 gave `5`. Compute the mean and explain why reporting only the mean misleads Tara.
   - **Solution:** $	ext{Mean} = (45	imes 1 + 10	imes 3 + 45	imes 5)/100 = 300/100 = 3.0$. Reporting `3.0` suggests lukewarm neutrality, hiding severe polarization (45% delighted, 45% furious). Report the full distribution or % 5-star vs % 1-star.

## 10. Revision Summary & References
- Match mathematical operations to the variable's measurement scale; protect IDs as strings and money as fixed-point decimals.
- **References:** `SRC-008` (NIST/SEMATECH e-Handbook), `SRC-009` (OpenIntro Statistics).
