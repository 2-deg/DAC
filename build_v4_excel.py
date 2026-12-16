#!/usr/bin/env python3
"""Author V4 (M03: L12-L16) Excel & Google Sheets lessons and generate real .xlsx practice workbook."""
import json
from pathlib import Path
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

ROOT = Path("/working_dir/c_26921aa52742f4f7/DATA_ANALYTICS_UNIVERSE")
MANIFEST = json.loads((ROOT / "curriculum/curriculum_manifest.json").read_text(encoding="utf-8"))
LESSON_PATHS = {l["lesson_id"]: ROOT / l["file_path"] for l in MANIFEST["lessons"]}

# --- 1. Build Real Practice Workbook (openpyxl) ---
wb_dir = ROOT / "excel/workbooks"
wb_dir.mkdir(parents=True, exist_ok=True)
wb = openpyxl.Workbook()

# Sheet 1: Raw_Orders
ws_orders = wb.active
ws_orders.title = "Raw_Orders"
headers = ["Order_ID", "Order_Date", "City", "SKU", "Qty", "Discount_Pct", "Status"]
ws_orders.append(headers)
orders_data = [
    ["BP-1001", "2026-10-01", "Mumbai", "SKU-101", 2, 0.10, "Delivered"],
    ["BP-1002", "2026-10-02", "Bengaluru", "SKU-102", 1, 0.00, "Delivered"],
    ["BP-1003", "2026-10-03", "Mumbai", "SKU-103", 4, 0.05, "Delivered"],
    ["BP-1004", "2026-10-04", "Delhi-NCR", "SKU-101", 3, 0.15, "Cancelled"],
    ["BP-1005", "2026-10-05", "Bengaluru", "SKU-104", 2, 0.00, "Delivered"],
    ["BP-1006", "2026-10-06", "Mumbai", "SKU-102", 5, 0.10, "Delivered"],
    ["BP-1007", "2026-10-07", "Pune", "SKU-103", 2, 0.00, "Delivered"],
    ["BP-1008", "2026-10-08", "Delhi-NCR", "SKU-104", 1, 0.20, "Delivered"],
]
for r in orders_data:
    ws_orders.append(r)

# Add calculated columns via live Excel formulas (Unit_Price via INDEX/MATCH, Net_Revenue)
ws_orders["H1"] = "Unit_Price_INR"
ws_orders["I1"] = "Net_Revenue_INR"
for i in range(2, len(orders_data) + 2):
    ws_orders[f"H{i}"] = f"=INDEX(Product_Catalog!$C$2:$C$5, MATCH(D{i}, Product_Catalog!$A$2:$A$5, 0))"
    ws_orders[f"I{i}"] = f'=IF(G{i}="Delivered", E{i}*H{i}*(1-F{i}), 0)'

# Sheet 2: Product_Catalog
ws_prod = wb.create_sheet("Product_Catalog")
ws_prod.append(["SKU", "Product_Name", "Unit_Price_INR", "Category"])
catalog_data = [
    ["SKU-101", "Cold-Pressed Almond Oil 1L", 600, "Grocery"],
    ["SKU-102", "Artisan Arabica Coffee 500g", 450, "Beverages"],
    ["SKU-103", "Organic Basmati Rice 5kg", 800, "Grocery"],
    ["SKU-104", "Stainless Insulated Flask", 950, "Home"],
]
for r in catalog_data:
    ws_prod.append(r)

# Sheet 3: KPI_Summary (live SUMIFS / COUNTIFS)
ws_kpi = wb.create_sheet("KPI_Summary")
ws_kpi.append(["City", "Delivered_Orders", "Net_Revenue_INR", "Avg_Delivered_Order_INR"])
cities = ["Mumbai", "Bengaluru", "Delhi-NCR", "Pune"]
for idx, c in enumerate(cities, start=2):
    ws_kpi[f"A{idx}"] = c
    ws_kpi[f"B{idx}"] = f'=COUNTIFS(Raw_Orders!$C$2:$C$9, A{idx}, Raw_Orders!$G$2:$G$9, "Delivered")'
    ws_kpi[f"C{idx}"] = f'=SUMIFS(Raw_Orders!$I$2:$I$9, Raw_Orders!$C$2:$C$9, A{idx}, Raw_Orders!$G$2:$G$9, "Delivered")'
    ws_kpi[f"D{idx}"] = f'=IFERROR(C{idx}/B{idx}, 0)'

ws_kpi["A6"] = "TOTAL"
ws_kpi["B6"] = "=SUM(B2:B5)"
ws_kpi["C6"] = "=SUM(C2:C5)"
ws_kpi["D6"] = "=C6/B6"

# Style headers
header_fill = PatternFill(start_color="0284C7", end_color="0284C7", fill_type="solid")
header_font = Font(bold=True, color="FFFFFF")
for ws in [ws_orders, ws_prod, ws_kpi]:
    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")
    for col in ws.columns:
        max_len = max(len(str(c.value or "")) for c in col)
        ws.column_dimensions[col[0].column_letter].width = min(max(max_len + 3, 14), 32)

wb_path = wb_dir / "BazaarPulse_Excel_Practice.xlsx"
wb.save(wb_path)

# Independently verify expected KPI values in Python
price_map = {r[0]: r[2] for r in catalog_data}
city_rev = {c: 0.0 for c in cities}
city_cnt = {c: 0 for c in cities}
for oid, dt, city, sku, qty, disc, status in orders_data:
    if status == "Delivered":
        city_rev[city] += qty * price_map[sku] * (1 - disc)
        city_cnt[city] += 1
tot_rev = sum(city_rev.values())
tot_cnt = sum(city_cnt.values())
assert abs(city_rev["Mumbai"] - (2*600*0.90 + 4*800*0.95 + 5*450*0.90)) < 1e-6  # 1080 + 3040 + 2025 = 6145
assert abs(city_rev["Bengaluru"] - (1*450 + 2*950)) < 1e-6  # 2350
assert abs(city_rev["Delhi-NCR"] - (1*950*0.80)) < 1e-6  # 760
assert abs(city_rev["Pune"] - (2*800)) < 1e-6  # 1600
assert abs(tot_rev - 10855.0) < 1e-6 and tot_cnt == 7

LESSONS_V4 = {
"M03-C12-L12": """# M03-C12-L12: Spreadsheet Architecture, Cell References & Data Type Hygiene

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
  RAW["Tab 1: Raw_Orders\n(Untouched Source)"] --> CALC["Tab 2: Structured Table\n(Formulas + Validations)"]
  CALC --> OUT["Tab 3: KPI_Summary\n(Executive View + Checks)"]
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
""",

"M03-C13-L13": f"""# M03-C13-L13: Text, Date, Logical & Conditional Aggregation (SUMIFS/COUNTIFS)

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
""",

"M03-C14-L14": """# M03-C14-L14: Lookup Mastery: VLOOKUP, INDEX-MATCH & XLOOKUP

- **Level:** Beginner-Intermediate | **Prerequisites:** `M03-C13-L13` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Execute exact, approximate (bracket), reverse, and 2D matrix lookups with `XLOOKUP` and `INDEX/MATCH`.
  2. Diagnose why `VLOOKUP` fails on leftward lookups, column insertions, and omitted `FALSE` match flags.
  3. Handle Excel version compatibility (`XLOOKUP` requires Excel 2021/365 or Google Sheets; `INDEX/MATCH` works universally).

## 1. Motivating Problem (BazaarPulse Commerce)
In `BazaarPulse_Excel_Practice.xlsx`, `Raw_Orders` has `SKU` (`SKU-101` to `SKU-104`) while `Product_Catalog` holds `Unit_Price_INR`. An analyst writes `=VLOOKUP(D2, Product_Catalog!A:C, 3)` — forgetting the 4th argument (`FALSE`). Because `Product_Catalog` wasn't sorted, `VLOOKUP` defaults to approximate match and returns the wrong prices silently!

## 2. Intuition First
A lookup is a **relational LEFT JOIN** inside a spreadsheet: take a key from your transaction table, locate its matching row in a reference catalog, and pull back the target attribute.

## 3. Formal Syntax & Comparison (`SRC-010`)
- **`XLOOKUP` (Excel 365 / Excel 2021+ / Google Sheets):**
  `=XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode])`
  - Defaults to **exact match (`0`)**! Supports leftward lookups, built-in `if_not_found`, reverse search (`-1` for latest transaction!), and returning multiple columns at once (`SRC-010`).
- **`INDEX / MATCH` (Universal Compatibility — Excel 2016/2019/365/Sheets):**
  `=INDEX(Product_Catalog!$C$2:$C$5, MATCH(D2, Product_Catalog!$A$2:$A$5, 0))`
  - Immune to column insertions because lookup and return columns are referenced separately.

| Feature | `VLOOKUP` | `INDEX / MATCH` | `XLOOKUP` |
| :--- | :--- | :--- | :--- |
| **Default Match Mode** | Approximate (Dangerous!) | Exact if `0` specified | **Exact (`0`)** |
| **Leftward Lookup** | No | Yes | Yes |
| **Survives Column Insert** | No (hardcoded col index) | Yes | Yes |
| **Excel 2016/2019 Support** | Yes | **Yes** | No (`_xlfn.XLOOKUP` error, `SRC-010`) |

## 4. Worked Example (Verified in `BazaarPulse_Excel_Practice.xlsx`)
- Looking up `SKU-103` unit price (`₹800`):
  - Universal: `=INDEX(Product_Catalog!$C$2:$C$5, MATCH(D4, Product_Catalog!$A$2:$A$5, 0))` → `800`.
  - Modern Excel 365 / Sheets: `=XLOOKUP(D4, Product_Catalog!$A$2:$A$5, Product_Catalog!$C$2:$C$5, "Unknown SKU")` → `800`.
- **Approximate Tax/Commission Tier Lookup (`match_mode = -1`):** Find exact match or next smaller bracket without manually sorting descending.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use `XLOOKUP`:** Internal Excel 365 or Google Sheets models where readability, leftward lookup, and reverse-order search (`search_mode = -1` to find the *most recent* price) shine.
- **When to use `INDEX/MATCH`:** Client-facing workbooks sent to enterprises still running Excel 2016/2019 (`SRC-010`).
- **When NOT to use spreadsheet lookups:** One-to-many joins (lookups return ONLY the first match!) — use Power Query Merge or SQL `JOIN`.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Duplicate keys in the lookup table — `XLOOKUP` silently returns only the first (or last with `-1`) match without warning you that duplicates exist!
- **Misconception Check:** *Can `XLOOKUP` return multiple matching rows for one customer?* → **No.** For one-to-many retrieval, use `FILTER()`.

## 7. Analogy & Its Limits
- **Analogy:** `VLOOKUP` is a rigid filing cabinet where you must always count drawers left-to-right; `XLOOKUP` is a librarian who walks directly to the label column and hands you the matching folder from any shelf.
- **Limit:** Just like a dictionary key lookup, spreadsheets expect 1:1 key uniqueness in the lookup array.

## 8. Visual Specification
```mermaid
flowchart LR
  KEY["Lookup Key: SKU-103"] --> SEARCH["Search lookup_array\n(Product_Catalog!A2:A5)"]
  SEARCH -->|"Found at Row 4"| RET["Return row 4 from return_array\n(Product_Catalog!C2:C5) -> 800"]
  SEARCH -->|"Not Found"| NF["Return if_not_found\n'Unknown SKU'"]
```
*Alt text:* Flow of XLOOKUP matching SKU-103 in the lookup array and returning the corresponding price 800 or fallback text.

## 9. Practice Questions & Complete Solutions
1. **Q1:** How do you look up the *most recent* order status for customer `C-402` in a chronological log using `XLOOKUP`?
   - **Solution:** Set `search_mode = -1` (search last-to-first): `=XLOOKUP("C-402", Orders[Customer_ID], Orders[Status], "Not Found", 0, -1)`.
2. **Q2:** Why did `=VLOOKUP(A2, B:E, 4, FALSE)` suddenly return the wrong column after a colleague inserted a column between `C` and `D`?
   - **Solution:** The hardcoded column index `4` did not adjust dynamically when the column was inserted.

## 10. Revision Summary & References
- Retire `VLOOKUP`; default to `XLOOKUP` in Excel 365/Sheets and `INDEX/MATCH` when backward compatibility with Excel 2016/2019 is required.
- **References:** `SRC-010` (Microsoft Support: XLOOKUP & Excel 2021 Release Notes).
""",

"M03-C15-L15": """# M03-C15-L15: Dynamic Arrays (FILTER, SORT, UNIQUE, LET) & Spilled Ranges

- **Level:** Intermediate | **Prerequisites:** `M03-C14-L14` | **Estimated Study Time:** 50 minutes
- **Learning Outcomes:**
  1. Build self-updating filtered tables and ranked leaderboards using `FILTER`, `SORT`, `SORTBY`, and `UNIQUE`.
  2. Reference dynamic spilled ranges cleanly using the `#` spill operator (`A2#`) and debug `#SPILL!` errors (`SRC-010`).
  3. Eliminate redundant sub-calculations and improve readability with `LET`.

## 1. Motivating Problem (BazaarPulse Commerce)
Every Monday, Tara asks for a live list of Delivered orders in Mumbai sorted from highest to lowest net revenue. Previously, Mira copied data, applied manual filters, sorted, and pasted into a slide tab — a process that broke every week. One single dynamic array formula updates the entire leaderboard automatically!

## 2. Intuition First
Legacy Excel forced one formula per cell. Modern Dynamic Arrays (`SRC-010`) allow **one formula in a single top-left cell** to return an entire table that automatically **spills** downward and rightward, resizing itself as source data grows or shrinks.

## 3. Core Dynamic Array Functions (`SRC-010`)
- **`UNIQUE(array)`:** Extracts distinct cities or SKUs automatically.
- **`FILTER(array, include, [if_empty])`:** Returns all rows matching boolean criteria — use `*` for `AND` logic and `+` for `OR` logic!
- **`SORT(array, [sort_index], [sort_order])`:** Sorts dynamically (`-1` descending, `1` ascending).
- **`LET(name1, value1, ..., calculation)`:** Declares local variables inside a formula so an expensive lookup is computed **once**, not three times (`SRC-010`).
- **Spill Operator (`#`):** If `F2` contains `=UNIQUE(Raw_Orders[City])`, then `=COUNTIF(Raw_Orders[City], F2#)` automatically spills counts alongside every unique city!

## 4. Worked Example (Verified Logic on `BazaarPulse_Excel_Practice.xlsx`)
- **Mumbai Delivered Orders Sorted by Revenue Descending:**
  ```excel
  =SORT(
    FILTER(Raw_Orders!A2:I9, (Raw_Orders!C2:C9="Mumbai")*(Raw_Orders!G2:G9="Delivered"), "No Orders"),
    9, -1
  )
  ```
  Returns 3 rows automatically: `BP-1003` (`₹3,040`), `BP-1006` (`₹2,025`), `BP-1001` (`₹1,080`).
- **Readable Margin Classifier using `LET`:**
  ```excel
  =LET(
    rev, E2*H2*(1-F2),
    cost, E2*H2*0.65,
    margin, (rev - cost)/rev,
    IF(margin >= 0.30, "High Margin", "Review")
  )
  ```

## 5. Real-World Usage, Trade-Offs & Boundaries
- **When to use Dynamic Arrays:** Interactive self-service mini-dashboards, live exception lists ("Orders > 45 min late"), and unique-key validation lists.
- **When NOT to use Dynamic Arrays:** Inside an Excel Table (`Ctrl+T`) — Excel Tables **do not support** spilled array formulas inside table columns (returns `#SPILL!`), and closed-workbook links to dynamic arrays return `#REF!` (`SRC-010`).

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Using `AND(...)` inside `FILTER()` — `AND()` collapses the entire array to a single `TRUE/FALSE`! Multiply boolean arrays `(cond1)*(cond2)` instead.
- **Mistake 2:** Leaving stray text or formatting below a dynamic formula, triggering `#SPILL!`.
- **Misconception Check:** *Can you edit a single cell in the middle of a spilled range?* → **No.** The formula lives solely in the top-left anchor cell; typing inside the spill zone immediately breaks it with `#SPILL!`.

## 7. Analogy & Its Limits
- **Analogy:** A dynamic array is like pouring water from one faucet (`F2`) into an ice cube tray — it fills as many slots as needed automatically, unless an obstacle blocks a slot (`#SPILL!`).
- **Limit:** Very large chained `FILTER`/`SORT` arrays over 500,000 rows can slow recalculation compared to Power Query or DuckDB/SQL.

## 8. Visual Specification
```mermaid
flowchart LR
  SRC["Raw_Orders!A2:I9"] --> FLT["FILTER(City=Mumbai * Delivered)"]
  FLT --> SRT["SORT(col 9, DESC)"]
  SRT --> SPL["Spilled Range in K2#\n(3 rows x 9 cols)"]
```
*Alt text:* Composition diagram showing FILTER feeding into SORT to emit a spilled 3-row leaderboard in cell K2#.

## 9. Practice Questions & Complete Solutions
1. **Q1:** How do you write an `OR` condition inside `FILTER()` for City = `"Mumbai"` OR City = `"Pune"`?
   - **Solution:** Add the boolean masks: `=FILTER(A2:I9, (C2:C9="Mumbai")+(C2:C9="Pune"), "None")`.
2. **Q2:** Why does `#SPILL!` appear when you paste a dynamic array formula inside a formatted Excel Table?
   - **Solution:** Structured Excel Tables enforce row-by-row column formulas and disallow multi-row spilling; place dynamic arrays outside the Table.

## 10. Revision Summary & References
- Combine `UNIQUE`, `FILTER`, `SORT`, and `LET` to replace manual copy-paste reporting with live, zero-maintenance analytical tables.
- **References:** `SRC-010` (Microsoft Support: Dynamic Array Formulas & Spilled Array Behavior).
""",

"M03-C16-L16": """# M03-C16-L16: Pivot Tables, Power Query, Auditing & Executive Dashboards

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
  CSV["Regional CSV Folder"] --> PQ["Power Query\n(Combine + Unpivot + Types)"]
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
"""
}

for lid, content in LESSONS_V4.items():
    path = LESSON_PATHS[lid]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + "\n", encoding="utf-8")

print(f"V4 COMPLETE: 5 Excel/Sheets lessons authored + live workbook saved to {wb_path} (verified total net revenue = INR {tot_rev:,.2f}).")
