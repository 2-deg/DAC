# M03-C13-L13: Text, Date, Logical & Conditional Aggregation (SUMIFS/COUNTIFS)

- **Level:** Beginner | **Prerequisites:** `M03-C12-L12` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Clean messy strings using `TRIM`, `CLEAN`, `PROPER`, `TEXTSPLIT` / `LEFT-MID-RIGHT`, and `SUBSTITUTE`.
  2. Perform calendar arithmetic with `EOMONTH`, `EDATE`, `DATEDIF`, and `NETWORKDAYS`.
  3. Build multi-criteria summaries with `SUMIFS`, `COUNTIFS`, `AVERAGEIFS`, and `IF` / `IFS` / `IFERROR`.

## 1. Motivating Problem (BazaarPulse Commerce)
Tara needs Delivered Net Revenue and Delivered Order Count by City from `Raw_Orders` (excluding `Cancelled` orders). Filtering and manually summing each city takes 15 minutes and breaks whenever a new order arrives. Using `SUMIFS` and `COUNTIFS` automates the entire summary table dynamically.

## 2. Intuition First
`SUMIFS` works like a SQL `SELECT SUM(col) WHERE cond1 AND cond2`: you specify the **sum column first**, followed by pairs of `(criteria_range, criteria)`. Every pair must have the **exact same row height**, or Excel returns `#VALUE!`.

## 3. Formal Syntax & Version Compatibility
- **Multi-Criteria Sum:** `=SUMIFS(sum_range, criteria_range1, criteria1, [criteria_range2, criteria2], ...)` (Works in all modern Excel versions & Google Sheets).
- **Date Bounds:** `=SUMIFS(Rev, OrderDate, ">="&DATE(2026,10,1), OrderDate, "<="&EOMONTH(DATE(2026,10,1),0))`
- **Safe Division:** `=IFERROR(Net_Revenue / Delivered_Orders, 0)` prevents `#DIV/0!` from poisoning downstream totals.

## 4. Worked Example (Verified in `BazaarPulse_Excel_Practice.xlsx`)
From `Raw_Orders` (8 orders, 7 Delivered, 1 Cancelled in Delhi-NCR):
- Mumbai Delivered Count: `=COUNTIFS(Raw_Orders!$C$2:$C$9, "Mumbai", Raw_Orders!$G$2:$G$9, "Delivered")` → **`3`**
- Mumbai Delivered Net Revenue: `=SUMIFS(Raw_Orders!$I$2:$I$9, Raw_Orders!$C$2:$C$9, "Mumbai", Raw_Orders!$G$2:$G$9, "Delivered")` → **`₹6,145.00`**
- Total Delivered Net Revenue across all 4 cities: **`₹10,855.00`** across **`7`** orders (Overall AOV = **`₹1,550.71`**).

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use `SUMIFS`:** Fixed executive P&L templates or monthly KPI scorecards where layout must remain rigidly formatted.
- **When NOT to use `SUMIFS`:** When you need `OR` logic across many columns or ad-hoc multi-dimensional slicing (use Pivot Tables or `SUM(FILTER(...))`).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Swapping argument order between `SUMIF` (sum_range last) and `SUMIFS` (sum_range **first**). Always use `SUMIFS` even for 1 condition!
- **Mistake 2:** Writing `">=2026-10-01"` as a locale-dependent text string instead of `">="&DATE(2026,10,1)`.
- **Misconception Check:** *Does `AVERAGEIFS` compute a weighted average of rates?* → **No!** To compute AOV or weighted margin, divide `SUMIFS(Revenue, ...)` by `SUMIFS(Orders, ...)` — never `AVERAGEIFS` on pre-computed ratios!

## 7. Analogy & Its Limits
- **Analogy:** `SUMIFS` is a stack of transparent sieve screens — only rows that pass through *every* sieve get added into the bucket.
- **Limit:** `SUMIFS` cannot sum across closed external workbooks (returns `#VALUE!`); use `SUMPRODUCT` or Power Query instead.

## 8. Visual Specification
```mermaid
flowchart LR
  R["Raw_Orders (8 rows)"] --> F1["Filter 1: City = Mumbai"]
  F1 --> F2["Filter 2: Status = Delivered"]
  F2 --> AGG["SUM(Net_Revenue) = INR 6,145"]
```
*Alt text:* Pipeline diagram illustrating two-condition filtering inside SUMIFS producing INR 6,145 for Mumbai delivered orders.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Write a formula to count orders in `Raw_Orders` with `Net_Revenue_INR` strictly greater than `₹1,500`.
   - **Solution:** `=COUNTIFS(Raw_Orders!$I$2:$I$9, ">1500")` (evaluates to `4`: BP-1003, BP-1005, BP-1006, BP-1007).
2. **Q2:** Why should you wrap `TRIM(CLEAN(A2))` before matching imported CRM customer names?
   - **Solution:** `TRIM` removes leading/trailing/duplicate spaces and `CLEAN` removes non-printable ASCII control characters (0–31) that silently break exact matches.

## 10. Revision Summary & References
- Prefer `SUMIFS` over `SUMIF`, use `DATE()` inside criteria, and compute ratios as `SUMIFS / SUMIFS`.
- **References:** `SRC-010` (Microsoft Support Excel Documentation).
