# M03-C16-L16: Pivot Tables, Power Query, Auditing & Executive Dashboards

- **Level:** Intermediate | **Prerequisites:** `M03-C15-L15` | **Estimated Study Time:** 60 minutes
- **Learning Outcomes:**
  1. Design Pivot Tables with Slicers, Calculated Fields, and proper ratio handling (avoiding average-of-averages).
  2. Automate repeatable data ingestion and cleaning (unpivoting, type enforcement, merging) using Power Query (M language).
  3. Audit complex workbooks using Trace Precedents/Dependents, Error Checking, and Reconciliation Check Cells.

## 1. Motivating Problem (BazaarPulse Commerce)
Every week, BazaarPulse receives 4 regional CSVs in wide format (columns `Jan`, `Feb`, `Mar`, ...). Mira used to manually copy-paste them together for 2 hours. With **Power Query**, she points to the folder once, clicks **Unpivot Other Columns**, enforces types, and refreshes all 4 cities into a clean Pivot Table dashboard in **3 seconds**.

## 2. Intuition First
- **Power Query** is your repeatable ETL kitchen (turns messy wide files into tidy long tables).
- **Pivot Tables** are your interactive drag-and-drop `GROUP BY` engine.
- **Auditing Check Cells** are your smoke detectors — a single cell verifying `Total_Dashboard_Rev - Total_Raw_Rev = 0.00`.

## 3. Core Concepts & Pitfalls
- **Tidy (Long) Data Rule for Pivot Tables:** One column per variable (`Order_Date`, `City`, `Metric_Value`), never separate columns for every month. Use Power Query **Unpivot** to fix wide exports.
- **Calculated Field Ratio Warning:** In standard Excel Pivot Tables, a Calculated Field `= Revenue / Orders` evaluates `SUM(Revenue) / SUM(Orders)` properly, *whereas* adding a row-level `Price_Per_Unit` column in source data and setting Pivot summary to `Average` computes an **unweighted average** (wrong!). For complex ratios and `DISTINCTCOUNT`, load to the **Excel Data Model (Power Pivot)** and write DAX (`M08-C37-L37`).
- **Workbook Performance & Auditing:**
  - Avoid volatile functions (`INDIRECT`, `OFFSET`, `NOW`, `RAND`) in 50,000-row sheets — they recalculate on *every* keystroke!
  - Use `Formulas → Trace Precedents / Trace Dependents` and build a visible **Reconciliation Banner** (`=IF(ABS(SummaryTotal - RawTotal) < 0.01, "RECONCILED", "MISMATCH!")`).

## 4. Worked Example: Dashboard Reconciliation Spec
In `BazaarPulse_Excel_Practice.xlsx`:
- `KPI_Summary!C6` (`₹10,855.00`) must equal `=SUMIFS(Raw_Orders!I2:I9, Raw_Orders!G2:G9, "Delivered")` (`₹10,855.00`).
- Difference check: `=C6 - SUMIFS(Raw_Orders!I2:I9, Raw_Orders!G2:G9, "Delivered")` = `0.00` (Verified).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Power Query + Pivot Tables:** Recurring weekly/monthly operational reporting from CSV/Excel/SharePoint folders up to ~1M rows (or 10M+ rows via Data Model compression).
- **When NOT to use Excel Dashboards:** Multi-user row-level security, real-time streaming, or governed company-wide KPI portals — graduate to Power BI / Tableau (`M08`).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Forgetting to click **Refresh All (`Ctrl+Alt+F5`)** after updating raw data — Pivot Tables hold a static Pivot Cache until refreshed!
- **Misconception Check:** *Does Power Query modify the original source CSV files?* → **No.** Power Query is non-destructive and read-only on source files; it stores transformation steps as reproducible M code.

## 7. Analogy & Its Limits
- **Analogy:** Power Query is a **recorded recipe**; every Monday you drop fresh groceries (new CSVs) on the counter and press "Refresh" to cook the exact same clean meal automatically.
- **Limit:** Complex M scripts without documentation become brittle if upstream vendors rename CSV headers (schema drift).

## 8. Visual Specification
```mermaid
flowchart LR
  CSV["Regional CSV Folder"] --> PQ["Power Query
(Combine + Unpivot + Types)"]
  PQ --> DM["Excel Data Model / Table"]
  DM --> PT["Pivot Tables + Slicers"]
  PT --> AUD["Reconciliation Check = 0.00"]
```
*Alt text:* End-to-end automated spreadsheet workflow from regional CSV folder through Power Query, Data Model, Pivot Tables, and Reconciliation Audit.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why should analysts avoid `OFFSET()` and `INDIRECT()` in large 100,000-row dashboards?
   - **Solution:** They are **volatile functions** that force Excel to recalculate every dependent cell on every single edit anywhere in the workbook, causing severe lag.
2. **Q2:** A colleague's Pivot Table shows `₹0` change after they fixed a typo in `Raw_Orders`. Why?
   - **Solution:** Pivot Tables read from an internal snapshot (**Pivot Cache**); they must run `Data → Refresh All` to pull updated source values.

## 10. Revision Summary & References
- Automate ingestion with Power Query, summarize cleanly with Pivot Tables, avoid volatile functions, and ship every workbook with a zero-variance reconciliation check.
- **References:** `SRC-010` (Microsoft Support Excel Documentation), `SRC-011` (Microsoft Learn Power Query & Semantic Modeling).
