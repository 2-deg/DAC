# M07-C34-L34: Matplotlib, Seaborn & Plotly: Production-Grade Code Patterns

- **Level:** Intermediate | **Prerequisites:** `M07-C33-L33`, `M05-C25-L25` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Write clean **Object-Oriented Matplotlib** (`fig, ax = plt.subplots(...)`) instead of brittle implicit `plt` state calls (`SRC-013`).
  2. Leverage **Seaborn**'s tidy DataFrame API (`sns.histplot`, `sns.lineplot`, `sns.catplot`) for statistical summaries & bootstrapped CIs (`SRC-014`).
  3. Know when to choose **Plotly** (interactive HTML hover/zoom dashboards) vs. **Matplotlib/Seaborn** (publication static PNG/SVG/PDF).

## 1. Motivating Problem (BazaarPulse Commerce)
Mira needs to export crisp 300-DPI executive PNGs for a board PDF (Matplotlib/Seaborn) AND an interactive hoverable scatter plot for product managers to inspect individual SKUs (Plotly). Mixing implicit `plt.plot()` calls across multiple subplots caused overlapping titles and clipped labels until she adopted the Object-Oriented `fig, ax` pattern with `layout="constrained"`.

## 2. Intuition First
- **Matplotlib (`SRC-013`):** The underlying canvas (`Figure`) and coordinate panels (`Axes`). Every visible element is an `Artist` you can customize down to the pixel.
- **Seaborn (`SRC-014`):** A statistical layer built *on top* of Matplotlib — pass a Pandas DataFrame and column names, get bootstrapped error bars and facets in 1 line, then fine-tune with `ax.set_title(...)`!
- **Plotly:** Generates interactive JavaScript/HTML charts with hover tooltips, zoom, and legend toggling.

## 3. Production Code Patterns (Tested Matplotlib/Seaborn + Illustrative Plotly)
```python
# Tested Object-Oriented Matplotlib + Seaborn Pattern (SRC-013, SRC-014)
import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(figsize=(8, 4.2), layout="constrained")
sns.histplot(data=b2c, x="order_value_inr", bins=25, kde=True, color="#0EA5E9", ax=ax)
ax.set_title("B2C Order Value Distribution", fontweight="bold")
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
fig.savefig("output.png", dpi=150)
plt.close(fig)
```
```python
# Illustrative Plotly Express Pattern (not installed in offline sandbox; reference syntax)
# import plotly.express as px
# fig = px.scatter(df, x="delivery_minutes", y="order_value_inr", color="city", hover_data=["order_id"])
# fig.write_html("interactive_orders.html")
```

## 4. Real-World Usage, Trade-Offs & Boundaries
- **Figure-Level vs. Axes-Level in Seaborn (`SRC-014`):** Axes-level functions (`sns.histplot(..., ax=ax)`, `sns.boxplot(..., ax=ax)`) plug cleanly into existing Matplotlib `subplots`; Figure-level functions (`sns.displot`, `sns.relplot`, `sns.catplot`) manage their own `FacetGrid` for small multiples.
- **Always call `plt.close(fig)`** in batch script loops to prevent memory leaks!

## 5. Common Mistakes & Misconception Checks
- **Mistake 1:** Passing `ax=ax` into a Seaborn figure-level function (`sns.catplot(..., ax=ax)`) — raises a warning/error because figure-level functions create their own `Figure` (`SRC-014`).
- **Misconception Check:** *Why use `layout="constrained"` in `plt.subplots()` (`SRC-013`)?* → It automatically prevents axis labels, titles, and legends from clipping or overlapping each other!

## 6. Analogy & Its Limits
- **Analogy:** Matplotlib is a precision drafting table; Seaborn is a set of statistical stencils placed on that table; Plotly is an interactive tablet app.
- **Limit:** Plotly HTML files with 500,000 raw SVG/JSON points freeze browsers — aggregate or use WebGL (`scattergl`) for large datasets.

## 7. Visual Specification
```mermaid
flowchart LR
  DF["Tidy Pandas DataFrame"] --> ST{"Static Print/Deck
or Interactive Web?"}
  ST -->|Static PNG/SVG/PDF| MPL["Seaborn + OO Matplotlib
(fig, ax = plt.subplots)"]
  ST -->|Interactive Hover/Zoom| PLT["Plotly Express
(px.scatter / write_html)"]
```
*Alt text:* Library routing diagram selecting Seaborn/Matplotlib for static print deliverables and Plotly Express for interactive HTML charts.

## 8. Practice Questions & Complete Solutions
1. **Q1:** What is the difference between a Matplotlib `Figure` and an `Axes` (`SRC-013`)?
   - **Solution:** The `Figure` is the entire canvas/window; an `Axes` is an individual plot area (with its own X/Y axes, ticks, title, and data artists) inside that `Figure`.
2. **Q2:** Why does Seaborn expect **long-form (tidy)** data for multi-series plots?
   - **Solution:** Mapping `x="date"`, `y="revenue"`, `hue="city"` cleanly separates data values from visual channels (`SRC-014`).

## 9. Revision Summary & References
- Default to OO Matplotlib (`fig, ax`) with `layout="constrained"`, pair with Seaborn for statistical plots, and use Plotly when interactive exploration adds decision value.
- **References:** `SRC-013` (Matplotlib Quick Start & Figures/Axes), `SRC-014` (Seaborn v0.13.2 Tutorial).
