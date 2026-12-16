# Practical Exercises & Complete Verified Solutions (V13)

Twelve multi-step practical exercises spanning Math, Statistics, Excel, SQL, Python, Cleaning, Viz, BI, Business Analytics, Causal Inference, and Governance — every answer verified against live scripts or databases in this repository.

1. **EX-01 (Denominator Trap):** Zone A: 900/1000 on-time; Zone B: 50/100. Compute weighted rate. → **Solution:** `950 / 1100 = 86.36%`.
2. **EX-02 (Bayes Fraud Screening):** Base rate `1%`, Sensitivity `90%`, FPR `5%`. Compute $P(\text{Fraud}\mid\text{Flag})$. → **Solution:** `90 / (90 + 495) = 15.38%`.
3. **EX-03 (Excel Dynamic Array):** Filter `Raw_Orders!A2:I9` for `Mumbai` AND `Delivered`, sorted by col `9` descending. → **Solution:** `=SORT(FILTER(Raw_Orders!A2:I9, (Raw_Orders!C2:C9="Mumbai")*(Raw_Orders!G2:G9="Delivered"), "None"), 9, -1)`.
4. **EX-04 (SQL Anti-Join):** Query `sql/bazaarpulse.db` for customers with 0 orders. → **Solution:** `LEFT JOIN orders ... WHERE o.order_id IS NULL` → `(5, 'Kabir Das', 'Hyderabad')`.
5. **EX-05 (SQL Window Running LTV):** Compute per-customer cumulative delivered revenue ordered by `order_date`. → **Solution:** `SUM(net_rev) OVER (PARTITION BY customer_id ORDER BY order_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` (Customer 1 reaches `₹2,855` on Order `1003`).
6. **EX-06 (Pandas Safe Merge):** Merge `orders` and `catalog` on `sku` while guaranteeing no duplicate SKU explosion. → **Solution:** `orders.merge(catalog, on="sku", how="left", validate="many_to_one")`.
7. **EX-07 (Data Cleaning Decision):** `bazaarpulse_orders_raw.csv` has 12 duplicates, 1 future date, 2 negative values, and 2 `₹48k+` B2B orders. Clean to exact verified row count. → **Solution:** `497` clean rows (`data_cleaning/clean_bazaarpulse.py`), retaining and flagging both B2B orders (`+₹100,900` preserved).
8. **EX-08 (Chart Critique):** Fix a bar chart of city SLA rates (89.6%–92.4%) whose Y-axis starts at 88.5%. → **Solution:** Start bar baseline at `0%`, switch to sorted horizontal bars, add `90% SLA` reference line (`visualization/charts/fig1_before_after_truncated_axis.png`).
9. **EX-09 (DAX Filter Context):** Write a Power BI measure for each city's % share of All-India revenue. → **Solution:** `DIVIDE([Total Revenue], CALCULATE([Total Revenue], REMOVEFILTERS(dim_city)))`.
10. **EX-10 (Tableau LOD):** Compute each customer's acquisition month so it can be dragged onto Rows as a Dimension. → **Solution:** `{ FIXED [Customer ID] : MIN(DATETRUNC('month', [Order Date])) }`.
11. **EX-11 (A/B Test SRM & CUPED):** Given 51,800 vs 48,200 users on a 50/50 test, run SRM check; if pre-post $\rho = 0.70$, compute CUPED variance reduction. → **Solution:** $\chi^2 = 129.6$ ($p < 10^{-29}$, HALT!); CUPED cuts variance by $0.70^2 = 49.0\%$.
12. **EX-12 (Difference-in-Differences):** Pune (`100 → 128`) vs parallel control Hyderabad (`110 → 122`). Compute causal lift. → **Solution:** `(128 - 100) - (122 - 110) = +16 orders/day`.
