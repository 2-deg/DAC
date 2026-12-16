# Data Analytics Universe — Canonical Glossary

A standardized reference of core terms used consistently across all 12 modules.

## A–C
- **A/B Test (Randomized Controlled Trial):** A controlled experiment where users or units are randomly assigned to Control (A) or Treatment (B) to estimate a causal treatment effect without selection bias.
- **Aggregation Granularity (Grain):** The level of detail represented by a single row in a table (e.g., one row per order line item vs. one row per customer per day).
- **Alternative Hypothesis ($H_1$):** The statistical claim that an effect, difference, or relationship exists in the population.
- **Base-Rate Fallacy:** Ignoring the prior prevalence of an event when interpreting a conditional probability (e.g., misinterpreting a positive test result for a rare condition).
- **Bayes' Theorem:** $P(A \mid B) = \frac{P(B \mid A)P(A)}{P(B)}$, updating prior beliefs with new evidence.
- **CAC (Customer Acquisition Cost):** Total sales and marketing spend over a period divided by the number of *new* paying customers acquired in that aligned period.
- **Cardinality:** The uniqueness relationship between two tables in a join or data model (1:1, 1:Many, Many:Many).
- **Central Limit Theorem (CLT):** For i.i.d. samples with finite variance, the sampling distribution of the sample mean approaches a Normal distribution as sample size $n$ grows.
- **Cohort:** A group of entities sharing a common starting event in a defined time window (e.g., users whose first order occurred in January 2026).
- **Confidence Interval (CI):** A range constructed by a procedure that captures the true population parameter in a stated percentage (e.g., 95%) of repeated random samples.
- **Confounder:** A third variable correlated with both the exposure/treatment and the outcome, creating spurious association or reversing direction (Simpson's Paradox).
- **Context Filter (Tableau):** An independent filter evaluated *before* `FIXED` LOD expressions and standard dimension filters in Tableau's Order of Operations.
- **Correlation ($r$):** Standardized linear association between two numeric variables, bounded in $[-1, 1]$; does not imply causation.
- **CTE (Common Table Expression):** A named temporary result set defined with `WITH` inside a SQL statement to improve readability, modularity, or recursion.
- **CUPED (Controlled-experiment Using Pre-Experiment Data):** A variance-reduction technique that adjusts post-experiment outcomes using correlated pre-experiment covariates.

## D–L
- **DAX (Data Analysis Expressions):** Formula language used in Power BI, Analysis Services, and Power Pivot to define measures, calculated columns, and calculated tables.
- **Data Leakage:** Inadvertent inclusion of future or target-derived information during model training or feature construction, inflating offline metrics.
- **Denominator Trap:** Computing a rate or percentage with the wrong base population (e.g., dividing repeat orders by total orders instead of eligible customers, or averaging percentages unweighted).
- **Difference-in-Differences (DiD):** A quasi-experimental causal method comparing the pre-to-post change in a treated group against the pre-to-post change in an untreated control group under the parallel-trends assumption.
- **Dimension Table:** A descriptive table in a star schema containing attributes used for filtering, grouping, and labeling (e.g., `dim_customer`, `dim_date`, `dim_product`).
- **Dynamic Array (Excel/Sheets):** A formula (e.g., `FILTER`, `SORT`, `UNIQUE`) that automatically spills variable-sized output across neighboring cells.
- **Effect Size:** A quantitative measure of the magnitude of a phenomenon (e.g., Cohen's $d$, absolute lift in percentage points), distinct from statistical significance ($p$-value).
- **ELT vs. ETL:** Extract-Load-Transform (raw data loaded into cloud warehouse before SQL/dbt transformation) vs. Extract-Transform-Load (transformed before warehouse load).
- **Fact Table:** A central table in a star schema storing quantitative measurements (events/transactions) and foreign keys to dimension tables.
- **Filter Context (DAX):** The set of active filters applied to a semantic model from slicers, visual axes, report filters, and `CALCULATE` modifiers before evaluating a measure.
- **Grain Mismatch (Fan-Out / Join Explosion):** Joining a table to a many-to-many or unaggregated child table, silently duplicating rows and inflating `SUM()` totals.
- **Heteroscedasticity:** Non-constant variance of regression residuals across levels of predictor variables, invalidating standard OLS standard errors.
- **IQR (Interquartile Range):** $Q_3 - Q_1$, a robust measure of spread covering the middle 50% of ordered data.
- **LOD Expression (Tableau):** Level of Detail expression (`FIXED`, `INCLUDE`, `EXCLUDE`) computing aggregations at a granularity independent of or relative to the view.
- **LTV / CLV (Customer Lifetime Value):** Present value of expected cumulative gross margin (not gross revenue) generated by a customer over their relationship lifetime.

## M–S
- **MAR / MCAR / MNAR:** Missing At Random (missingness depends on observed variables), Missing Completely At Random (independent of observed and unobserved data), Missing Not At Random (depends on the unobserved value itself).
- **Measure (DAX):** A dynamic formula evaluated on the fly against the current filter context, storing no row-level physical memory.
- **Multiple Comparisons Problem:** Testing many hypotheses simultaneously inflates the family-wise false positive rate ($1 - (1-\alpha)^m$), requiring corrections like Bonferroni or Benjamini-Hochberg (FDR).
- **Normalization (Relational):** Structuring relational tables (1NF, 2NF, 3NF) to eliminate update anomalies and redundant storage in OLTP systems.
- **Null Hypothesis ($H_0$):** The baseline assumption of no effect or no difference against which observed evidence is tested.
- **p-Value:** The probability of observing a test statistic at least as extreme as the sample result *assuming the null hypothesis is true* — NOT the probability that $H_0$ is true.
- **Parquet:** An open-source columnar binary file format optimized for analytical compression, predicate pushdown, and schema preservation.
- **Peeking (Optional Stopping):** Repeatedly checking A/B test $p$-values and stopping as soon as $p < 0.05$, which dramatically inflates false positive rates unless sequential testing boundaries are used.
- **Power ($1 - \beta$):** The probability of correctly rejecting a false null hypothesis for a given sample size, significance level $\alpha$, and minimum detectable effect (MDE).
- **Primary Key / Foreign Key:** A column (or composite) uniquely identifying every row in a table (PK) and a column referencing a PK in another table (FK).
- **Prompt Injection:** Adversarial text embedded in untrusted data (e.g., customer comments or web pages) crafted to hijack an AI assistant's instructions.
- **Query Plan (`EXPLAIN ANALYZE`):** The execution tree chosen by a database optimizer showing scans, joins, sorts, and actual row counts/timings.
- **Row-Level Security (RLS):** Governance policy restricting which rows of a dataset a user can see based on their identity or role.
- **Sampling Frame:** The concrete list or database from which a sample is actually drawn; divergence from the target population creates coverage bias.
- **SCD (Slowly Changing Dimension):** Techniques for tracking historical changes in dimension attributes (Type 1 overwrites; Type 2 inserts a new versioned row with effective dates).
- **Schema Drift:** Unannounced upstream changes to column names, data types, or structure that break downstream queries or pipelines.
- **Simpson's Paradox:** A trend appearing in several groups that disappears or reverses when the groups are aggregated due to a confounding variable with unequal group sizes.
- **SRM (Sample Ratio Mismatch):** A statistically significant deviation between expected and observed traffic split in an A/B test (checked via chi-square goodness-of-fit), indicating an instrumentation or randomization bug.
- **Star Schema:** Dimensional warehouse design with a central fact table linked via one-to-many single-direction relationships to denormalized dimension tables.

## T–Z
- **Three-Valued Logic (SQL):** SQL boolean evaluation has three states: `TRUE`, `FALSE`, and `UNKNOWN` (produced by comparisons with `NULL`), where `WHERE` keeps only `TRUE`.
- **Vectorization:** Executing mathematical or array operations across contiguous memory blocks in compiled C/Rust code (NumPy/Polars) rather than slow Python loops.
- **Window Function (SQL):** An analytical function (`ROW_NUMBER`, `RANK`, `SUM() OVER (...)`, `LAG`) that computes across a defined partition and frame of rows without collapsing rows like `GROUP BY`.
- **Z-Score:** Standardized distance of an observation from the mean in units of standard deviation: $z = (x - \mu)/\sigma$.
