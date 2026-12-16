# M02-C11-L11: Nonparametric Tests, Correlation, Confounding & Simpson's Paradox

- **Level:** Intermediate | **Prerequisites:** `M02-C10-L10` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Select nonparametric alternatives (Mann-Whitney U, Wilcoxon signed-rank, Kruskal-Wallis, Spearman $\rho$) when parametric assumptions fail.
  2. Distinguish Pearson linear correlation from Spearman monotonic correlation and diagnose spurious correlation.
  3. Prove and resolve **Simpson's Paradox** by stratifying on a confounding variable, and explain why randomized experimental design breaks confounding.

## 1. Motivating Problem (BazaarPulse Commerce)
Operations compares **Express Fleet** vs. **Standard Fleet** on-time delivery rates:
- Overall: Express = `335 / 500` (**67.0%**) vs. Standard = `235 / 300` (**78.3%**). Tara wants to shut down the Express Fleet immediately!
- Mira stratifies by **Weather** (confounder) and shocks the room:
  - **Clear Weather:** Express = `95/100` (**95.0%**) > Standard = `180/200` (**90.0%**)
  - **Heavy Rain:** Express = `240/400` (**60.0%**) > Standard = `55/100` (**55.0%**)
Express beats Standard in **every single weather condition**, yet looks worse overall! That is **Simpson's Paradox**.

## 2. Intuition First
Express Fleet is actually *faster* (+5 pp in clear weather AND +5 pp in rain), but dispatchers assigned 80% of Express orders during Heavy Rain (when every fleet struggles) and only 33% of Standard orders during rain. Aggregating across unequal group sizes conflates **fleet skill** with **weather difficulty**.

## 3. Formal Definitions & Nonparametric Toolkit
| Parametric Test | Nonparametric Equivalent | What It Tests |
| :--- | :--- | :--- |
| Two-sample $t$-test | **Mann-Whitney U (Wilcoxon Rank-Sum)** | Stochastic dominance / rank shift between 2 independent groups |
| Paired $t$-test | **Wilcoxon Signed-Rank** | Median difference of paired observations |
| One-way ANOVA | **Kruskal-Wallis H** | Rank differences across $k \ge 3$ groups |
| Pearson $r$ | **Spearman $\rho$ / Kendall $\tau$** | Monotonic (not just linear) association via ranks |

- **Confounding Criteria:** Variable $Z$ confounds the $X \to Y$ relationship when $Z$ causes (or correlates with) $X$, $Z$ affects $Y$, and $Z$ is not on the causal path $X \to Z \to Y$.
- **Why Randomization Works (`SRC-015`):** Randomly assigning $X$ breaks all arrows from $Z$ into $X$, eliminating confounding in expectation (even for *unobserved* confounders!).

## 4. Worked Examples (Verified via SciPy)
1. **Mann-Whitney U on Skewed Delivery Times:**
   - Group A: `[12, 14, 15, 16, 18]` vs Group B: `[19, 21, 22, 25, 140]`.
   - Because `140` inflates Group B's variance massively, a $t$-test loses power, whereas Mann-Whitney U operates on ranks: $U = 0.0$, two-sided $p = \mathbf{0.0079}$ (cleanly detects the shift!).
2. **Simpson's Paradox Verification:**
   - Express overall: $(95 + 240)/(100 + 400) = 335/500 = 67.00\%$.
   - Standard overall: $(180 + 55)/(200 + 100) = 235/300 = 78.33\%$.
   - **Resolution:** Because Weather ($Z$) drives both Fleet assignment ($X$) and On-Time outcome ($Y$), the **stratified** comparison is causally valid — Express outperforms Standard by `+5 pp`!

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Nonparametric tests:** Ordinal ratings, small skewed samples ($n < 30$), or heavy outliers where ranks reflect the business question better than means.
- **When NOT to blindly stratify:** Never condition on a **collider** ($X \to C \leftarrow Y$) or a **mediator** ($X \to M \to Y$) — conditioning on a collider *creates* spurious bias where none existed! Causal direction (domain knowledge / DAG) determines whether to stratify or aggregate.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Claiming "Mann-Whitney U always tests the equality of medians." (Strictly, it tests stochastic dominance $P(X > Y) = 0.5$; it tests medians only if both groups share the same distribution shape.)
- **Misconception Check:** *If Pearson $r = 0$, is there no relationship between $X$ and $Y$?* → **False.** A perfect parabola $Y = X^2$ over $[-5, 5]$ has $r = 0$! Always scatter-plot your data (Anscombe's Quartet).

## 7. Analogy & Its Limits
- **Analogy:** Comparing a trauma surgeon's survival rate (who takes the hardest emergency cases) against a routine clinic's survival rate without adjusting for case severity.
- **Limit:** Stratifying on too many confounders simultaneously runs into the "curse of dimensionality" (empty cells), motivating regression adjustment or propensity weighting (`M10-C50-L50`).

## 8. Visual Specification
```mermaid
flowchart TD
  W["Confounder Z:
Heavy Rain"] -->|"80% routed to Express"| F["Treatment X:
Express vs Standard"]
  W -->|"Slows all riders"| Y["Outcome Y:
On-Time Delivery"]
  F -->|"+5 pp true causal lift"| Y
```
*Alt text:* Causal DAG showing Heavy Rain confounding both fleet routing and on-time delivery, producing Simpson's Paradox when unstratified.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why did Express Fleet look worse overall (`67%` vs `78.3%`) despite winning in both Clear Weather and Heavy Rain?
   - **Solution:** Unequal weighting by a confounder: 80% of Express orders occurred in Heavy Rain (hard condition) vs. only 33% of Standard orders.
2. **Q2:** You measure nonlinear monotonic growth between app sessions and spend (heavy outliers). Which correlation metric is safer: Pearson $r$ or Spearman $\rho$?
   - **Solution:** **Spearman $\rho$**, because it computes Pearson correlation on **ranks**, capturing monotonic relationships robustly against extreme outliers.

## 10. Revision Summary & References
- Use nonparametric tests for ordinal/small-skewed data, always plot before trusting $r$, and draw a causal DAG to resolve Simpson's Paradox.
- **References:** `SRC-008` (NIST/SEMATECH), `SRC-009` (OpenIntro Statistics), `SRC-015` (Netflix TechBlog).
