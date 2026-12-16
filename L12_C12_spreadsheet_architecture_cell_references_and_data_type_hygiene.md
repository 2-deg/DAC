# M03-C12-L12: Spreadsheet Architecture, Cell References & Data Type Hygiene

- **Level:** Beginner | **Prerequisites:** `M01-C01-L01` | **Estimated Study Time:** 45 minutes
- **Learning Outcomes:**
  1. Structure spreadsheets using the three-layer architecture (Raw Inputs → Calculations/Staging → Executive Outputs).
  2. Master relative (`A2`), absolute (`$A$2`), and mixed (`$A2`, `A$2`) cell references to prevent drag-fill formula drift.
  3. Diagnose text-stored numbers, locale date corruption (DD/MM vs MM/DD), and hidden trailing spaces.

## 1. Motivating Problem (BazaarPulse Commerce)
Mira drags a commission formula `=C2*F1` down 500 rows to multiply each order by the 12% fee stored in `F1`. Row 2 works, Row 3 multiplies by blank `F2` (`₹0`), and Row 4 multiplies by a text header (`#VALUE!`). Locking the anchor cell as `=C2*$F$1` fixes all 500 rows instantly.

## 2. Intuition First
Spreadsheets store formulas as **relative offsets** unless you nail down a row or column with `$`. Think of `$` as a thumbtack: `$F$1` tacks both column `F` and row `1`; `$A2` tacks the column while letting the row slide down; `A$2` tacks the row while letting the column slide right.

## 3. Formal Definitions & Architecture Standard
- **Three-Tab Separation Rule:** Never overwrite raw exports! Keep `Raw_Data` (read-only), `Model_Calc` (structured Excel Tables `Ctrl+T`), and `Dashboard_Output` separate.
- **Excel Tables (`Ctrl+T`):** Enable structured references (`Orders[Net_Revenue]`) that auto-expand when new rows arrive, preventing silent range-truncation bugs (`SUM(A2:A500)` missing row 501).
- **Excel vs. Google Sheets Key Differences:** Google Sheets uses `ARRAYFORMULA(...)` for legacy range expansion and stores dates as serial numbers starting `1899-12-30` (Excel Windows uses `1900-01-01` with the famous 1900 leap-year compatibility bug).

## 4. Worked Example (Verified in `excel/workbooks/BazaarPulse_Excel_Practice.xlsx`)
- Building a 2D pricing sensitivity grid where Row 1 holds discount rates (`B$1:E$1`) and Column A holds base prices (`$A2:$A5`):
  - Single formula in `B2`: `=$A2*(1-B$1)` — drags cleanly across all 16 cells without editing!
- Checking text-stored numbers: `=ISNUMBER(A2)` returns `FALSE` for `" 840 "`; fix with `=VALUE(TRIM(A2))`.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Spreadsheets:** Rapid financial modeling, ad-hoc stakeholder slicing (<200k rows), scenario analysis, and executive sign-off templates.
- **When NOT to use Spreadsheets:** Multi-million-row event logs, automated daily ETL, or regulated audit trails requiring Git version control (use SQL/Python).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Hardcoding magic numbers inside formulas (`=C2*0.18`) instead of referencing a labeled Assumptions cell (`Tax_Rate`).
- **Mistake 2:** Merging cells inside data tables — breaks sorting, Pivot Tables, and `XLOOKUP`! Use "Center Across Selection" for display headers only.
- **Misconception Check:** *If a cell displays `₹1,200`, is its underlying value guaranteed to be numeric?* → **No.** A text string `"₹1,200"` looks identical visually but is ignored by `SUM()`. Check alignment (numbers right-align by default) or `ISNUMBER()`.

## 7. Analogy & Its Limits
- **Analogy:** Relative vs. absolute references are like giving walking directions: *"Walk 2 blocks north from wherever you stand"* (relative) vs. *"Walk to India Gate"* (absolute `$A$1`).
- **Limit:** Overusing `$` everywhere prevents formulas from adapting when copying columns horizontally.

## 8. Visual Specification
```mermaid
flowchart LR
  RAW["Tab 1: Raw_Orders
(Untouched Source)"] --> CALC["Tab 2: Structured Table
(Formulas + Validations)"]
  CALC --> OUT["Tab 3: KPI_Summary
(Executive View + Checks)"]
```
*Alt text:* Three-tier spreadsheet architecture separating untouched raw data, structured calculations, and executive summary outputs.

## 9. Practice Questions & Complete Solutions
1. **Q1:** You copy `=$B2*C$1` from `D2` to `E4`. What does the formula become?
   - **Solution:** `=$B4*D$1` (column `B` stays locked, row `2→4`; column `C→D`, row `1` stays locked).
2. **Q2:** Why does `=SUM(A2:A100)` silently under-report when row 101 is pasted?
   - **Solution:** Static cell ranges do not auto-expand; convert the range to a structured Excel Table (`Ctrl+T`) or use full-column references carefully.

## 10. Revision Summary & References
- Separate raw data from outputs, use Excel Tables, and lock `$` coordinates deliberately.
- **References:** `SRC-010` (Microsoft Support Excel Documentation).
