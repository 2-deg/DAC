# M07-C35-L35: Uncertainty, Accessibility, Misleading Charts & Executive Narrative

- **Level:** Intermediate-Advanced | **Prerequisites:** `M07-C34-L34` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Communicate statistical uncertainty honestly using confidence bands, error bars, and sample-size annotations (`n=...`).
  2. Enforce **WCAG accessibility** (colorblind-safe palettes like Okabe-Ito/Viridis, >= 4.5:1 text contrast, redundant shape/label encoding, descriptive alt text).
  3. Audit charts for 6 classic visual distortions and structure executive narratives using **Situation → Complication → Resolution (SCR)**.

## 1. Motivating Problem (BazaarPulse Commerce)
A vendor chart uses red vs. green lines with no labels (unreadable for the ~8% of men with red-green color vision deficiency), omits sample size (`n = 9` in a pilot city!), and buries the recommendation on Slide 14. Mira redesigns it with a colorblind-safe Sky-Blue vs. Slate palette, 95% confidence bands, explicit `n` labels, and a Pyramid-Principle executive headline.

## 2. Intuition First
A chart that hides uncertainty or relies on red/green alone isn't just ugly — it **causes bad executive decisions**. Great data storytelling answers *"So what? What should we do Monday morning?"* in the very first headline.

## 3. Six Misleading Chart Traps to Audit
1. **Truncated Y-Axis on Bar Charts** (demonstrated in `fig1_before_after_truncated_axis.png`).
2. **Cherry-Picked Time Windows** (starting a chart at a temporary peak/trough to fabricate a trend).
3. **Dual-Axis Manipulation** (aligning unrelated Y-scales to invent fake correlation).
4. **Area/Radius Confusion** (doubling circle *radius* quadruples *area* — always scale bubble **area**, not radius!).
5. **Cumulative Charts Hiding Declining Velocity** (cumulative signups always go up even when weekly signups crash!).
6. **Omitted Uncertainty / Tiny $n$** (showing a `100%` bar when `n = 2` alongside a `92%` bar where `n = 10,000`).

### Accessibility Standards (DAU Visual Identity)
- **Never rely on color alone:** Pair color with direct text labels, line dashes (`-` vs `--`), or marker shapes.
- **Colorblind-Safe Palettes:** Prefer Okabe-Ito, ColorBrewer, Viridis/Cividis, or our DAU Sky-Blue (`#0EA5E9`) + Slate (`#64748B`) + Amber (`#F59E0B`) system.
- **Alt Text Formula:** `[Chart Type] of [Metric] by [Dimension] showing [Key Insight & Exact Extremes].`

## 4. Executive Narrative Framework (Pyramid Principle / SCR)
- **Lead with the Recommendation (Headline):** *"Pause Express Fee Hike in Pune; Fix Heavy-Rain Dispatch First (+₹1.8L/mo upside)."*
- **Situation:** Baseline performance & context.
- **Complication:** The verified metric drop, root cause, or Simpson's Paradox discovery.
- **Resolution:** Concrete action, expected quantified impact, risks/guardrails, and next step.

## 5. Worked Example: Alt Text & Uncertainty Audit
- **Alt Text for `fig1_before_after_truncated_axis.png`:** *"Side-by-side comparison of BazaarPulse on-time delivery across 5 Indian hubs. Left truncated bar chart (88.5%–93%) exaggerates differences; right zero-baseline horizontal bar chart shows Mumbai leading at 92.4%, four hubs exceeding the 90% SLA target, and Pune trailing slightly at 89.6%."*

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Writing descriptive titles (*"Q3 Revenue by City"*) instead of insight titles (*"Mumbai Drove 56% of Q3 Growth While Pune Flatlined"*).
- **Misconception Check:** *Are error bars alone enough to prove statistical significance between two groups?* → **Careful!** Two 95% CIs that slightly overlap can still have a significant difference ($p < 0.05$); directly plot the **difference and its 95% CI** when comparing two arms!

## 7. Analogy & Its Limits
- **Analogy:** Presenting an analysis chronologically (*"First I cleaned nulls, then I ran SQL..."*) is like a mystery novel; executives want a **newspaper front page** — headline first, supporting evidence below, methodology in the appendix.
- **Limit:** In regulatory or academic audits, transparent methodology must remain equally prominent alongside the headline.

## 8. Visual Specification
```mermaid
flowchart TD
  H["1. Executive Headline
(Actionable Finding First)"] --> E["2. Annotated Chart
(Accessible + Uncertainty + n)"]
  E --> R["3. Quantified Decision
(Impact + Guardrails + Risks)"]
```
*Alt text:* Pyramid narrative structure leading with an actionable headline supported by an accessible annotated chart and quantified decision criteria.

## 9. Practice Questions & Complete Solutions
1. **Q1:** If Value B is 2x Value A, by what factor should a bubble chart increase Circle B's **radius** so its **area** is honestly 2x?
   - **Solution:** Since $\text{{Area}} = \pi r^2$, multiply radius by $\sqrt{{2}} \approx \mathbf{{1.414}}$ (not 2x, which would make area 4x!).
2. **Q2:** Why are cumulative revenue charts dangerous for monitoring product health?
   - **Solution:** Cumulative totals are monotonically non-decreasing; weekly sales could fall 50% while the cumulative curve still slopes upward. Show periodic velocity alongside cumulative totals.

## 10. Revision Summary & References
- Never distort evidence, always design for colorblind accessibility and explicit uncertainty, and lead executive stories with the decision headline.
- **References:** `SRC-013` (Matplotlib), `SRC-014` (Seaborn Statistical Estimation & Error Bars).
