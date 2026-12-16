#!/usr/bin/env python3
"""Build V14: Character Bible, Visual Analogies, Comic/Doodle Storyboards, Interactive Lab Specs & Vector SVG Asset."""
import json
from pathlib import Path

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")

# --- 1. Character Bible & Visual Language ---
CHAR_MD = """# Data Analytics Universe — Character Bible, Visual Language & Story Arcs (V14)

## 1. Visual Design Tokens (Light & Dark Mode Compatible, WCAG AA+)
| Semantic Role | Light Mode Hex | Dark Mode Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Brand / Transformation** | `#0EA5E9` (Sky 500) | `#38BDF8` (Sky 400) | SQL joins, Python transforms, interactive controls, focal highlights |
| **Deep Brand Anchor** | `#0284C7` (Sky 600) | `#0F172A` (Slate 900) | Headers, primary buttons, dark canvas surface |
| **Raw / Uncleaned Data** | `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | Raw CSV tables, context bars, baseline series |
| **Verified Result / Ground Truth** | `#10B981` (Emerald 500) | `#34D399` (Emerald 400) | Passed reconciliation checks, verified outputs, SLA met |
| **Warning / Trap / Bias Alert** | `#F59E0B` (Amber 500) / `#EF4444` (Red 500) | `#FBBF24` / `#F87171` | Denominator traps, NULL exclusions, SRM halts, truncated axes |

## 2. Recurring Cast (Fictional Company: BazaarPulse Commerce)
1. **Mira Nair (Junior Data Analyst):** Curious, sharp, methodical. Starts in `M01` making relatable beginner mistakes (averaging PIN codes, forgetting `$` anchors, falling into `NULL !=` traps) and grows into a confident senior analyst by `M12`. Visual cue: sky-blue notebook & glasses.
2. **Arjun Mehta (Principal Analytics Mentor):** Calm, Socratic, insists on checking denominators, table grain, and causal DAGs before writing code. Visual cue: whiteboard marker & coffee mug.
3. **Tara Kapoor (VP of Growth & Commercial Operations):** Fast-moving, sharp executive stakeholder who brings realistic urgent, ambiguous briefs ("Pull Q3 churn before the 6 PM investor call!"). Visual cue: blazer & tablet dashboard.
4. **Dev Sharma (Senior Data Engineer):** Pragmatic guardian of schemas, idempotent pipelines, Parquet storage, and PII security. Visual cue: hoodie & server-rack badge.
5. **Pixel (Stick-Figure Data Doodle Mascot):** Expressive minimalist stick figure with a tiny magnifying glass who pops into margins to point out `NULL` traps, truncated Y-axes, and `#SPILL!` collisions.

## 3. Cross-Chapter Narrative Arc
- **Act I (`M01–M03`, Onboarding):** Mira joins BazaarPulse, fixes her first denominator & spreadsheet errors, and builds a reconciled Excel hub scorecard.
- **Act II (`M04–M07`, Technical Mastery):** Mira moves into PostgreSQL/SQLite cohorts, Python vectorization, messy Q3 webhook cleanup (saving ₹100.9k of B2B revenue from accidental deletion!), and honest executive charts.
- **Act III (`M08–M10`, Strategic Impact):** Mira architects the certified Star Schema dashboard with Dynamic RLS, rescues Express Fleet from a Simpson's Paradox shutdown, catches a severe checkout A/B SRM bug, and quantifies Pune's billboard lift via Difference-in-Differences.
- **Act IV (`M11–M12`, Senior Leadership):** Mira partners with Dev on dbt data contracts, blocks an unsafe PII upload to an external AI tool, and leads BazaarPulse's QBR.
"""
(ROOT / "characters/character_bible_and_story_arcs.md").write_text(CHAR_MD.strip() + "\n", encoding="utf-8")

# --- 2. Visual Analogies Catalog (with Explicit Breakdown Limits) ---
ANALOGIES_MD = """# Visual Analogies & Breakdown Limits Catalog (V14)

Every analogy accelerates intuition first, then explicitly states **where it breaks down** so learners never build fragile mental models.

| ID | Module | Concept | Core Visual Analogy | Where the Analogy Breaks Down |
| :--- | :--- | :--- | :--- | :--- |
| `AN-01` | `M01` | Measurement Scales | Jersey numbers (Nominal), race ranks 1st/2nd/3rd (Ordinal), calendar years (Interval), race times in seconds (Ratio) | Engineered indices like credit scores (300–900) sit between ordinal and interval |
| `AN-02` | `M01` | Weighted Averages | Mixing 10L of 92°C water with 1L of 70°C water yields 90°C, not 81°C | Nonlinear compounding rates (e.g., viral K-factors) do not mix linearly like water |
| `AN-03` | `M02` | Base-Rate Fallacy | Metal detector beeping on 90% of 10 needles and 5% of 1,000 straws — most beeps are still straw | Dependent/correlated tests do not multiply likelihood ratios independently |
| `AN-04` | `M02` | Confidence Intervals | Ring-toss onto a fixed peg in the ground: the throwing method captures the peg 95% of tosses | CIs measure sampling noise only — zero protection against measurement or coverage bias |
| `AN-05` | `M03` | Dynamic Array `#SPILL!` | Pouring water from one faucet (`F2`) into an ice tray; any object sitting in a slot blocks the flow | Unlike water, Excel Tables (`Ctrl+T`) rigidly forbid spilling even into empty columns |
| `AN-06` | `M04` | SQL `NULL` 3-Valued Logic | Asking if the hidden number inside a sealed envelope equals 10 → strictly Unknown | `GROUP BY` and `DISTINCT` break the envelope rule by grouping all `NULL`s into one bucket |
| `AN-07` | `M04` | Composite B-Tree Index | Phonebook sorted by `(Last_Name, First_Name)`: instant for Last Name, useless for First Name alone | Columnar cloud warehouses use partition pruning & zone maps instead of B-trees |
| `AN-08` | `M05` | NumPy Vectorization | Forklift moving an entire pallet of identical bricks at once vs. wheelbarrow moving one brick per trip | Intermediate vectorized expressions allocate full temporary RAM arrays |
| `AN-09` | `M06` | Legitimate Outliers | Fire department deleting the biggest wildfire of the year so "average fire size" looks tidy | In OLS regression, one extreme leverage point can genuinely rotate the slope — model separately |
| `AN-10` | `M08` | DAX Filter Context | Stack of colored glass lenses over a database; `CALCULATE` swaps or removes lenses on the fly | Nested iterators (`SUMX`) trigger context transitions that can cause severe query latency |
| `AN-11` | `M10` | CUPED Variance Reduction | Measuring each runner's improvement vs. last month's personal time instead of raw finish times | Cannot reduce variance for brand-new users with zero pre-experiment history |
| `AN-12` | `M12` | Prompt Injection | The SQL Injection (`'; DROP TABLE`) of the AI era: untrusted text escapes its box to act as instructions | Unlike deterministic SQL parameterized queries, LLM defenses require layered schema/permission isolation |
"""
(ROOT / "analogies/visual_analogies_catalog.md").write_text(ANALOGIES_MD.strip() + "\n", encoding="utf-8")

# --- 3. Comic & Doodle Storyboards (JSON + Markdown) ---
STORYBOARDS = [
    {
        "storyboard_id": "SB-01", "lesson_id": "M01-C03-L03",
        "scene": "BazaarPulse War Room Whiteboard",
        "characters": ["Mira", "Arjun", "Pixel"],
        "dialogue": "Mira: 'Mumbai is 92% and Pune is 70%, so average is 81%!' Arjun: 'Check the denominators, Mira—Mumbai has 10x more orders!' Pixel holds up a giant 10,000-weight vs 1,000-weight balance scale.",
        "data_state": "Mumbai: 9,200/10,000 (92%) | Pune: 700/1,000 (70%) -> Combined: 9,900/11,000 = 90.0%",
        "visual_focus": "Asymmetric balance beam tipping heavily toward Mumbai's 10,000 order volume.",
        "caption": "Never average percentages across unequal denominators—sum numerators and denominators first.",
        "alt_text": "Three-panel stick-figure comic showing Mira averaging 92% and 70% to 81%, Arjun pointing to order volumes, and Pixel balancing a 10,000-order weight against a 1,000-order weight to reveal the true 90.0% rate."
    },
    {
        "storyboard_id": "SB-02", "lesson_id": "M02-C11-L11",
        "scene": "Ops Review Desk During Monsoon Rain",
        "characters": ["Tara", "Mira", "Pixel"],
        "dialogue": "Tara: 'Express is 67% vs Standard 78%—shut Express down!' Mira flips a transparency sheet splitting Clear vs Heavy Rain. Pixel points at two green checkmarks: 'Express wins in BOTH!'",
        "data_state": "Clear: Express 95% > Standard 90% | Rain: Express 60% > Standard 55% | Overall: 67% < 78.3%",
        "visual_focus": "Layered rain-cloud overlay revealing 80% of Express orders occurred during heavy rain.",
        "caption": "Simpson's Paradox: A confounder with unequal group sizes can reverse overall rankings.",
        "alt_text": "Comic storyboard where Tara sees Express trailing overall at 67% vs 78%, then Mira stratifies by Clear and Heavy Rain weather to prove Express outperforms Standard by 5 percentage points in both strata."
    },
    {
        "storyboard_id": "SB-03", "lesson_id": "M04-C18-L18",
        "scene": "SQL Query Terminal with Pixel Holding a Sealed Envelope",
        "characters": ["Mira", "Pixel"],
        "dialogue": "Mira: 'WHERE coupon_code != WELCOME10 returned only 1 row instead of 5!' Pixel taps a sealed envelope labeled NULL: 'You asked if Unknown != WELCOME10. SQL answered UNKNOWN—and WHERE only keeps TRUE!'",
        "data_state": "8 orders: 3 WELCOME10, 1 SAVE5, 4 NULL -> naive != returns 1; COALESCE returns 5.",
        "visual_focus": "Three-door gate labeled TRUE (open), FALSE (locked), UNKNOWN (locked).",
        "caption": "SQL Three-Valued Logic drops NULL rows on != comparisons unless handled with COALESCE or IS DISTINCT FROM.",
        "alt_text": "Stick-figure doodle showing Pixel at a SQL WHERE gate where only TRUE passes through while FALSE and UNKNOWN (from NULL != WELCOME10) are blocked."
    },
    {
        "storyboard_id": "SB-04", "lesson_id": "M06-C30-L30",
        "scene": "Cleaning Pipeline Audit Screen",
        "characters": ["Mira", "Dev", "Pixel"],
        "dialogue": "Pixel grabs a giant eraser hovering over two ₹50,000 rows: 'IQR says delete these outliers!' Dev shouts 'WAIT! Those are verified B2B Corporate pantry invoices—flag them, don't erase ₹100,900 of revenue!'",
        "data_state": "497 clean orders: 495 B2C (median ~₹550) + 2 B2B_Corporate (₹48,500 & ₹52,400).",
        "visual_focus": "Emerald 'RETAIN & FLAG: B2B_Corporate' stamp replacing a red trash can icon.",
        "caption": "An outlier is an investigation trigger, never an automatic delete command.",
        "alt_text": "Comic panel showing Pixel stopping an automated IQR delete script from erasing two legitimate ₹50,000 B2B bulk orders and stamping them with a B2B_Corporate segment flag instead."
    },
    {
        "storyboard_id": "SB-05", "lesson_id": "M07-C35-L35",
        "scene": "Boardroom Projector Showing Before/After Bar Charts",
        "characters": ["Tara", "Mira", "Pixel"],
        "dialogue": "Tara gasps at a truncated chart (88.5%–93%): 'Pune collapsed!' Mira clicks Next Slide to the 0%-baseline chart: 'Actually Pune is 89.6%—just 0.4 pp shy of target.' Pixel adds a ruler starting cleanly at 0.",
        "data_state": "Mumbai 92.4%, Bengaluru 91.8%, Delhi-NCR 90.9%, Hyderabad 90.2%, Pune 89.6%.",
        "visual_focus": "Split-screen comparison matching visualization/charts/fig1_before_after_truncated_axis.png.",
        "caption": "Bar charts encode length—always anchor bar baselines at zero.",
        "alt_text": "Storyboard contrasting a panic-inducing truncated bar chart with an honest zero-baseline horizontal bar chart showing Pune only 0.4 percentage points below the 90% SLA target."
    },
    {
        "storyboard_id": "SB-06", "lesson_id": "M10-C49-L49",
        "scene": "Experimentation Review Dashboard",
        "characters": ["Arjun", "Mira", "Pixel"],
        "dialogue": "Mira: 'Treatment won +2.4% with p = 0.002—ready to ship?' Arjun points to the top counter: '51,800 vs 48,200 on a 50/50 split!' Pixel slams a red SRM HALT lever.",
        "data_state": "Control n=51,800, Treatment n=48,200 -> chi2=129.6, p<1e-29 (Severe SRM).",
        "visual_focus": "Flashing Amber/Red SRM Gate blocking the 'Ship to 100%' button.",
        "caption": "Always clear the Sample Ratio Mismatch gate before trusting any A/B test p-value.",
        "alt_text": "Comic showing Arjun halting a checkout launch after spotting a 51,800 vs 48,200 Sample Ratio Mismatch despite a 0.002 p-value."
    }
]
(ROOT / "storyboards/comic_and_doodle_storyboards.json").write_text(json.dumps(STORYBOARDS, indent=2), encoding="utf-8")

sb_md = ["# Visual Storyboards — Comic & Stick-Figure Scripts (V14)", ""]
for sb in STORYBOARDS:
    sb_md.extend([
        f"## {sb['storyboard_id']} (`{sb['lesson_id']}`) — {sb['scene']}",
        f"- **Characters:** {', '.join(sb['characters'])}",
        f"- **Dialogue:** {sb['dialogue']}",
        f"- **Data State:** `{sb['data_state']}`",
        f"- **Visual Focus:** {sb['visual_focus']}",
        f"- **Caption:** *{sb['caption']}*",
        f"- **Alt Text:** {sb['alt_text']}",
        ""
    ])
(ROOT / "storyboards/comic_and_doodle_storyboards.md").write_text("\n".join(sb_md), encoding="utf-8")

# --- 4. Interactive Laboratory Specifications (8 Detailed Specs) ---
LABS = [
    {
        "lab_id": "LAB-01", "lesson_id": "M04-C19-L19", "title": "SQL Join, Anti-Join & Fan-Out Animator",
        "controls": [
            {"id": "join_type", "type": "select", "options": ["INNER", "LEFT", "FULL OUTER", "LEFT ANTI-JOIN", "CROSS"]},
            {"id": "duplicate_right_key", "type": "toggle", "default": False, "label": "Inject Duplicate Right Key (Simulate Fan-Out)"},
            {"id": "where_right_filter", "type": "toggle", "default": False, "label": "Move Right Filter to WHERE (Break LEFT JOIN)"}
        ],
        "state_model": {"left_rows": 5, "right_rows": 8, "matched_pairs": "computed", "output_row_count": "int", "sum_revenue_inflated": "float"},
        "formulas": {"fan_out_multiplier": "output_rows / left_rows", "anti_join_mask": "right.pk IS NULL"},
        "sample_inputs": {"customers": "5 rows (Customer 5 has 0 orders)", "orders": "8 rows"},
        "expected_behavior": "Animates colored connector lines from matching keys; highlights Kabir Das (Customer 5) in emerald during LEFT ANTI-JOIN; flashes amber warning banner when duplicate_right_key inflates SUM(revenue).",
        "edge_cases": ["NULL join keys never match NULL on the opposite side", "Empty right table returns 0 rows for INNER and all left rows with NULLs for LEFT"],
        "accessibility_spec": "Full keyboard tab navigation across controls; aria-live='polite' announces exact output row count and revenue delta on every toggle; high-contrast SVG lines paired with dashed/solid strokes.",
        "mobile_layout": "Vertical stacked layout: Controls accordion top, compact 2-column key-match cards middle, scrollable output table bottom."
    },
    {
        "lab_id": "LAB-02", "lesson_id": "M02-C09-L09", "title": "Central Limit Theorem & Sampling Distribution Simulator",
        "controls": [
            {"id": "pop_dist", "type": "select", "options": ["Exponential (Skewed)", "Uniform", "Bimodal"]},
            {"id": "sample_size_n", "type": "slider", "min": 2, "max": 200, "step": 2, "default": 50},
            {"id": "num_draws", "type": "slider", "min": 100, "max": 10000, "step": 100, "default": 2000}
        ],
        "state_model": {"population_mean": "float", "population_sd": "float", "empirical_means": "float[]", "empirical_se": "float", "theoretical_se": "float"},
        "formulas": {"theoretical_se": "sigma / sqrt(n)"},
        "sample_inputs": {"pop_dist": "Exponential (mean=20, sd=20)", "sample_size_n": 50, "num_draws": 10000},
        "expected_behavior": "Displays parent skewed histogram on top and sampling distribution of sample means below with overlaid Normal curve; shows empirical SE (~2.83) converging to theoretical 20/sqrt(50)=2.828.",
        "edge_cases": ["n=2 keeps strong right skew", "n>=30 turns Exponential sampling means visibly bell-shaped"],
        "accessibility_spec": "Numeric readout table synced with sliders via aria-live; keyboard arrow keys step sliders; screen-reader summary compares empirical vs theoretical SE.",
        "mobile_layout": "Single-column stacked charts (parent 180px height, sampling dist 220px height) with sticky bottom slider drawer."
    },
    {
        "lab_id": "LAB-03", "lesson_id": "M06-C30-L30", "title": "Outlier Leverage & Mean vs. Median Interactive Experiment",
        "controls": [
            {"id": "outlier_value", "type": "slider", "min": 20, "max": 200, "step": 5, "default": 95, "label": "10th Delivery Time (min)"},
            {"id": "exclude_outlier", "type": "toggle", "default": False, "label": "Drop vs Flag Outlier"}
        ],
        "state_model": {"points": "float[10]", "mean": "float", "median": "float", "sd": "float", "iqr": "float", "upper_tukey_fence": "float"},
        "formulas": {"upper_tukey_fence": "Q3 + 1.5 * (Q3 - Q1)"},
        "sample_inputs": {"base_9_points": [14, 16, 17, 18, 18, 19, 20, 21, 22], "outlier_value": 95},
        "expected_behavior": "Dragging the 10th point rightward pulls the crimson dashed Mean line dramatically (18.3 -> 26.0 min) while the dark solid Median line stays locked at 18.5 min.",
        "edge_cases": ["Outlier dragged inside Tukey fence turns marker from Amber warning to Sky-Blue normal"],
        "accessibility_spec": "Slider keyboard-accessible with numeric input fallback; live table displays Mean, Median, SD, IQR simultaneously.",
        "mobile_layout": "Interactive dot-strip plot on top, touch-friendly slider and 2x2 KPI grid below."
    },
    {
        "lab_id": "LAB-04", "lesson_id": "M03-C12-L12", "title": "Spreadsheet Formula & $ Reference Drag-Fill Tracer",
        "controls": [
            {"id": "formula_mode", "type": "select", "options": ["=C2*F1 (Relative - Broken)", "=C2*$F$1 (Absolute - Fixed)", "=$A2*(1-B$1) (Mixed 2D Grid)"]},
            {"id": "drag_rows", "type": "slider", "min": 1, "max": 5, "default": 4}
        ],
        "state_model": {"active_cell": "string", "evaluated_formula": "string", "precedent_cells": "string[]", "error_flag": "bool"},
        "formulas": {"cell_eval": "Standard Excel reference translation on row/col offset"},
        "sample_inputs": {"F1": 0.12, "C2:C5": [1000, 1500, 800, 2000]},
        "expected_behavior": "Highlights precedent cells in Sky-Blue boxes as learner drags down rows; flashes red #VALUE! or ₹0 warning when F1 shifts unanchored to F2/F3.",
        "edge_cases": ["Dragging mixed reference across both rows and columns preserves locked axis only"],
        "accessibility_spec": "ARIA grid role with cell coordinates announced; precedent relationships listed in accessible caption.",
        "mobile_layout": "Compact 4-column interactive grid with formula bar pinned above."
    },
    {
        "lab_id": "LAB-05", "lesson_id": "M10-C46-L46", "title": "OLS Regression Residuals & Heteroscedasticity Lab",
        "controls": [
            {"id": "noise_pattern", "type": "select", "options": ["Homoscedastic (Clean)", "Funnel Heteroscedastic", "Nonlinear Quadratic"]},
            {"id": "add_leverage_point", "type": "toggle", "default": False},
            {"id": "use_hc3_se", "type": "toggle", "default": False}
        ],
        "state_model": {"slope": "float", "intercept": "float", "r2": "float", "rmse": "float", "classic_se": "float", "hc3_se": "float"},
        "formulas": {"ols_slope": "cov(x,y)/var(x)", "residual": "y_i - (b0 + b1*x_i)"},
        "sample_inputs": {"n": 50, "true_model": "10 + 2.8*km + eps"},
        "expected_behavior": "Side-by-side Scatter+Fit and Residuals-vs-Fitted plots update live; toggling leverage point rotates OLS line visually; toggling HC3 corrects understated standard errors.",
        "edge_cases": ["High R^2 with clear U-shaped residual curve demonstrates why R^2 alone misses nonlinearity"],
        "accessibility_spec": "Tabular summary of slope, SE, p-value, R^2, RMSE updated via aria-live; distinct point shapes for leverage outlier.",
        "mobile_layout": "Tabbed switch between Fit Plot and Residual Plot above metric cards."
    },
    {
        "lab_id": "LAB-06", "lesson_id": "M10-C49-L49", "title": "A/B Test Power, Peeking Inflation & SRM Simulator",
        "controls": [
            {"id": "baseline_cr", "type": "slider", "min": 0.01, "max": 0.20, "step": 0.01, "default": 0.05},
            {"id": "mde_pp", "type": "slider", "min": 0.005, "max": 0.03, "step": 0.005, "default": 0.01},
            {"id": "peeking_days", "type": "slider", "min": 1, "max": 14, "step": 1, "default": 1},
            {"id": "cuped_rho", "type": "slider", "min": 0.0, "max": 0.85, "step": 0.05, "default": 0.70}
        ],
        "state_model": {"required_n_per_arm": "int", "cuped_n_per_arm": "int", "simulated_fpr_under_peeking": "float"},
        "formulas": {"cuped_n": "required_n * (1 - rho^2)"},
        "sample_inputs": {"baseline_cr": 0.05, "mde_pp": 0.01, "alpha": 0.05, "power": 0.80},
        "expected_behavior": "Computes 8,149 users/arm baseline; shows CUPED at rho=0.70 cutting required n by 49% to ~4,156/arm; shows daily peeking for 14 days inflating false positive rate from 5% to ~22%.",
        "edge_cases": ["MDE approaching 0 caps n display cleanly with 'Impractical sample size (>1M/arm)' notice"],
        "accessibility_spec": "Clear numeric KPI cards with live announcements; colorblind-safe FPR gauge.",
        "mobile_layout": "Stacked parameter sliders followed by 3 KPI readout tiles."
    },
    {
        "lab_id": "LAB-07", "lesson_id": "M08-C37-L37", "title": "Power BI Star Schema Filter Context & DAX Propagator",
        "controls": [
            {"id": "city_slicer", "type": "select", "options": ["All Cities", "Mumbai", "Bengaluru", "Delhi-NCR", "Pune"]},
            {"id": "dax_measure", "type": "select", "options": ["[Total Revenue]", "CALCULATE([Total Revenue], REMOVEFILTERS(dim_city))", "CALCULATE([Total Revenue], dim_city[city]='Mumbai')"]}
        ],
        "state_model": {"active_dim_filters": "dict", "filtered_fact_rows": "int", "measure_output_inr": "float"},
        "formulas": {"filter_propagation": "1:* single-direction arrow dim_city -> fact_order_lines"},
        "sample_inputs": {"fact_order_lines": "BazaarPulse 7 delivered orders (INR 10,855 total)"},
        "expected_behavior": "Animates sky-blue filter arrows flowing from dim_city down into fact_order_lines; shows REMOVEFILTERS lifting the city filter lens to restore the INR 10,855 denominator.",
        "edge_cases": ["Selecting a city with 0 delivered orders returns BLANK() cleanly via DIVIDE"],
        "accessibility_spec": "Filter context badge list announced via aria-live; keyboard-selectable star schema nodes.",
        "mobile_layout": "Vertical flow diagram (Slicer -> Active Context -> Fact Rows Highlighted -> Result Card)."
    },
    {
        "lab_id": "LAB-08", "lesson_id": "M11-C53-L53", "title": "ELT Medallion Data Pipeline & Schema-Drift Tracer",
        "controls": [
            {"id": "inject_duplicate_retry", "type": "toggle", "default": False},
            {"id": "inject_schema_rename", "type": "toggle", "default": False},
            {"id": "idempotent_merge", "type": "toggle", "default": True}
        ],
        "state_model": {"bronze_rows": "int", "silver_rows": "int", "dbt_test_status": "PASS|FAIL", "bi_refresh_allowed": "bool"},
        "formulas": {"pipeline_gate": "bi_refresh_allowed = (dbt_test_status == 'PASS')"},
        "sample_inputs": {"daily_batch": "500 orders"},
        "expected_behavior": "Shows Bronze -> Silver -> dbt Tests -> Gold -> BI; turning off idempotent_merge during a retry triggers unique(order_id) FAIL and blocks corrupted data from reaching the executive dashboard.",
        "edge_cases": ["Both retry and schema rename enabled simultaneously reports both failure causes in the test log"],
        "accessibility_spec": "Status badges use text + icon + color (PASS checkmark / FAIL exclamation); full keyboard toggle support.",
        "mobile_layout": "Vertical 4-stage pipeline stepper with expandable test log panel."
    }
]
(ROOT / "interactive_labs/interactive_lab_specifications.json").write_text(json.dumps(LABS, indent=2), encoding="utf-8")

lab_md = ["# Interactive Laboratory Specifications (V14)", "", f"Eight implementation-ready interactive lab specs mapped to lesson IDs (`LAB-01` through `LAB-08`). Full machine-readable specs live in `interactive_labs/interactive_lab_specifications.json`.", ""]
for lab in LABS:
    lab_md.extend([
        f"## {lab['lab_id']}: {lab['title']} (`{lab['lesson_id']}`)",
        f"- **Controls:** " + ", ".join(f"`{c['id']}` ({c['type']})" for c in lab["controls"]),
        f"- **Expected Behavior:** {lab['expected_behavior']}",
        f"- **Edge Cases:** {'; '.join(lab['edge_cases'])}",
        f"- **Accessibility:** {lab['accessibility_spec']}",
        f"- **Mobile Layout:** {lab['mobile_layout']}",
        ""
    ])
(ROOT / "interactive_labs/interactive_lab_specifications.md").write_text("\n".join(lab_md), encoding="utf-8")

# --- 5. Generate Actual Clean Vector SVG Semantic Architecture Diagram ---
SVG_CONTENT = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 220" role="img" aria-labelledby="dauTitle dauDesc">
  <title id="dauTitle">Data Analytics Universe Visual Language &amp; Analytical Flow</title>
  <desc id="dauDesc">Four-stage semantic diagram using accessible color tokens: Slate for Raw Data, Sky Blue for Transformations, Emerald for Verified Results, and Amber for Warning Traps.</desc>
  <rect width="860" height="220" rx="12" fill="#F8FAFC"/>
  <text x="430" y="34" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="16" font-weight="700" fill="#0F172A">Data Analytics Universe — Semantic Color &amp; Verification Pipeline</text>
  <!-- Box 1: Raw Data -->
  <rect x="30" y="62" width="175" height="92" rx="10" fill="#64748B"/>
  <text x="117" y="96" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">1. Raw Data</text>
  <text x="117" y="118" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#F1F5F9">Slate #64748B</text>
  <text x="117" y="136" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#E2E8F0">Untouched Bronze CSV/SQL</text>
  <!-- Arrow 1 -->
  <line x1="205" y1="108" x2="245" y2="108" stroke="#0284C7" stroke-width="3"/>
  <polygon points="245,102 257,108 245,114" fill="#0284C7"/>
  <!-- Box 2: Transformation -->
  <rect x="257" y="62" width="175" height="92" rx="10" fill="#0EA5E9"/>
  <text x="344" y="96" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">2. Transform</text>
  <text x="344" y="118" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#F0F9FF">Sky Blue #0EA5E9</text>
  <text x="344" y="136" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#E0F2FE">SQL / Python / DAX</text>
  <!-- Arrow 2 -->
  <line x1="432" y1="108" x2="472" y2="108" stroke="#0284C7" stroke-width="3"/>
  <polygon points="472,102 484,108 472,114" fill="#0284C7"/>
  <!-- Box 3: Verified Result -->
  <rect x="484" y="62" width="175" height="92" rx="10" fill="#10B981"/>
  <text x="571" y="96" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF">3. Verified Output</text>
  <text x="571" y="118" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#ECFDF5">Emerald #10B981</text>
  <text x="571" y="136" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#D1FAE5">Reconciled &amp; Audited</text>
  <!-- Box 4: Warning Guardrail -->
  <rect x="685" y="62" width="145" height="92" rx="10" fill="#F59E0B"/>
  <text x="757" y="96" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#0F172A">Trap Alert</text>
  <text x="757" y="118" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#0F172A">Amber #F59E0B</text>
  <text x="757" y="136" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#0F172A">NULL / SRM / Bias</text>
  <text x="430" y="192" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="11" fill="#475569">WCAG AA+ Accessible Palette — Pair All Color Tokens with Text Labels &amp; Icons</text>
</svg>
"""
(ROOT / "diagrams/dau_semantic_pipeline.svg").write_text(SVG_CONTENT.strip() + "\n", encoding="utf-8")

print("V14 COMPLETE: Character bible, 12 analogies with limits, 6 comic storyboards, 8 interactive lab specs & accessible SVG diagram authored!")
