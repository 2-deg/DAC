# Interactive Laboratory Specifications (V14)

Eight implementation-ready interactive lab specs mapped to lesson IDs (`LAB-01` through `LAB-08`). Full machine-readable specs live in `interactive_labs/interactive_lab_specifications.json`.

## LAB-01: SQL Join, Anti-Join & Fan-Out Animator (`M04-C19-L19`)
- **Controls:** `join_type` (select), `duplicate_right_key` (toggle), `where_right_filter` (toggle)
- **Expected Behavior:** Animates colored connector lines from matching keys; highlights Kabir Das (Customer 5) in emerald during LEFT ANTI-JOIN; flashes amber warning banner when duplicate_right_key inflates SUM(revenue).
- **Edge Cases:** NULL join keys never match NULL on the opposite side; Empty right table returns 0 rows for INNER and all left rows with NULLs for LEFT
- **Accessibility:** Full keyboard tab navigation across controls; aria-live='polite' announces exact output row count and revenue delta on every toggle; high-contrast SVG lines paired with dashed/solid strokes.
- **Mobile Layout:** Vertical stacked layout: Controls accordion top, compact 2-column key-match cards middle, scrollable output table bottom.

## LAB-02: Central Limit Theorem & Sampling Distribution Simulator (`M02-C09-L09`)
- **Controls:** `pop_dist` (select), `sample_size_n` (slider), `num_draws` (slider)
- **Expected Behavior:** Displays parent skewed histogram on top and sampling distribution of sample means below with overlaid Normal curve; shows empirical SE (~2.83) converging to theoretical 20/sqrt(50)=2.828.
- **Edge Cases:** n=2 keeps strong right skew; n>=30 turns Exponential sampling means visibly bell-shaped
- **Accessibility:** Numeric readout table synced with sliders via aria-live; keyboard arrow keys step sliders; screen-reader summary compares empirical vs theoretical SE.
- **Mobile Layout:** Single-column stacked charts (parent 180px height, sampling dist 220px height) with sticky bottom slider drawer.

## LAB-03: Outlier Leverage & Mean vs. Median Interactive Experiment (`M06-C30-L30`)
- **Controls:** `outlier_value` (slider), `exclude_outlier` (toggle)
- **Expected Behavior:** Dragging the 10th point rightward pulls the crimson dashed Mean line dramatically (18.3 -> 26.0 min) while the dark solid Median line stays locked at 18.5 min.
- **Edge Cases:** Outlier dragged inside Tukey fence turns marker from Amber warning to Sky-Blue normal
- **Accessibility:** Slider keyboard-accessible with numeric input fallback; live table displays Mean, Median, SD, IQR simultaneously.
- **Mobile Layout:** Interactive dot-strip plot on top, touch-friendly slider and 2x2 KPI grid below.

## LAB-04: Spreadsheet Formula & $ Reference Drag-Fill Tracer (`M03-C12-L12`)
- **Controls:** `formula_mode` (select), `drag_rows` (slider)
- **Expected Behavior:** Highlights precedent cells in Sky-Blue boxes as learner drags down rows; flashes red #VALUE! or ₹0 warning when F1 shifts unanchored to F2/F3.
- **Edge Cases:** Dragging mixed reference across both rows and columns preserves locked axis only
- **Accessibility:** ARIA grid role with cell coordinates announced; precedent relationships listed in accessible caption.
- **Mobile Layout:** Compact 4-column interactive grid with formula bar pinned above.

## LAB-05: OLS Regression Residuals & Heteroscedasticity Lab (`M10-C46-L46`)
- **Controls:** `noise_pattern` (select), `add_leverage_point` (toggle), `use_hc3_se` (toggle)
- **Expected Behavior:** Side-by-side Scatter+Fit and Residuals-vs-Fitted plots update live; toggling leverage point rotates OLS line visually; toggling HC3 corrects understated standard errors.
- **Edge Cases:** High R^2 with clear U-shaped residual curve demonstrates why R^2 alone misses nonlinearity
- **Accessibility:** Tabular summary of slope, SE, p-value, R^2, RMSE updated via aria-live; distinct point shapes for leverage outlier.
- **Mobile Layout:** Tabbed switch between Fit Plot and Residual Plot above metric cards.

## LAB-06: A/B Test Power, Peeking Inflation & SRM Simulator (`M10-C49-L49`)
- **Controls:** `baseline_cr` (slider), `mde_pp` (slider), `peeking_days` (slider), `cuped_rho` (slider)
- **Expected Behavior:** Computes 8,149 users/arm baseline; shows CUPED at rho=0.70 cutting required n by 49% to ~4,156/arm; shows daily peeking for 14 days inflating false positive rate from 5% to ~22%.
- **Edge Cases:** MDE approaching 0 caps n display cleanly with 'Impractical sample size (>1M/arm)' notice
- **Accessibility:** Clear numeric KPI cards with live announcements; colorblind-safe FPR gauge.
- **Mobile Layout:** Stacked parameter sliders followed by 3 KPI readout tiles.

## LAB-07: Power BI Star Schema Filter Context & DAX Propagator (`M08-C37-L37`)
- **Controls:** `city_slicer` (select), `dax_measure` (select)
- **Expected Behavior:** Animates sky-blue filter arrows flowing from dim_city down into fact_order_lines; shows REMOVEFILTERS lifting the city filter lens to restore the INR 10,855 denominator.
- **Edge Cases:** Selecting a city with 0 delivered orders returns BLANK() cleanly via DIVIDE
- **Accessibility:** Filter context badge list announced via aria-live; keyboard-selectable star schema nodes.
- **Mobile Layout:** Vertical flow diagram (Slicer -> Active Context -> Fact Rows Highlighted -> Result Card).

## LAB-08: ELT Medallion Data Pipeline & Schema-Drift Tracer (`M11-C53-L53`)
- **Controls:** `inject_duplicate_retry` (toggle), `inject_schema_rename` (toggle), `idempotent_merge` (toggle)
- **Expected Behavior:** Shows Bronze -> Silver -> dbt Tests -> Gold -> BI; turning off idempotent_merge during a retry triggers unique(order_id) FAIL and blocks corrupted data from reaching the executive dashboard.
- **Edge Cases:** Both retry and schema rename enabled simultaneously reports both failure causes in the test log
- **Accessibility:** Status badges use text + icon + color (PASS checkmark / FAIL exclamation); full keyboard toggle support.
- **Mobile Layout:** Vertical 4-stage pipeline stepper with expandable test log panel.
