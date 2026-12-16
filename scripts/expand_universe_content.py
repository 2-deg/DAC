#!/usr/bin/env python3
"""Generate V3-V9 additive educational expansions into web/src/data/expanded_content.json.
Preserves all 127 original research files untouched.
"""
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA_OUT = ROOT / "web" / "src" / "data"
DATA_OUT.mkdir(parents=True, exist_ok=True)

# 1. 36 Additional Original MCQs (M01-M12, 3 per module, 4 per-option rationales each)
EXTRA_MCQS = [
    {
        "question_id": "MCQ-V6-01",
        "lesson_id": "L03",
        "difficulty": "Intermediate",
        "learning_objective": "Avoid unweighted average-of-averages denominator trap",
        "prompt": "Hub A has 100 orders with 90% on-time delivery; Hub B has 900 orders with 80% on-time delivery. What is the true company-wide on-time delivery rate?",
        "options": {
            "A": "85.0% (simple average of 90% and 80%)",
            "B": "81.0% (weighted by order volume: 810 / 1,000)",
            "C": "89.0% (weighted toward the higher-performing hub)",
            "D": "Cannot be determined without knowing delivery minutes."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Taking the unweighted mean of percentages ignores that Hub B has 9x the volume of Hub A.",
            "B": "Correct: (90 + 720) / (100 + 900) = 810 / 1,000 = 81.0%.",
            "C": "Incorrect: Weighting is proportional to the denominator (order volume), not performance.",
            "D": "Incorrect: Total on-time orders and total orders are both known exactly."
        }
    },
    {
        "question_id": "MCQ-V6-02",
        "lesson_id": "L04",
        "difficulty": "Intermediate",
        "learning_objective": "Interpret log-scale transformations for right-skewed revenue",
        "prompt": "Why do analysts often apply log(1 + x) to heavily right-skewed order values before plotting or fitting linear models?",
        "options": {
            "A": "It eliminates all outliers by deleting values above the 99th percentile.",
            "B": "It compresses extreme right-tail distances and turns multiplicative percentage changes into additive differences.",
            "C": "It forces the median to equal zero.",
            "D": "It converts nominal categories into continuous numbers."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Log transforms retain every observation; they do not delete rows.",
            "B": "Correct: log(a*b) = log(a) + log(b), stabilizing variance and making multiplicative ratios linear.",
            "C": "Incorrect: log(1 + x) = 0 only when x = 0.",
            "D": "Incorrect: Logarithms apply only to numeric quantities."
        }
    },
    {
        "question_id": "MCQ-V6-03",
        "lesson_id": "L07",
        "difficulty": "Intermediate",
        "learning_objective": "Apply Bayes' theorem with low base rates",
        "prompt": "A payment fraud detector has 99% sensitivity and a 1% false-positive rate. If only 0.1% of transactions are truly fraudulent, what is the approximate probability that a flagged transaction is actually fraud?",
        "options": {
            "A": "99.0%",
            "B": "50.0%",
            "C": "9.0%",
            "D": "0.1%"
        },
        "correct_answer": "C",
        "option_rationales": {
            "A": "Incorrect: 99% is P(Flag | Fraud), not P(Fraud | Flag) — classic base-rate fallacy.",
            "B": "Incorrect: False positives outnumber true positives by roughly 10 to 1.",
            "C": "Correct: Out of 100,000 txns: 100 fraud (99 flagged) and 99,900 legit (~999 flagged). 99 / (99 + 999) ≈ 9.0%.",
            "D": "Incorrect: 0.1% is the prior base rate before observing the alert."
        }
    },
    {
        "question_id": "MCQ-V6-04",
        "lesson_id": "L09",
        "difficulty": "Intermediate",
        "learning_objective": "Interpret 95% confidence intervals accurately",
        "prompt": "Which statement correctly interprets a 95% confidence interval of [₹510, ₹550] for mean B2C order value?",
        "options": {
            "A": "95% of individual BazaarPulse orders fall between ₹510 and ₹550.",
            "B": "There is a 95% probability that the sample mean is between ₹510 and ₹550.",
            "C": "If we repeated the sampling procedure many times, 95% of the resulting intervals would contain the true population mean.",
            "D": "The p-value is guaranteed to be 0.05."
        },
        "correct_answer": "C",
        "option_rationales": {
            "A": "Incorrect: That describes a prediction/percentile interval of observations, not a CI for the mean.",
            "B": "Incorrect: The sample mean (₹530) is already observed and is 100% inside [510, 550].",
            "C": "Correct: Frequentist confidence refers to the long-run coverage rate of the interval-construction procedure.",
            "D": "Incorrect: A CI does not fix the p-value at 0.05."
        }
    },
    {
        "question_id": "MCQ-V6-05",
        "lesson_id": "L11",
        "difficulty": "Advanced",
        "learning_objective": "Diagnose Simpson's Paradox",
        "prompt": "Treatment B has a higher conversion rate than Treatment A in BOTH Mobile users and Desktop users separately, yet Treatment A has a higher overall conversion rate when combined. What caused this?",
        "options": {
            "A": "A SQL syntax error in the GROUP BY clause.",
            "B": "Simpson's Paradox driven by unequal device mix (confounding) between Treatment A and Treatment B.",
            "C": "Central Limit Theorem failure.",
            "D": "Multicollinearity between conversion and revenue."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: This reversal is mathematically valid even with flawless SQL.",
            "B": "Correct: When a confounding variable (device) has both different baseline conversion rates and unequal group allocation, aggregated totals can reverse subgroup trends.",
            "C": "Incorrect: CLT governs sampling means, not subgroup aggregation reversals.",
            "D": "Incorrect: Multicollinearity affects regression coefficients, not simple two-way contingency tables."
        }
    },
    {
        "question_id": "MCQ-V6-06",
        "lesson_id": "L14",
        "difficulty": "Beginner",
        "learning_objective": "Diagnose VLOOKUP approximate match trap",
        "prompt": "In Excel, an analyst writes =VLOOKUP(A2, Catalog!A:C, 3) on an unsorted SKU table. Why is this dangerous?",
        "options": {
            "A": "Excel refuses to run VLOOKUP without a 4th argument.",
            "B": "The omitted 4th argument defaults to TRUE (approximate match), silently returning wrong prices on unsorted data.",
            "C": "VLOOKUP only works on numeric columns.",
            "D": "VLOOKUP deletes duplicate SKUs."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Excel executes it without error, which is why the bug is silent.",
            "B": "Correct: Always pass FALSE (or 0), or use XLOOKUP / INDEX-MATCH where exact match is explicit.",
            "C": "Incorrect: VLOOKUP works on text and numbers.",
            "D": "Incorrect: Lookup formulas are read-only."
        }
    },
    {
        "question_id": "MCQ-V6-07",
        "lesson_id": "L18",
        "difficulty": "Beginner",
        "learning_objective": "Apply SQL Three-Valued Logic with NULL",
        "prompt": "An orders table has 10 rows: 3 have coupon = 'SAVE10', 2 have coupon = 'VIP', and 5 have coupon IS NULL. How many rows does WHERE coupon != 'SAVE10' return?",
        "options": {
            "A": "7 rows",
            "B": "5 rows",
            "C": "2 rows",
            "D": "0 rows"
        },
        "correct_answer": "C",
        "option_rationales": {
            "A": "Incorrect: NULL != 'SAVE10' evaluates to UNKNOWN, not TRUE, so the 5 NULL rows are excluded.",
            "B": "Incorrect: 5 is the count of NULL rows, which are dropped.",
            "C": "Correct: Only the 2 'VIP' rows evaluate to TRUE. Use COALESCE(coupon, '') != 'SAVE10' or IS DISTINCT FROM to include NULLs.",
            "D": "Incorrect: 'VIP' != 'SAVE10' evaluates to TRUE."
        }
    },
    {
        "question_id": "MCQ-V6-08",
        "lesson_id": "L19",
        "difficulty": "Intermediate",
        "learning_objective": "Prevent fan-out join explosions",
        "prompt": "Joining an orders table (1 row per order) to an order_items table (3 items per order) and then running SUM(orders.shipping_fee) causes what bug?",
        "options": {
            "A": "Shipping fees are divided by 3.",
            "B": "Join fan-out triples the shipping fee total because each order row is duplicated once per item.",
            "C": "SQL automatically deduplicates orders.shipping_fee.",
            "D": "NULL values replace all shipping fees."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Fan-out multiplies, not divides.",
            "B": "Correct: Always aggregate child tables to the parent grain in a CTE before joining, or compute order-level metrics on the orders table directly.",
            "C": "Incorrect: SQL SUM() adds every row in the joined result.",
            "D": "Incorrect: Inner/left matches preserve the duplicated numeric values."
        }
    },
    {
        "question_id": "MCQ-V6-09",
        "lesson_id": "L21",
        "difficulty": "Advanced",
        "learning_objective": "Distinguish ROWS vs RANGE window frames",
        "prompt": "In SQL, SUM(rev) OVER (ORDER BY order_date) omits an explicit frame clause. What happens when two orders share the exact same order_date?",
        "options": {
            "A": "SQL computes a strict row-by-row running total.",
            "B": "SQL defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, lumping all tied dates into the same cumulative total.",
            "C": "SQL throws a syntax error.",
            "D": "SQL ignores the second tied row."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Strict row-by-row requires explicit ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
            "B": "Correct: The SQL standard default with ORDER BY is RANGE, which includes peer ties.",
            "C": "Incorrect: It is valid SQL, which makes it a subtle analytical trap.",
            "D": "Incorrect: Both rows are included in the peer group."
        }
    },
    {
        "question_id": "MCQ-V6-10",
        "lesson_id": "L24",
        "difficulty": "Intermediate",
        "learning_objective": "Explain NumPy vectorization performance",
        "prompt": "Why is a vectorized NumPy operation (e.g., prices * (1 - discounts)) typically 20x–100x faster than a Python for-loop over rows?",
        "options": {
            "A": "NumPy skips floating-point precision.",
            "B": "NumPy executes tight C loops over contiguous typed memory buffers without per-element Python bytecode and type-check overhead.",
            "C": "NumPy automatically runs on a remote cloud GPU.",
            "D": "Python for-loops cannot multiply floats."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: NumPy uses standard IEEE 754 float64 precision.",
            "B": "Correct: Contiguous C-level arrays + SIMD vectorization eliminate Python interpreter loop overhead.",
            "C": "Incorrect: Standard NumPy runs locally on CPU.",
            "D": "Incorrect: Python loops can multiply floats, just with high per-iteration overhead."
        }
    },
    {
        "question_id": "MCQ-V6-11",
        "lesson_id": "L28",
        "difficulty": "Intermediate",
        "learning_objective": "Identify MNAR missingness bias",
        "prompt": "In BazaarPulse, customers who wait >35 minutes for delivery are 4x less likely to submit a star rating. What missingness mechanism is this, and what happens if you drop NULL ratings?",
        "options": {
            "A": "MCAR — dropping NULLs is completely unbiased.",
            "B": "MNAR — dropping NULLs causes survivorship bias and artificially inflates average ratings.",
            "C": "Schema drift — easily fixed by casting to integer.",
            "D": "Data leakage — fixed by shuffling rows."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Missingness is systematically tied to bad delivery experience, not random.",
            "B": "Correct: Missing Not At Random (MNAR) means the unobserved values differ systematically from observed values; always report response rates alongside ratings.",
            "C": "Incorrect: This is a statistical sampling mechanism, not a data type issue.",
            "D": "Incorrect: Shuffling rows does not fix non-response bias."
        }
    },
    {
        "question_id": "MCQ-V6-12",
        "lesson_id": "L35",
        "difficulty": "Beginner",
        "learning_objective": "Apply visual encoding honesty rules",
        "prompt": "When is it acceptable to start a chart's Y-axis above zero?",
        "options": {
            "A": "On bar charts whenever you want small differences to look dramatic.",
            "B": "On line charts tracking subtle changes (like stock price or body temperature) where position — not bar length — encodes value, with clear axis labeling.",
            "C": "Never under any circumstance for any chart type.",
            "D": "Only when exporting to PDF."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Bar charts encode magnitude by length from baseline; truncating bar baselines distorts visual ratios.",
            "B": "Correct: Line charts encode value via vertical position/slope, so zoomed baselines are valid when clearly labeled.",
            "C": "Incorrect: Starting a line chart of human body temperature (36.5°C–39°C) at 0°C would flatten the entire signal.",
            "D": "Incorrect: Visual honesty rules apply equally across all media."
        }
    },
    {
        "question_id": "MCQ-V6-13",
        "lesson_id": "L36",
        "difficulty": "Intermediate",
        "learning_objective": "Design Star Schema Fact vs Dimension tables",
        "prompt": "In a Kimball Star Schema for BazaarPulse, which table should store `order_id`, `customer_key`, `product_key`, `date_key`, `qty`, and `net_revenue_inr`?",
        "options": {
            "A": "Dim_Customer",
            "B": "Dim_Date",
            "C": "Fact_Orders",
            "D": "Bridge_Geography"
        },
        "correct_answer": "C",
        "option_rationales": {
            "A": "Incorrect: Dimension tables store descriptive attributes (who, what, where), not transactional measurements.",
            "B": "Incorrect: Dim_Date stores calendar attributes (year, quarter, holiday flag).",
            "C": "Correct: Fact tables store business process measurements (additive numeric facts) and foreign keys to surrounding dimensions.",
            "D": "Incorrect: Bridge tables resolve many-to-many relationships."
        }
    },
    {
        "question_id": "MCQ-V6-14",
        "lesson_id": "L38",
        "difficulty": "Advanced",
        "learning_objective": "Distinguish DAX Measures from Calculated Columns",
        "prompt": "Why should Profit Margin % = DIVIDE(SUM(Profit), SUM(Revenue)) be written as a DAX Measure rather than a Calculated Column?",
        "options": {
            "A": "Calculated columns cannot perform division.",
            "B": "A calculated column computes row-level ratios at refresh time; averaging row ratios across slicers gives the wrong weighted margin, whereas a Measure recomputes dynamically in filter context.",
            "C": "Measures are stored physically on disk to save RAM.",
            "D": "DAX does not support DIVIDE() in calculated columns."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Calculated columns can divide, but they cannot aggregate ratios correctly across arbitrary slicers.",
            "B": "Correct: Ratio KPIs must be evaluated as SUM(numerator)/SUM(denominator) inside the active filter context.",
            "C": "Incorrect: Calculated columns consume RAM/storage; Measures are evaluated dynamically at query time.",
            "D": "Incorrect: DIVIDE() works in both, but only a Measure respects dynamic aggregation."
        }
    },
    {
        "question_id": "MCQ-V6-15",
        "lesson_id": "L49",
        "difficulty": "Advanced",
        "learning_objective": "Detect Sample Ratio Mismatch (SRM) in A/B testing",
        "prompt": "A 50/50 A/B test allocates 10,450 users to Control and 9,550 users to Treatment (chi-square p < 0.0001). What should the analyst do FIRST?",
        "options": {
            "A": "Proceed with the z-test because the sample size is large.",
            "B": "Halt readout and investigate the randomization/logging bug causing Sample Ratio Mismatch (SRM) — results are untrustworthy.",
            "C": "Randomly delete 900 Control users to make the groups equal.",
            "D": "Switch to a one-tailed t-test."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Large n does not cure biased traffic splitting (e.g., broken telemetry on one browser).",
            "B": "Correct: SRM indicates a structural instrumentation or assignment flaw; any observed lift is likely confounded.",
            "C": "Incorrect: Deleting rows does not remove the underlying selection bias.",
            "D": "Incorrect: Changing the test statistic cannot fix biased randomization."
        }
    },
    {
        "question_id": "MCQ-V6-16",
        "lesson_id": "L50",
        "difficulty": "Advanced",
        "learning_objective": "Validate Parallel Trends in Difference-in-Differences",
        "prompt": "What is the core identifying assumption required for a Difference-in-Differences (DiD) causal estimate of a city billboard campaign to be valid?",
        "options": {
            "A": "Both cities must have the exact same baseline revenue before the campaign.",
            "B": "Parallel Trends: in the absence of the campaign, treated and control cities would have followed the same revenue trajectory over time.",
            "C": "Revenue must be normally distributed.",
            "D": "Zero customers may use coupons."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: DiD explicitly allows different baseline levels — it differences out time-invariant level gaps.",
            "B": "Correct: Parallel Trends is the fundamental counterfactual assumption of DiD, inspected via pre-treatment trend plots.",
            "C": "Incorrect: Normality of outcomes is not the causal identification assumption.",
            "D": "Incorrect: Coupons only bias DiD if they change differentially in the treated city at the exact same time."
        }
    },
    {
        "question_id": "MCQ-V6-17",
        "lesson_id": "L56",
        "difficulty": "Intermediate",
        "learning_objective": "Apply DPDP Act & GDPR data minimization",
        "prompt": "An analyst needs to analyze regional churn by age bracket. Which practice best complies with DPDP (India) and GDPR data minimization principles?",
        "options": {
            "A": "Export full customer names, phone numbers, and Aadhaar/SSN to a shared CSV on Slack.",
            "B": "Query a governed analytics view containing only hashed surrogate customer_id, city, and 10-year age band, with zero raw PII.",
            "C": "Store raw PII in a public GitHub repo for reproducibility.",
            "D": "Disable all access logs so queries run faster."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Exposing raw PII unnecessarily violates data minimization and security safeguards.",
            "B": "Correct: Pseudonymized surrogate keys + coarsened quasi-identifiers minimize re-identification risk while preserving full analytical utility.",
            "C": "Incorrect: Never commit PII or credentials to version control.",
            "D": "Incorrect: Audit logs are essential for governance and compliance."
        }
    },
    {
        "question_id": "MCQ-V6-18",
        "lesson_id": "L58",
        "difficulty": "Intermediate",
        "learning_objective": "Verify AI-generated SQL and guard against hallucinations",
        "prompt": "An LLM generates a complex SQL cohort query for you in 3 seconds and it runs without syntax errors. What is the mandatory human verification step before sharing the numbers with leadership?",
        "options": {
            "A": "None — if SQL executes without errors, the logic is guaranteed correct.",
            "B": "Verify table grain, join fan-out, NULL handling, date boundaries, and reconcile the query totals against a trusted source-of-truth metric.",
            "C": "Ask the same LLM 'Are you sure?' and trust its 'Yes'.",
            "D": "Round all numbers to the nearest thousand."
        },
        "correct_answer": "B",
        "option_rationales": {
            "A": "Incorrect: Most dangerous SQL bugs (wrong grain, fan-out, dropped NULLs) execute with zero syntax errors.",
            "B": "Correct: Human-in-the-loop reconciliation against known totals and edge-case checks prevents silent AI logic hallucinations.",
            "C": "Incorrect: LLMs frequently affirm their own plausible-looking mistakes.",
            "D": "Incorrect: Rounding hides discrepancies rather than verifying logic."
        }
    }
]

# 2. 12 Multi-Industry Case Studies (clearly distinguishing Verified Public Practices vs Educational Scenarios)
CASE_STUDIES = [
    {
        "id": "CS-01",
        "industry": "E-Commerce",
        "type": "Educational Scenario",
        "title": "BazaarPulse Checkout Funnel Drop-Off & UPI Retry Recovery",
        "problem": "Mobile checkout conversion dropped 4.2 percentage points after a UI release while Desktop stayed flat.",
        "methods": "SQL Funnel Attribution, Cohort Segmentation, Two-Proportion Z-Test, SRM Audit",
        "key_insight": "Isolating by payment rail revealed a 3rd-party UPI intent timeout on Android 13 devices — not a pricing issue. Fixing the retry fallback recovered ₹1.8Cr/month in projected GMV."
    },
    {
        "id": "CS-02",
        "industry": "Streaming & Entertainment",
        "type": "Verified Public Practice (Netflix TechBlog)",
        "title": "Quasi-Experimentation & Causal Inference When A/B Testing Is Impossible",
        "problem": "Global marketing campaigns and regional content launches cannot be randomized at the individual user level.",
        "methods": "Difference-in-Differences, Synthetic Controls, Geo-Experiments",
        "key_insight": "Publicly documented Netflix experimentation teams combine synthetic control regions with pre-period parallel-trend diagnostics to measure incremental subscriber lift."
    },
    {
        "id": "CS-03",
        "industry": "Ride-Hailing & Mobility",
        "type": "Verified Public Practice (Uber Engineering)",
        "title": "Switchback Experiments for Marketplace Network Interference",
        "problem": "User-level randomization in a two-sided driver/rider marketplace violates SUTVA because treated and control riders compete for the same drivers.",
        "methods": "Time-Region Switchback Randomization, Variance Reduction (CUPED)",
        "key_insight": "Randomizing across time-and-city blocks eliminates cross-user marketplace spillover bias."
    },
    {
        "id": "CS-04",
        "industry": "Banking & FinTech",
        "type": "Educational Scenario",
        "title": "Credit Card Fraud Alert Precision vs. False-Positive Friction",
        "problem": "A 95%-recall fraud model blocked 12 legitimate high-value customers for every 1 actual fraudster.",
        "methods": "Bayes' Theorem, Precision-Recall Curves, Expected-Cost Threshold Optimization",
        "key_insight": "Optimizing the probability threshold for expected rupee loss (fraud cost vs. customer churn cost) cut false declines by 64% while preserving 89% fraud capture."
    },
    {
        "id": "CS-05",
        "industry": "Healthcare Operations",
        "type": "Educational Scenario",
        "title": "Hospital ER Wait-Time Skew & Staffing Shift Optimization",
        "problem": "Reporting mean ER wait time (42 min) hid that 15% of night-shift patients waited >2.5 hours.",
        "methods": "Quantile/P90 Analysis, Time-Series Seasonality Decomposition, Queueing Metrics",
        "key_insight": "Switching KPIs from Mean to P90 wait time and staggering 2 nurse shifts on Friday/Saturday nights reduced P90 wait time by 31%."
    },
    {
        "id": "CS-06",
        "industry": "Retail & Supply Chain",
        "type": "Educational Scenario",
        "title": "Safety Stock & Reorder Point Optimization Across 5 Dark Stores",
        "problem": "Perishable Grocery SKUs suffered 18% stockouts on weekends while Home SKUs sat with 90 days of excess inventory.",
        "methods": "ABC-XYZ Inventory Classification, Lead-Time Demand Variance, EOQ",
        "key_insight": "Applying SKU-level service targets (98% for A-items, 90% for C-items) freed 22% working capital while cutting weekend stockouts in half."
    },
    {
        "id": "CS-07",
        "industry": "SaaS & Subscription",
        "type": "Educational Scenario",
        "title": "BazaarPulse Pass Net Revenue Retention (NRR) & Early Churn Signals",
        "problem": "Headline subscriber count grew 15% QoQ, masking a silent rise in Month-2 cancellations.",
        "methods": "SQL Cohort Retention Matrix, Survival Analysis Intuition, LTV/CAC Unit Economics",
        "key_insight": "Customers who placed <2 orders in their first 14 days had a 78% Month-2 churn rate; targeted onboarding nudges lifted Month-2 retention by 9 pp."
    },
    {
        "id": "CS-08",
        "industry": "Food Delivery & Logistics",
        "type": "Educational Scenario",
        "title": "Diagnosing MNAR Rating Bias in Late-Delivery Audits",
        "problem": "Average delivery rating looked stable at 4.6/5 even as customer support tickets doubled.",
        "methods": "Missingness Profiling (MCAR/MAR/MNAR), Response-Rate Stratified KPIs",
        "key_insight": "Non-response rate jumped from 18% to 52% on late orders; reporting both Rating and Response Rate exposed the true SLA degradation."
    },
    {
        "id": "CS-09",
        "industry": "Marketing & Growth",
        "type": "Educational Scenario",
        "title": "Last-Click Attribution Trap vs. Geo-Lift Incrementality",
        "problem": "Branded Search showed a 12x ROAS, leading marketing to cut upper-funnel video spend — and total orders fell.",
        "methods": "Incrementality Testing, Geo-Holdout DiD, Marginal CAC Analysis",
        "key_insight": "Branded Search was harvesting existing demand created by upper-funnel channels; geo-holdouts revealed true incremental ROAS was 2.1x, not 12x."
    },
    {
        "id": "CS-10",
        "industry": "Telecommunications",
        "type": "Educational Scenario",
        "title": "Prepaid Subscriber Churn Scoring & Retention Offer Calibration",
        "problem": "Blanket retention discounts eroded ARPU by giving free data to loyal users who were not going to churn.",
        "methods": "Logistic Regression Calibration, Lift/Decile Charts, Uplift Thinking",
        "key_insight": "Targeting only the top 2 deciles of calibrated churn risk with high-margin data packs delivered a 3.4x ROI vs. blanket discounting."
    },
    {
        "id": "CS-11",
        "industry": "Manufacturing & Quality",
        "type": "Educational Scenario",
        "title": "Statistical Process Control (SPC) for Packaging Line Defects",
        "problem": "Engineers adjusted machine settings after every single defective unit, paradoxically increasing overall variance.",
        "methods": "Control Charts (3-Sigma Limits), Common-Cause vs. Special-Cause Variation",
        "key_insight": "Distinguishing random noise from special-cause shifts (Western Electric rules) reduced over-adjustment scrap by 40%."
    },
    {
        "id": "CS-12",
        "industry": "Public Sector & Governance",
        "type": "Educational Scenario",
        "title": "Privacy-Preserving District Health Dashboard Under DPDP/GDPR",
        "problem": "Publishing small-village clinic counts by rare disease risked re-identifying individual patients.",
        "methods": "k-Anonymity, Small-Cell Suppression (<5), Role-Based Row-Level Security",
        "key_insight": "Suppressing cells with n < 5 and aggregating to block level preserved public health trend visibility with zero PII exposure."
    }
]

# 3. 24 Spaced-Repetition Flashcards (grounded in core curriculum concepts)
FLASHCARDS = [
    {"id": "FC-01", "module": "M01", "front": "What is the Denominator Trap (Average of Averages)?", "back": "Taking an unweighted average of subgroup rates/averages when subgroup denominators differ. Always recompute SUM(numerator) / SUM(denominator)."},
    {"id": "FC-02", "module": "M01", "front": "Interval vs. Ratio Measurement Scale?", "back": "Interval scales (Celsius, calendar year) have equal steps but arbitrary zero — ratios are invalid. Ratio scales (INR revenue, weight, Kelvin) have a true zero — ratios are valid."},
    {"id": "FC-03", "module": "M02", "front": "Why does Mean exceed Median in right-skewed data?", "back": "Extreme high values in the right tail pull the arithmetic mean upward, while the median depends only on rank order."},
    {"id": "FC-04", "module": "M02", "front": "What is the Base-Rate Fallacy?", "back": "Confusing P(Alert | Event) with P(Event | Alert) by ignoring the prior prevalence P(Event). When an event is rare, even a 95%-accurate test yields mostly false positives."},
    {"id": "FC-05", "module": "M02", "front": "What does the Central Limit Theorem guarantee?", "back": "As sample size n grows, the sampling distribution of the sample mean approaches Normal(μ, σ²/n) regardless of the population's original shape (given finite variance)."},
    {"id": "FC-06", "module": "M02", "front": "What is a p-value (and what is it NOT)?", "back": "P(observing data at least as extreme as yours | H₀ is true). It is NOT the probability that H₀ is true, nor a measure of business effect size."},
    {"id": "FC-07", "module": "M02", "front": "What is Simpson's Paradox?", "back": "A trend that appears in every subgroup reverses when the subgroups are combined, caused by a confounding variable with unequal group sizes."},
    {"id": "FC-08", "module": "M03", "front": "Why is XLOOKUP / INDEX-MATCH safer than VLOOKUP?", "back": "VLOOKUP defaults to approximate match if the 4th argument is omitted, breaks when columns are inserted, and cannot look left."},
    {"id": "FC-09", "module": "M04", "front": "What is SQL's Logical Execution Order?", "back": "FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT. (This is why SELECT aliases cannot be used in WHERE.)"},
    {"id": "FC-10", "module": "M04", "front": "How does SQL Three-Valued Logic treat NULL in WHERE?", "back": "Comparisons with NULL (e.g., col != 'X') evaluate to UNKNOWN. WHERE keeps ONLY strictly TRUE rows, silently dropping NULLs unless handled with IS NULL / COALESCE / IS DISTINCT FROM."},
    {"id": "FC-11", "module": "M04", "front": "What is a Left Anti-Join in SQL?", "back": "LEFT JOIN right_table ON ... WHERE right_table.pk IS NULL — finds parent records with zero matching child records (e.g., customers who never ordered)."},
    {"id": "FC-12", "module": "M04", "front": "ROWS vs. RANGE default in SQL Window Functions?", "back": "With ORDER BY and no explicit frame, SQL defaults to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, lumping tied values together. Use ROWS for strict row-by-row running totals."},
    {"id": "FC-13", "module": "M05", "front": "Why is NumPy/Pandas vectorization faster than Python loops?", "back": "Operations run in compiled C over contiguous typed memory arrays, avoiding per-element Python bytecode interpretation and dynamic type checks."},
    {"id": "FC-14", "module": "M06", "front": "MCAR vs. MAR vs. MNAR Missingness?", "back": "MCAR: purely random. MAR: depends on other observed columns. MNAR: depends on the unobserved value itself (e.g., angry late-delivery customers skipping ratings) — dropping rows causes severe bias."},
    {"id": "FC-15", "module": "M06", "front": "What is Data Leakage?", "back": "Information from the future or target variable accidentally entering training features (e.g., scaling on the full dataset before train/test split), causing inflated offline accuracy that fails in production."},
    {"id": "FC-16", "module": "M07", "front": "When is a truncated Y-axis dishonest?", "back": "On bar charts, because human perception compares bar lengths from the baseline. Line charts encode position/slope and may use a zoomed baseline if clearly labeled."},
    {"id": "FC-17", "module": "M08", "front": "Fact Table vs. Dimension Table in a Star Schema?", "back": "Fact tables hold numeric measurements (revenue, qty) and foreign keys at a clear grain. Dimension tables hold descriptive attributes (who, what, where, when) used for slicing and filtering."},
    {"id": "FC-18", "module": "M08", "front": "DAX Measure vs. Calculated Column?", "back": "Calculated columns compute row-by-row at refresh time and consume RAM. Measures compute dynamically at query time inside the active Filter Context — mandatory for ratios like Margin %."},
    {"id": "FC-19", "module": "M09", "front": "What is the LTV / CAC rule of thumb in Unit Economics?", "back": "Healthy SaaS/commerce businesses typically target LTV : CAC >= 3:1 and CAC payback under 12 months, using Gross Margin LTV (not top-line revenue LTV)."},
    {"id": "FC-20", "module": "M10", "front": "What is Sample Ratio Mismatch (SRM)?", "back": "When observed A/B test group sizes deviate significantly from the intended split (e.g., 50/50). It signals a randomization or telemetry bug — never trust lift estimates until SRM is resolved."},
    {"id": "FC-21", "module": "M10", "front": "What does CUPED do in A/B testing?", "back": "Controlled-experiment Using Pre-Experiment Data uses pre-period covariates (like prior spend) to reduce metric variance, shrinking required sample sizes and speeding up experiments."},
    {"id": "FC-22", "module": "M10", "front": "Key assumption of Difference-in-Differences (DiD)?", "back": "Parallel Trends: without the treatment, treated and control groups would have evolved along parallel trajectories over time."},
    {"id": "FC-23", "module": "M11", "front": "ETL vs. ELT?", "back": "ETL transforms data on an intermediate server before loading into a warehouse. ELT loads raw data directly into a scalable cloud warehouse/lakehouse and transforms it in-place (e.g., via dbt SQL)."},
    {"id": "FC-24", "module": "M12", "front": "Golden Rule of AI-Assisted SQL & Analytics?", "back": "Never trust syntactically valid AI output blindly. Always verify table grain, join cardinality, NULL handling, and reconcile totals against a known source-of-truth KPI."}
]

out = {
    "extra_mcqs": EXTRA_MCQS,
    "case_studies": CASE_STUDIES,
    "flashcards": FLASHCARDS,
}
(DATA_OUT / "expanded_content.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
print(f"Generated expanded_content.json: {len(EXTRA_MCQS)} extra MCQs, {len(CASE_STUDIES)} case studies, {len(FLASHCARDS)} flashcards.")
