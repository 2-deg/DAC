# Master Original MCQ Question Bank (V13)

**Total Verified Original MCQs in Bank:** 36 (+ 12 Diagnostic Items in `diagnostic_assessment.md` = 48 verified MCQs, 0 duplicates).

### MCQ-M01-01 (`M01-C01-L01` | Beginner)
**Q:** Why is claiming '20°C is twice as hot as 10°C' mathematically invalid?
- **A)** Celsius is an ordinal scale without equal intervals.
- **B)** Celsius is an interval scale without a true physical zero.
- **C)** Temperature cannot be measured precisely.
- **D)** Ratios only apply to integer counts.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Celsius has equal intervals (1°C step = 1 K step).
  - `B`: Correct: 0°C is freezing water, not zero thermal energy; in Kelvin, 293.15/283.15 = 1.035x.
  - `C`: Incorrect: Measurement precision is unrelated to scale zero.
  - `D`: Incorrect: Continuous ratio scales like meters or rupees support ratios.

### MCQ-M01-02 (`M01-C03-L03` | Beginner)
**Q:** Hub A has 80% on-time rate (500 orders) and Hub B has 60% (100 orders). What is the true combined rate?
- **A)** 70.0%
- **B)** 76.7%
- **C)** 75.0%
- **D)** 80.0%
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Unweighted average of percentages ignores unequal denominators.
  - `B`: Correct: (400 + 60) / (500 + 100) = 460 / 600 = 76.67%.
  - `C`: Incorrect: Arithmetic miscalculation.
  - `D`: Incorrect: Ignores Hub B completely.

### MCQ-M01-03 (`M01-C04-L04` | Intermediate)
**Q:** Revenue grew from ₹10 Cr to ₹14.4 Cr in 2 years. What is the exact CAGR?
- **A)** 22.0%
- **B)** 20.0%
- **C)** 44.0%
- **D)** 18.5%
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Linearly divides 44% by 2 without compounding.
  - `B`: Correct: (14.4 / 10)^(1/2) - 1 = sqrt(1.44) - 1 = 1.20 - 1 = 20.0%.
  - `C`: Incorrect: Cumulative 2-year growth, not annualized.
  - `D`: Incorrect: Understates compounding rate.

### MCQ-M02-01 (`M02-C06-L06` | Beginner)
**Q:** Why is Median + IQR preferred over Mean + SD for reporting typical delivery wait times?
- **A)** Mean cannot be computed on positive numbers.
- **B)** Delivery times are right-skewed with extreme tail delays that pull the mean upward.
- **C)** IQR always equals zero for skewed data.
- **D)** Median lets you multiply by n to get total delivery minutes.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Mean is well-defined on any ratio scale.
  - `B`: Correct: Median and IQR resist extreme outlier distortion.
  - `C`: Incorrect: IQR measures the middle 50% spread (Q3 - Q1).
  - `D`: Incorrect: Only the arithmetic mean multiplies by n to yield the exact sum.

### MCQ-M02-02 (`M02-C09-L09` | Intermediate)
**Q:** To cut the Standard Error of a sample mean in half, you must multiply sample size n by:
- **A)** 2
- **B)** 4
- **C)** 8
- **D)** 16
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Doubling n reduces SE only by 1/sqrt(2) (~29%).
  - `B`: Correct: SE = sigma/sqrt(n), so 4n yields sigma/(2*sqrt(n)).
  - `C`: Incorrect: Overestimates needed n.
  - `D`: Incorrect: 16n cuts SE by a factor of 4.

### MCQ-M02-03 (`M02-C11-L11` | Intermediate)
**Q:** Express Fleet beats Standard Fleet in both Clear Weather and Rain, yet trails overall. What explains this?
- **A)** Floating-point rounding error.
- **B)** Simpson's Paradox driven by Weather confounding fleet assignment proportions.
- **C)** A violation of the Central Limit Theorem.
- **D)** Multicollinearity in OLS.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Purely structural weighting, not rounding.
  - `B`: Correct: Express received a much higher proportion of difficult Rain orders.
  - `C`: Incorrect: CLT governs sampling means, not subgroup reversal.
  - `D`: Incorrect: No regression model is involved.

### MCQ-M03-01 (`M03-C14-L14` | Beginner)
**Q:** Which statement about XLOOKUP is verified by Microsoft Support documentation?
- **A)** XLOOKUP defaults to approximate match like VLOOKUP.
- **B)** XLOOKUP is built into Excel 2016 and Excel 2019.
- **C)** XLOOKUP defaults to exact match and can look up values to the left.
- **D)** XLOOKUP requires sorting the lookup column ascending.
- **Answer:** `C`
- **Per-Option Rationales:**
  - `A`: Incorrect: XLOOKUP defaults to exact match (match_mode = 0).
  - `B`: Incorrect: Microsoft explicitly notes XLOOKUP is unavailable in Excel 2016/2019.
  - `C`: Correct: Separate lookup/return arrays allow leftward lookup and exact match by default.
  - `D`: Incorrect: Sorting is only required for binary search modes (2 / -2).

### MCQ-M03-02 (`M03-C15-L15` | Intermediate)
**Q:** Why does Excel return #SPILL! when you enter =FILTER(...) in cell F2?
- **A)** The filter found zero matches.
- **B)** One or more cells in the output spill range are non-empty or inside a structured Table.
- **C)** FILTER only works on numbers.
- **D)** You forgot to press Ctrl+Shift+Enter.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Zero matches return #CALC! (or the optional if_empty text).
  - `B`: Correct: Obstructions or structured Table boundaries block dynamic spilling.
  - `C`: Incorrect: FILTER works on text, dates, and numbers.
  - `D`: Incorrect: Dynamic arrays never require legacy CSE entry.

### MCQ-M03-03 (`M03-C16-L16` | Intermediate)
**Q:** Why should volatile functions like OFFSET() and INDIRECT() be avoided in 100k-row sheets?
- **A)** They produce wrong arithmetic answers.
- **B)** They recalculate on every single worksheet edit, causing severe lag.
- **C)** They are deprecated in Google Sheets only.
- **D)** They cannot reference numbers.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Their math is accurate, just computationally wasteful.
  - `B`: Correct: Volatile functions trigger full downstream recalculation on every change.
  - `C`: Incorrect: Volatility impacts Excel heavily too.
  - `D`: Incorrect: They reference any range type.

### MCQ-M04-01 (`M04-C18-L18` | Beginner)
**Q:** In PostgreSQL, what does WHERE status != 'Cancelled' do to rows where status IS NULL?
- **A)** Keeps them because NULL is not 'Cancelled'.
- **B)** Excludes them because NULL != 'Cancelled' evaluates to UNKNOWN.
- **C)** Throws a type error.
- **D)** Replaces NULL with empty string.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Common misconception! NULL comparisons never yield TRUE.
  - `B`: Correct: WHERE keeps strictly TRUE rows and drops FALSE and UNKNOWN.
  - `C`: Incorrect: Valid SQL, no error raised.
  - `D`: Incorrect: SQL never auto-coerces NULL to '' without COALESCE.

### MCQ-M04-02 (`M04-C21-L21` | Intermediate)
**Q:** For values [500, 500, 400] sorted DESC, what does DENSE_RANK() return?
- **A)** 1, 2, 3
- **B)** 1, 1, 3
- **C)** 1, 1, 2
- **D)** 1, 2, 2
- **Answer:** `C`
- **Per-Option Rationales:**
  - `A`: Incorrect: That is ROW_NUMBER().
  - `B`: Incorrect: That is RANK() (leaves gap at 2).
  - `C`: Correct: DENSE_RANK assigns ties equal rank with no gaps.
  - `D`: Incorrect: Never skips rank 1 tie.

### MCQ-M04-03 (`M04-C22-L22` | Advanced)
**Q:** Which predicate allows a PostgreSQL B-tree index on order_date to perform an index range scan?
- **A)** WHERE EXTRACT(YEAR FROM order_date) = 2026
- **B)** WHERE TO_CHAR(order_date, 'YYYY') = '2026'
- **C)** WHERE order_date >= '2026-01-01' AND order_date < '2027-01-01'
- **D)** WHERE order_date::text LIKE '2026%'
- **Answer:** `C`
- **Per-Option Rationales:**
  - `A`: Incorrect: Wrapping indexed column in EXTRACT() prevents standard B-tree use.
  - `B`: Incorrect: Non-sargable function call forces sequential scan.
  - `C`: Correct: Bare column compared against range constants is sargable.
  - `D`: Incorrect: Casting to text disables the date B-tree index.

### MCQ-M05-01 (`M05-C25-L25` | Intermediate)
**Q:** On a DataFrame with index [0, 1, 2, 3, 4], how many rows does df.loc[1:3] return?
- **A)** 2 rows
- **B)** 3 rows
- **C)** 4 rows
- **D)** Raises KeyError
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: That is df.iloc[1:3] (half-open).
  - `B`: Correct: .loc label slicing is inclusive on both start and stop bounds.
  - `C`: Incorrect: Includes only labels 1, 2, 3.
  - `D`: Incorrect: All labels exist in index.

### MCQ-M05-02 (`M05-C26-L26` | Intermediate)
**Q:** Which pd.merge() argument raises a MergeError immediately if the right lookup table has duplicate keys?
- **A)** indicator=True
- **B)** validate='many_to_one'
- **C)** how='left'
- **D)** dropna=False
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: indicator adds a _merge audit column but does not block duplicates.
  - `B`: Correct: validate='many_to_one' enforces uniqueness on the right merge key.
  - `C`: Incorrect: LEFT JOIN still fans out on duplicate right keys.
  - `D`: Incorrect: dropna is a groupby parameter, not a merge validator.

### MCQ-M05-03 (`M05-C27-L27` | Advanced)
**Q:** How does Polars pl.scan_parquet(...).filter(...).select(...).collect() outperform eager Pandas on 10 GB Parquet?
- **A)** It converts Parquet to CSV first.
- **B)** It applies projection & predicate pushdown and multi-threaded Rust execution.
- **C)** It randomly samples 1% of rows.
- **D)** It runs inside Excel.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Reading CSV would be dramatically slower.
  - `B`: Correct: Lazy query optimization reads only needed columns and row groups in parallel.
  - `C`: Incorrect: Computes exact results over all qualifying rows.
  - `D`: Incorrect: Standalone Rust/Python engine.

### MCQ-M06-01 (`M06-C28-L28` | Intermediate)
**Q:** Customers with >35-minute late deliveries skip the rating prompt 65% of the time. Why is mean imputation wrong?
- **A)** Mean imputation takes too much CPU time.
- **B)** It replaces dissatisfied missing ratings with high average ratings, masking operational failure.
- **C)** Pandas cannot impute floats.
- **D)** It increases sample variance artificially.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Compute time is trivial.
  - `B`: Correct: MNAR missingness carries negative signal; filling with the mean hides late-delivery pain.
  - `C`: Incorrect: Pandas fillna works easily on floats.
  - `D`: Incorrect: Mean imputation artificially *decreases* variance.

### MCQ-M06-02 (`M06-C30-L30` | Intermediate)
**Q:** Two verified B2B corporate bulk orders (₹50,000 each) sit far above the ₹550 B2C median. What is best practice?
- **A)** Delete both rows silently so the mean looks cleaner.
- **B)** Retain them, flag segment='B2B_Corporate', and report B2C and Total revenue separately.
- **C)** Replace both values with ₹550.
- **D)** Divide them by 100.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Erases ₹1,00,000 of real paid revenue!
  - `B`: Correct: Preserves financial truth while keeping B2C typical behavior undistorted.
  - `C`: Incorrect: Fabricates fake order values.
  - `D`: Incorrect: Arbitrary data corruption.

### MCQ-M06-03 (`M06-C30-L30` | Advanced)
**Q:** A checkout-cancellation prediction model uses feature `refund_processed_ts` and hits 99.8% AUC. What is wrong?
- **A)** Underfitting.
- **B)** Target data leakage — refunds happen only after cancellation.
- **C)** Sample Ratio Mismatch.
- **D)** Heteroscedasticity.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: 99.8% is unrealistically high, not underfit.
  - `B`: Correct: Future post-outcome information leaked into prediction features.
  - `C`: Incorrect: SRM applies to randomized A/B traffic splits.
  - `D`: Incorrect: Heteroscedasticity is non-constant residual variance.

### MCQ-M07-01 (`M07-C32-L32` | Beginner)
**Q:** Which chart best compares exact revenue across 10 cities with long names?
- **A)** 3D Pie Chart
- **B)** Sorted Horizontal Bar Chart starting at 0
- **C)** Bubble Chart
- **D)** Radar Chart
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: 3D tilt and angles severely distort perception.
  - `B`: Correct: Aligned bar length from zero is perceptually accurate and keeps labels readable.
  - `C`: Incorrect: Humans judge circle areas inaccurately.
  - `D`: Incorrect: Radar polygons distort area and depend arbitrarily on spoke order.

### MCQ-M07-02 (`M07-C35-L35` | Intermediate)
**Q:** When scaling circles on a bubble chart, if Value B is 4x Value A, Circle B's radius should be:
- **A)** 4x larger
- **B)** 2x larger (so area is 4x larger)
- **C)** 16x larger
- **D)** 1.5x larger
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: 4x radius makes area 16x larger — massive visual lie!
  - `B`: Correct: Area = pi*r^2, so doubling radius quadruples area honestly.
  - `C`: Incorrect: Makes area 256x larger.
  - `D`: Incorrect: Makes area 2.25x larger.

### MCQ-M07-03 (`M07-C35-L35` | Intermediate)
**Q:** Which practice best ensures a line chart is readable for colorblind executives?
- **A)** Use bright red and bright green lines with a tiny legend.
- **B)** Use a colorblind-safe palette (e.g., Sky Blue & Slate) plus direct end-of-line labels and distinct dash styles.
- **C)** Remove all axis labels.
- **D)** Switch to a 3D surface plot.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Red/green fails for ~8% of males with deuteranopia/protanopia.
  - `B`: Correct: Redundant encoding (color + dash + direct label) guarantees clarity.
  - `C`: Incorrect: Destroys readability.
  - `D`: Incorrect: Worsens clarity.

### MCQ-M08-01 (`M08-C36-L36` | Intermediate)
**Q:** Why does Microsoft Learn recommend a Star Schema over a Snowflake Schema in Power BI?
- **A)** Power BI cannot join more than 2 tables.
- **B)** Fewer tables, better VertiPaq compression, and shorter single-hop filter propagation paths.
- **C)** Star schemas eliminate the need for a Date table.
- **D)** Snowflake schemas forbid DAX measures.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Power BI supports dozens of tables.
  - `B`: Correct: Directly verified in Microsoft Learn star schema guidance.
  - `C`: Incorrect: A dedicated dim_date table is essential in Star Schemas.
  - `D`: Incorrect: DAX works on snowflakes, just slower and more complex.

### MCQ-M08-02 (`M08-C39-L39` | Advanced)
**Q:** In Tableau, how do you make a FIXED LOD expression obey a user's Year filter?
- **A)** Convert Year to a Measure.
- **B)** Right-click the Year filter and select 'Add to Context'.
- **C)** Wrap the LOD in RUNNING_SUM().
- **D)** Change FIXED to ATTR().
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Dates are filtered as dimensions/context.
  - `B`: Correct: Context Filters evaluate before FIXED LODs in Tableau's Order of Operations.
  - `C`: Incorrect: Table calcs evaluate last.
  - `D`: Incorrect: ATTR() does not alter filter precedence.

### MCQ-M08-03 (`M08-C40-L40` | Advanced)
**Q:** Why can a user assigned the 'Contributor' workspace role see all cities despite Dynamic RLS?
- **A)** DAX USERPRINCIPALNAME() does not work in cloud.
- **B)** Power BI RLS restricts only the 'Viewer' role; Admin/Member/Contributor bypass RLS.
- **C)** RLS only works in DirectQuery mode.
- **D)** Slicers override RLS.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: USERPRINCIPALNAME() is standard in Power BI Service.
  - `B`: Correct: Workspace write roles bypass RLS; always assign RLS recipients to Viewer.
  - `C`: Incorrect: RLS works seamlessly in Import Mode.
  - `D`: Incorrect: Visual slicers cannot override RLS security filters.

### MCQ-M09-01 (`M09-C41-L41` | Intermediate)
**Q:** Monthly ARPU is ₹1,000, Gross Margin is 30%, Monthly Churn is 10%. What is steady-state Margin-Adjusted LTV?
- **A)** ₹10,000
- **B)** ₹3,000
- **C)** ₹300
- **D)** ₹7,000
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Uses Gross Revenue instead of Gross Margin (overstates LTV 3.3x!).
  - `B`: Correct: (1,000 * 0.30) / 0.10 = 300 / 0.10 = ₹3,000.
  - `C`: Incorrect: That is 1 month of gross margin, not lifetime.
  - `D`: Incorrect: Uses COGS (70%) instead of margin (30%).

### MCQ-M09-02 (`M09-C43-L43` | Intermediate)
**Q:** Which formula computes Inventory Turnover without a cost-vs-retail mismatch?
- **A)** Annual Revenue / Average Inventory at Cost
- **B)** Annual COGS / Average Inventory at Cost
- **C)** Average Inventory / Annual COGS
- **D)** Net Profit / Ending Inventory
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Mixes retail selling price numerator with cost denominator.
  - `B`: Correct: Both numerator (COGS) and denominator (Avg Inventory) are valued at cost.
  - `C`: Incorrect: Inverted ratio (multiply by 365 to get DIO).
  - `D`: Incorrect: Net profit is unrelated to inventory velocity.

### MCQ-M09-03 (`M09-C45-L45` | Advanced)
**Q:** An executive asks for 'last quarter churn rate' 1 hour before an investor call, and 3 valid definitions exist. Best action?
- **A)** Pick the smallest number so the company looks good.
- **B)** Clarify quickly; if unreachable, deliver the standard investor definition first with explicit numerator/denominator and footnote alternatives.
- **C)** Refuse to send anything until next week.
- **D)** Average all 3 definitions together.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Cherry-picking misleads investors and destroys trust.
  - `B`: Correct: Transparent, decision-ready, and audit-proof.
  - `C`: Incorrect: Misses a critical executive deadline unnecessarily.
  - `D`: Incorrect: Averaging incompatible definitions is meaningless.

### MCQ-M10-01 (`M10-C47-L47` | Advanced)
**Q:** Why does WAPE outperform MAPE across a retail catalog containing many slow-moving SKUs (0–2 units/day)?
- **A)** WAPE ignores large SKUs.
- **B)** MAPE divides by zero on 0-sale days and explodes on tiny-volume SKUs, whereas WAPE weights errors by total volume.
- **C)** WAPE can be negative.
- **D)** MAPE requires normally distributed errors.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: WAPE weights proportionally to actual volume.
  - `B`: Correct: WAPE = sum(|A-F|)/sum(A) is zero-safe and volume-aligned.
  - `C`: Incorrect: Absolute errors are non-negative.
  - `D`: Incorrect: Neither metric assumes normality.

### MCQ-M10-02 (`M10-C49-L49` | Advanced)
**Q:** A 50/50 A/B test shows +3% lift (p=0.004) but 52,000 Control vs 48,000 Treatment users (SRM p < 1e-30). What should you do?
- **A)** Ship immediately because p=0.004 < 0.05.
- **B)** Halt shipping; severe Sample Ratio Mismatch indicates broken randomization/logging that invalidates the lift.
- **C)** Downsample Control to 48,000 and ship.
- **D)** Run CUPED to fix SRM.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Shipping on corrupted randomization causes wrong product decisions.
  - `B`: Correct: SRM is a hard stop gate; diagnose the assignment/logging bug first.
  - `C`: Incorrect: Random downsampling cannot remove non-random drop-out bias!
  - `D`: Incorrect: CUPED reduces variance, it cannot fix biased assignment.

### MCQ-M10-03 (`M10-C50-L50` | Advanced)
**Q:** What is the #1 diagnostic check required before trusting a 2x2 Difference-in-Differences estimate?
- **A)** Checking that Treated and Control have identical baseline levels.
- **B)** Checking pre-treatment Parallel Trends across multiple historical periods.
- **C)** Checking that R-squared exceeds 0.90.
- **D)** Running K-Means on cities.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: DiD allows different baseline levels (fixed effects subtract them out!).
  - `B`: Correct: DiD requires parallel pre-treatment trajectories, not identical levels.
  - `C`: Incorrect: High R-squared does not verify causal identification.
  - `D`: Incorrect: Clustering is unrelated to DiD identification.

### MCQ-M11-01 (`M11-C51-L51` | Advanced)
**Q:** Why is Apache Parquet dramatically faster than CSV for running SELECT city, SUM(rev) on 50M rows?
- **A)** Parquet stores data in plain JSON.
- **B)** Parquet is columnar with embedded schema/compression, allowing engines to scan only 2 columns.
- **C)** CSV cannot hold more than 1 million rows.
- **D)** Parquet automatically builds B-tree indexes on every string.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Parquet is a binary columnar format.
  - `B`: Correct: Column pruning + dictionary/RLE compression cuts I/O by 90%+.
  - `C`: Incorrect: Excel has a 1M row limit, not CSV itself.
  - `D`: Incorrect: Parquet stores min/max row-group zone maps, not B-trees.

### MCQ-M11-02 (`M11-C53-L53` | Advanced)
**Q:** What guarantees that retrying a failed nightly pipeline will NOT double-count Tuesday's orders?
- **A)** Scheduling with cron.
- **B)** Idempotent partition overwrite / MERGE (DELETE + INSERT for Tuesday's partition).
- **C)** Using plain INSERT INTO without keys.
- **D)** Turning off dbt tests.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Cron has no awareness of partial loads.
  - `B`: Correct: Idempotency ensures repeated runs converge to the exact same state.
  - `C`: Incorrect: Plain INSERT INTO creates duplicate rows on retry.
  - `D`: Incorrect: Removing tests hides corruption.

### MCQ-M11-03 (`M11-C54-L54` | Advanced)
**Q:** On a partitioned columnar cloud warehouse, which habit cuts query scan cost most effectively?
- **A)** Running SELECT * ... LIMIT 10 without a date filter.
- **B)** Selecting only required columns and filtering explicitly on the partition date column.
- **C)** Using CROSS JOIN before WHERE.
- **D)** Storing all dates as unindexed VARCHAR.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: SELECT * scans every column and LIMIT often does not prune partitions.
  - `B`: Correct: Combines column pruning + partition pruning.
  - `C`: Incorrect: Explodes compute cost.
  - `D`: Incorrect: Prevents partition pruning.

### MCQ-M12-01 (`M12-C56-L56` | Advanced)
**Q:** Why is dropping only Name and Email insufficient to anonymize a customer table before external sharing?
- **A)** SQL requires Name to be a Primary Key.
- **B)** Quasi-identifiers (PIN code + DOB + gender) can uniquely re-identify individuals.
- **C)** Parquet restores deleted columns.
- **D)** Anonymization only requires hashing the filename.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Surrogate integer keys are standard PKs.
  - `B`: Correct: Quasi-identifier linkage attacks routinely re-identify individuals; generalize & check k-anonymity.
  - `C`: Incorrect: Dropped columns are not stored.
  - `D`: Incorrect: Filename has no effect on row privacy.

### MCQ-M12-02 (`M12-C57-L57` | Advanced)
**Q:** An AI writes a clean PostgreSQL query that runs with zero errors. What MUST the analyst do before sending results?
- **A)** Send immediately since zero syntax errors means correct logic.
- **B)** Audit join cardinality/grain, NULL logic, status filters, and reconcile totals against a trusted source.
- **C)** Paste the full production customer PII table back into the AI to double-check.
- **D)** Remove all CTEs.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Fan-out joins and NULL exclusions run with zero syntax errors!
  - `B`: Correct: The 4-Step Human Verification Protocol catches silent logical bugs.
  - `C`: Incorrect: Uploading raw PII to external AI tools violates privacy & security policy.
  - `D`: Incorrect: CTEs improve auditability.

### MCQ-M12-03 (`M12-C58-L58` | Advanced)
**Q:** How should an analyst protect an automated LLM support-ticket classifier from Indirect Prompt Injection?
- **A)** Grant the LLM write access to the database so it can fix bad tickets.
- **B)** Isolate untrusted text strictly as data, restrict output to a fixed enum JSON schema, disable write tools, and audit a random human sample.
- **C)** Ask the user politely not to inject prompts.
- **D)** Disable logging.
- **Answer:** `B`
- **Per-Option Rationales:**
  - `A`: Incorrect: Giving write tools amplifies injection blast radius catastrophically.
  - `B`: Correct: Defense-in-depth neutralizes hijacked instructions and validates accuracy.
  - `C`: Incorrect: Adversaries ignore polite requests.
  - `D`: Incorrect: Disabling logging removes auditability.
