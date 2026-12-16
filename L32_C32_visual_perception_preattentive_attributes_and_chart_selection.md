# M07-C32-L32: Visual Perception, Preattentive Attributes & Chart Selection

- **Level:** Intermediate | **Prerequisites:** `M06-C31-L31` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Rank visual encodings by human perceptual accuracy (Cleveland & McGill hierarchy: position > length > angle/area > color saturation).
  2. Use **preattentive attributes** (accent color, spatial alignment, enclosure) to guide executive eyes to the key takeaway in under 3 seconds.
  3. Select the optimal chart family for any analytical intent (comparison, distribution, trend, relationship, part-to-whole).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira puts a 12-slice rainbow 3D pie chart of city revenue into Tara's board deck. Executives squint trying to tell whether Hyderabad (`11.2%`) is larger than Pune (`10.8%`), while the 3D tilt makes the front slice look twice as big as an identical slice in the back! Replacing it with a sorted horizontal bar chart with direct labels makes the comparison effortless.

## 2. Intuition First
Charts are not decorations — they are **external memory for the human visual cortex**. Humans judge **aligned positions and bar lengths** with surgical precision, but judge **pie angles, bubble areas, and 3D volumes** poorly.

## 3. Chart Selection Decision Matrix
| Analytical Question | Best Chart | Avoid |
| :--- | :--- | :--- |
| Compare categories (5–15 items) | **Sorted Horizontal Bar Chart** (zero baseline) | 3D Pie charts, rainbow vertical bars with rotated labels |
| Track trend over continuous time | **Line Chart** (with direct end-of-line labels) | Disconnected bar charts for 30+ dates |
| Inspect distribution & skew | **Histogram + KDE, ECDF, or Box/Violin + Strip** | Bar chart of means alone (hides multimodality!) |
| Show 2-variable relationship | **Scatter Plot** (+ regression/CI band if appropriate) | Dual-axis line charts with arbitrary scales |
| Part-to-whole (2–3 parts only) | **100% Stacked Bar** or Simple Donut (<=3 slices) | 10-slice Pie Chart |

## 4. Worked Example (Verified Artifact: `visualization/charts/fig1_before_after_truncated_axis.png`)
- **Before:** Rainbow bar chart truncated at `88.5%` makes Pune (`89.6%`) look 4x worse than Mumbai (`92.4%`).
- **After:** Sorted horizontal bar chart anchored at `0%` with slate gray context bars, sky-blue highlight for top performer Mumbai, a dashed `90% SLA` reference line, and an **action title** (*"All 4 Top Hubs Beat 90% SLA; Pune Trails Target by Only 0.4 pp"*).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Data-Ink Ratio (Tufte):** Strip heavy borders, chart junk, redundant legends, and 3D shadows so every remaining pixel carries evidence.
- **When a Table Beats a Chart:** When stakeholders need exact rupee-level lookup values across multiple units simultaneously (e.g., an audited P&L statement).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using 5 bright colors on a 5-bar chart when color encodes *nothing* beyond the axis label already shown. Keep baseline bars neutral slate (`#94A3B8`) and reserve your accent (`#0EA5E9`) for the focal finding!
- **Misconception Check:** *Must a line chart always start its Y-axis at zero?* → **No!** Bar charts *must* start at zero because viewers compare bar **length**; line charts encode **position/slope**, so zooming the Y-axis is acceptable *provided* the axis range is clearly labeled and does not sensationalize trivial noise.

## 7. Analogy & Its Limits
- **Analogy:** Preattentive highlighting is like highlighting one crucial sentence in yellow on a gray page — your eye lands there before you even consciously read.
- **Limit:** Highlighting *everything* in bright colors highlights nothing at all.

## 8. Visual Specification
```mermaid
flowchart LR
  INT["Analytical Intent"] --> CMP["Compare Categories -> Sorted Bar"]
  INT --> TRN["Time Trend -> Line Chart"]
  INT --> DST["Distribution -> Histogram / ECDF"]
  INT --> REL["Relationship -> Scatter Plot"]
```
*Alt text:* Chart selection tree mapping analytical intent to sorted bar, line, histogram/ECDF, and scatter plots.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why are horizontal bar charts preferred over vertical bar charts for long category names (e.g., `"Cold-Pressed Almond Oil 1L"`)?
   - **Solution:** Horizontal labels read naturally left-to-right without neck-craning 45°/90° text rotation or truncation.
2. **Q2:** Why does a pie chart fail when comparing 8 regional branches?
   - **Solution:** Humans struggle to compare subtle angle differences across >3 slices without reading text labels; a sorted horizontal bar chart uses aligned length for instant ranking.

## 10. Revision Summary & References
- Encode key numbers with position/length, use neutral gray + one accent color, and write action titles that state the insight directly.
- **References:** `SRC-013` (Matplotlib Guide), `SRC-014` (Seaborn Statistical Graphics).
