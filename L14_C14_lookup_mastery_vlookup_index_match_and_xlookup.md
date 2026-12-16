# M03-C14-L14: Lookup Mastery: VLOOKUP, INDEX-MATCH & XLOOKUP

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
  KEY["Lookup Key: SKU-103"] --> SEARCH["Search lookup_array
(Product_Catalog!A2:A5)"]
  SEARCH -->|"Found at Row 4"| RET["Return row 4 from return_array
(Product_Catalog!C2:C5) -> 800"]
  SEARCH -->|"Not Found"| NF["Return if_not_found
'Unknown SKU'"]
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
