# M10-C47-L47: Time-Series Decomposition, Seasonality & Practical Forecasting

- **Level:** Advanced | **Prerequisites:** `M10-C46-L46`, `M05-C26-L26` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Decompose a business time series into **Trend ($T_t$)**, **Seasonality ($S_t$)**, **Holiday/Event Effects**, and **Residual ($R_t$)** (Additive vs. Multiplicative).
  2. Choose appropriate forecast error metrics (**WAPE**, **MAE**, **RMSE**, **Bias**) and explain why **MAPE** breaks on low-volume/zero SKUs.
  3. Validate forecasts strictly with **rolling-origin / time-based backtesting** (never random K-fold!).

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse evaluates its daily SKU forecast across 4 items: Actuals `[100, 200, 2, 150]` vs. Forecasts `[105, 190, 10, 145]`. Even though total volume error across 452 units is only **28 units** (**WAPE = `6.19%`**), the single tiny item (`2` actual vs `10` forecast = `400%` error!) blows up **MAPE to `103.33%`**! Switching to **WAPE** (`sum(|A-F|)/sum(A)`) aligns the metric with real inventory dollars.

## 2. Intuition First
Every retail time series is a layered chord of rhythms: long-term growth (**Trend**), repeating weekly/annual cycles (**Seasonality** — Sunday grocery spikes, Diwali surges), and unpredictable daily noise (**Residual**). Always beat a **Seasonal Naive Benchmark** ($\hat{y}_t = y_{t-7}$) before trusting any complex model!

## 3. Formal Models & Evaluation Metrics
- **Additive vs. Multiplicative Decomposition:**
  - *Additive:* $Y_t = T_t + S_t + R_t$ (use when seasonal swing stays constant in rupees as trend grows).
  - *Multiplicative:* $Y_t = T_t \times S_t \times R_t$ (use when seasonal swing grows proportionally — e.g., every Diwali is `+40%` above baseline!).
- **Practical Analyst Forecasting Ladder:**
  1. **Seasonal Naive** (mandatory baseline!).
  2. **Exponential Smoothing (ETS / Holt-Winters)** — fast, transparent, strong on operational demand.
  3. **ARIMA / SARIMA** — captures autocorrelation via differencing ($d$), AR ($p$), and MA ($q$).
  4. **Regressors + Holidays (Prophet / LightGBM with lag features)** — handles moving Indian festivals (Diwali/Eid) and planned promo calendars.
- **Error Metrics:**
  - $\text{WAPE} = \frac{\sum |A_t - F_t|}{\sum A_t}$ (volume-weighted, handles zeros safely!).
  - $\text{Forecast Bias} = \frac{\sum (F_t - A_t)}{\sum A_t}$ (catches systematic over-forecasting → spoilage, or under-forecasting → stockouts!).

## 4. Worked Example (Verified in `verification/v11_advanced_verification.json`)
- Actual `[100, 200, 2, 150]`, Forecast `[105, 190, 10, 145]`:
  - **MAPE** = **`103.33%`** (distorted by the `2 vs 10` SKU).
  - **WAPE** = $28 / 452 =$ **`6.19%`** (accurate operational error!).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Backtesting Rule:** **NEVER use random K-Fold Cross-Validation on time series** — training on Thursday to predict Wednesday is severe temporal leakage! Always use **Expanding Window** or **Sliding Window (Time-Series Split)** backtesting across multiple seasonal origins.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Forgetting to report **Prediction Intervals** (P10/P50/P90) alongside point forecasts — inventory planners need P90 demand for safety stock (`M09-C43-L43`)!
- **Misconception Check:** *If your complex neural forecast achieves WAPE = 11% and Seasonal Naive achieves WAPE = 10.5%, which should you deploy?* → **Seasonal Naive!** Never deploy complexity that fails to beat a simple transparent baseline out-of-sample.

## 7. Analogy & Its Limits
- **Analogy:** Random K-fold on a time series is like grading a weather forecaster by giving them Friday's weather report and asking them to "predict" Thursday!
- **Limit:** Statistical time-series models assume historical patterns continue; structural breaks (pandemics, sudden competitor entry, regulatory bans) require scenario overrides.

## 8. Visual Specification
```mermaid
flowchart LR
  TS["Daily Orders Series"] --> DEC["Decompose: Trend + Weekly/Festive
Seasonality + Residual"]
  DEC --> MOD["Train: Seasonal Naive vs ETS
vs Holiday-Regressor"]
  MOD --> BT["Rolling-Origin Backtest
(Evaluate WAPE & Bias)"]
```
*Alt text:* Time-series forecasting workflow from decomposition to baseline comparison and rolling-origin backtesting using WAPE and Bias.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why is `MAPE` undefined when an intermittent SKU has `0` actual sales on Tuesday?
   - **Solution:** Dividing by `actual = 0` produces `∞` (`ZeroDivisionError`). Use **WAPE**, **MAE**, or **MASE** (Mean Absolute Scaled Error) instead.
2. **Q2:** A forecast has `WAPE = 8%` and `Bias = +7.5%`. What operational problem does this create?
   - **Solution:** Systematic **over-forecasting** (almost all error is positive $F > A$), leading to chronic over-ordering, warehouse congestion, and perishable spoilage.

## 10. Revision Summary & References
- Benchmark against Seasonal Naive, evaluate with WAPE and Bias, model moving holidays explicitly, and validate strictly via rolling-origin time splits.
- **References:** `SRC-008` (NIST/SEMATECH Time Series Analysis).
