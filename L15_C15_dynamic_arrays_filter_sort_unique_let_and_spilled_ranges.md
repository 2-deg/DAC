# M03-C15-L15: Dynamic Arrays (FILTER, SORT, UNIQUE, LET) & Spilled Ranges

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
  SRT --> SPL["Spilled Range in K2#
(3 rows x 9 cols)"]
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
