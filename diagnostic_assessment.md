# Diagnostic Baseline Assessment (V1)

**Purpose:** Place learners into Track A (Beginner), Track B (Intermediate), or Track C (Advanced) before starting Module 1. All 12 items are original and verified.

## Questions

1. **Q-DIAG-01 (Data Literacy):** A quick-commerce app reports that Zone A has a 90% on-time delivery rate (900/1,000 orders) and Zone B has a 50% on-time rate (50/100 orders). What is the combined on-time rate?
   - A) 70.0% | B) 86.4% | C) 85.0% | D) 90.0%
2. **Q-DIAG-02 (Measurement Scales):** Customer satisfaction rated as `1 = Poor, 2 = Fair, 3 = Good, 4 = Excellent` is best classified as:
   - A) Nominal | B) Ordinal | C) Interval | D) Ratio
3. **Q-DIAG-03 (Statistics):** A test returns $p = 0.03$ at $\alpha = 0.05$. Which interpretation is strictly valid?
   - A) There is a 3% probability the null hypothesis is true.
   - B) If the null hypothesis were true, observing a test statistic at least this extreme has a 3% probability.
   - C) The treatment effect is guaranteed to be practically large.
   - D) There is a 97% chance the result will replicate.
4. **Q-DIAG-04 (Probability):** If 1% of transactions are fraudulent, a detector flags 90% of frauds and falsely flags 5% of legitimate transactions, roughly what fraction of flagged transactions are actually fraudulent?
   - A) ~90% | B) ~50% | C) ~15.4% | D) ~1.0%
5. **Q-DIAG-05 (Spreadsheets):** In Excel 365, why does `=XLOOKUP(A2, D:D, B:B, "Missing")` outperform `=VLOOKUP(A2, B:D, 1, FALSE)`?
   - A) VLOOKUP cannot return values to the left of the lookup column.
   - B) XLOOKUP automatically sorts the sheet.
   - C) VLOOKUP only works on numbers.
   - D) XLOOKUP requires Ctrl+Shift+Enter.
6. **Q-DIAG-06 (SQL):** In SQL, what does `SELECT COUNT(*) FROM orders WHERE discount_code != 'SAVE10';` do to rows where `discount_code IS NULL`?
   - A) Includes them | B) Excludes them | C) Throws an error | D) Converts NULL to empty string
7. **Q-DIAG-07 (SQL):** Which SQL clause filters groups *after* aggregation?
   - A) `WHERE` | B) `HAVING` | C) `GROUP BY` | D) `ON`
8. **Q-DIAG-08 (Python/Pandas):** In Pandas, if a Series has integer index `[0, 1, 2, 3, 4]`, how many elements does `s.loc[1:3]` return versus `s.iloc[1:3]`?
   - A) Both return 2 | B) Both return 3 | C) `.loc` returns 3 (inclusive); `.iloc` returns 2 (exclusive) | D) `.loc` returns 2; `.iloc` returns 3
9. **Q-DIAG-09 (Data Cleaning):** Joining a 10,000-row `orders` table to a `order_items` table (avg 3 items/order) and then running `SUM(orders.order_total)` causes:
   - A) Under-counting | B) Join fan-out / ~3x inflation of revenue | C) NULL coercion | D) No issue
10. **Q-DIAG-10 (BI/Modeling):** In a Power BI Star Schema, why should `dim_date` filter `fact_sales` with a one-to-many single-direction relationship?
    - A) Prevents ambiguous filter paths and improves VertiPaq performance | B) Power BI forbids many-to-one | C) Eliminates the need for DAX | D) Reduces row count in fact table
11. **Q-DIAG-11 (Experimentation):** An A/B test configured for a 50/50 split records 51,800 control users and 48,200 treatment users. What should the analyst do first?
    - A) Ship the winner if $p < 0.05$ | B) Run a Sample Ratio Mismatch (SRM) check and halt decision-making until the split bug is diagnosed | C) Reweight the means | D) Extend the test 1 week
12. **Q-DIAG-12 (Governance/AI):** A stakeholder pastes a CSV of customer Aadhaar/SSN numbers and asks you to upload it to a public LLM chat to write SQL. What is the correct response?
    - A) Upload it after renaming columns | B) Refuse to upload sensitive PII to external tools; use only anonymized schema/synthetic sample rows | C) Upload only 100 rows | D) Encrypt the filename

## Verified Answer Key & Placement Rubric
- **1: B** (`(900 + 50) / (1000 + 100) = 950 / 1100 = 86.36%`; A is the unweighted average trap).
- **2: B** (Ordered categories without guaranteed equal numeric intervals).
- **3: B** (Exact frequentist definition of $p$-value).
- **4: C** ($P(F \mid +) = \frac{0.01 \times 0.90}{0.01 \times 0.90 + 0.99 \times 0.05} = \frac{0.009}{0.0585} \approx 15.38\%$).
- **5: A** (`XLOOKUP` separates lookup and return arrays, enabling leftward lookups and default exact match).
- **6: B** (`NULL != 'SAVE10'` evaluates to `UNKNOWN`, which `WHERE` excludes).
- **7: B** (`HAVING` filters aggregated groups).
- **8: C** (Verified in pandas docs: `.loc` label slicing is inclusive on both bounds; `.iloc` is 0-based half-open).
- **9: B** (Each order row is replicated per line item, inflating order-level totals).
- **10: A** (Single-direction 1:* from dimensions to facts prevents ambiguous bi-directional paths).
- **11: B** (Severe SRM — $\chi^2 = (51800-50000)^2/50000 + (48200-50000)^2/50000 = 129.6$, $p < 10^{-29}$ — invalidates randomization).
- **12: B** (Never upload sensitive PII to external AI tools).

### Placement Rubric
- **0–5 Correct:** Start at **Track A (Beginner)** from `M01-C01-L01`.
- **6–9 Correct:** Start at **Track B (Intermediate)**; review any missed `M01–M03` lessons first.
- **10–12 Correct:** Start at **Track C (Advanced)** (`M08–M12`), using earlier modules as reference.
