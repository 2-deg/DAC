# M10-C46-L46: Linear & Logistic Regression for Analysts: Diagnostics & Inference

- **Level:** Advanced | **Prerequisites:** `M02-C11-L11`, `M05-C27-L27` | **Estimated Study Time:** 65 minutes
- **Learning Outcomes:**
  1. Fit and interpret **Ordinary Least Squares (OLS)** linear regression and **Logistic Regression** (log-odds & odds ratios).
  2. Diagnose OLS assumption violations: nonlinearity, heteroscedasticity, multicollinearity (**VIF**), and high-leverage outliers.
  3. Distinguish **associational prediction** from **causal coefficient interpretation** (omitted variable bias).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse Ops wants to predict delivery time (minutes) from distance (km) to set realistic ETA promises. Fitting OLS on 50 synthetic trips yields: $\widehat{\text{Time} = 9.90 + 2.83 \cdot \text{km}$ ($R^2 = 0.905$, $\text{RMSE} = 2.43\text{ min}$). Before trusting the slope `2.83 min/km`, Mira inspects the **Residuals vs. Fitted plot** to confirm no funnel-shaped heteroscedasticity or curvature!

## 2. Intuition First
- **Linear Regression** finds the hyperplane minimizing the sum of squared vertical errors ($\sum (y_i - \hat{y}_i)^2$). Each coefficient $\beta_j$ estimates the expected change in $Y$ for a 1-unit rise in $X_j$, **holding all other included predictors constant**.
- **Logistic Regression** predicts a binary probability $p \in (0, 1)$ by mapping a linear score through the sigmoid function:
  $$\ln\left(\frac{p}{1 - p}\right) = \beta_0 + \beta_1 x_1 + \dots + \beta_k x_k \implies \text{Odds Ratio} = e^{\beta_j}$$

## 3. Core OLS Diagnostics Checklist (LINE)
1. **Linearity:** Plot Residuals vs. Fitted — look for flat random scatter around 0 (no U-shape).
2. **Independence:** Errors are uncorrelated (in time series, check autocorrelation via Durbin-Watson/ACF).
3. **Normality of Residuals:** Q-Q plot (mainly critical for small-$n$ confidence intervals; CLT protects large $n$).
4. **Equal Variance (Homoscedasticity):** If residual spread fans out at higher values, standard $p$-values are invalid — use **HC3 Heteroscedasticity-Consistent (Robust) Standard Errors** or log-transform $Y$!
5. **Multicollinearity:** Check **VIF (Variance Inflation Factor)**; `VIF > 5–10` means predictors are redundant, inflating coefficient standard errors and flipping signs wildly.

## 4. Worked Example (Verified via SciPy `linregress`)
- Synthetic 50-trip BazaarPulse ETA model (`verification/v11_advanced_verification.json`):
  - Intercept = **`9.898 min`** (dispatch + pickup prep overhead at 0 km).
  - Slope = **`2.832 min/km`** (marginal riding time per additional km).
  - $R^2 =$ **`0.9049`**, $\text{RMSE} =$ **`2.433 min`**.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Regression:** Price elasticity, driver attribution, controlled pay-equity audits, baseline churn scoring, and covariate adjustment in experiments.
- **When NOT to interpret $\beta_1$ causally:** Whenever an unmeasured confounder affects both $X_1$ and $Y$ (**Omitted Variable Bias**).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Claiming $R^2 = 0.85$ proves the model is unbiased or causal (you can get $R^2 = 0.90$ on two unrelated trending time series — spurious regression!).
- **Misconception Check:** *In Logistic Regression, if $\beta_1 = +0.50$, does a 1-unit rise in $X_1$ increase probability by 50 percentage points?* → **No!** It multiplies the **odds** by $e^{0.50} \approx 1.65\times$ (+65% higher odds); the exact probability lift depends on the baseline probability!

## 7. Analogy & Its Limits
- **Analogy:** Checking residuals is like inspecting the sawdust left behind after a carpenter's cut — uniform fine dust means a clean fit; big curved shavings mean the blade missed the real shape.
- **Limit:** Linear regression cannot automatically capture complex nonlinear interactions unless explicitly engineered (splines, interaction terms $X_1 \times X_2$) or modeled with tree ensembles.

## 8. Visual Specification
```mermaid
flowchart LR
  FIT["Fit OLS / Logistic"] --> RES["Inspect Residuals vs Fitted
+ Q-Q + VIF"]
  RES --> FIX{"Violations?"}
  FIX -->|Heteroscedastic| ROB["Use HC3 Robust SEs
or log(Y)"]
  FIX -->|Clean| INF["Report Coefs, 95% CIs,
RMSE & Caveats"]
```
*Alt text:* Regression workflow moving from fitting to residual/VIF diagnostics, applying robust SEs if needed, and reporting coefficients with confidence intervals.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Two predictors (`monthly_spend` and `monthly_orders`) have correlation $r = 0.96$ (`VIF = 13`). What happens to OLS coefficients if both are included?
   - **Solution:** Individual coefficient estimates become highly unstable with huge standard errors (and may even flip sign), even though overall prediction $R^2$ stays high. Drop one, combine into AOV, or use Ridge regularization.
2. **Q2:** Why does adding any random noise column to OLS always increase $R^2$?
   - **Solution:** OLS minimizes training squared error, so an extra degree of freedom can never increase training SSE; use **Adjusted $R^2$** or **out-of-sample Cross-Validation RMSE** instead!

## 10. Revision Summary & References
- Always diagnose residuals, heteroscedasticity, and VIF; interpret logistic coefficients via odds ratios and marginal probabilities; never equate high $R^2$ with causation.
- **References:** `SRC-008` (NIST/SEMATECH Process Modeling), `SRC-009` (OpenIntro Statistics).
