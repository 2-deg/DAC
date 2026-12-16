# BazaarPulse Commerce — Executive Operations BI Dashboard Specification (V9)

- **Target Platform:** Power BI (Primary) / Tableau (Equivalent LODs noted)
- **Primary Audience:** Tara Kapoor (VP Growth & Commercial Ops) + 5 City Hub Managers (via Dynamic RLS)
- **Grain & Semantic Model:** Star Schema (`fact_order_lines` at order-line grain + `dim_date`, `dim_customer` SCD2, `dim_product`, `dim_city`, `sec_user_city`)

## 1. Certified Metric Definitions
| KPI | Formula (DAX) | Grain / Denominator Rule | Target / Alert |
| :--- | :--- | :--- | :--- |
| **Net Delivered Revenue** | `CALCULATE(SUM(fact_order_lines[net_revenue_inr]), fact_order_lines[status]="Delivered")` | Excludes Cancelled/Returned | Track vs Monthly Plan |
| **Gross Margin %** | `DIVIDE([Net Delivered Revenue] - [Delivered COGS], [Net Delivered Revenue])` | Ratio of sums (never average of rows) | Alert if `< 22.0%` |
| **On-Time SLA %** | `DIVIDE(COUNTROWS(FILTER(fact_orders, [delivery_minutes] <= 25)), COUNTROWS(fact_orders))` | Order-level denominator | Target `>= 90.0%` |
| **B2C Median Order Value** | `CALCULATE(MEDIAN(fact_orders[order_value_inr]), dim_customer[segment]="B2C")` | Excludes B2B bulk outliers | Monitor weekly |

## 2. Page Layout Wireframe
- **Header:** Title + City/Date/Segment Slicers + `Last Refreshed (IST)` card.
- **Row 1 (KPI Cards):** Net Revenue (`YoY %`), Gross Margin %, On-Time SLA %, Active Customers.
- **Row 2 (Visuals):** Left = Sorted Horizontal Bar of On-Time SLA % by City (with 90% target line); Right = Daily Net Revenue Line with 7-day moving average.
- **Page 2 (Drill-Through):** Late-Order Exception Table (`delivery_minutes > 30`) with Rider/Zone root-cause tags.

## 3. Validation & Governance Sign-Off Gates
- [x] Reconciliation: Power BI Total Net Revenue matches PostgreSQL `fact_order_lines` within `₹0.01`.
- [x] RLS Test: Verified `mumbai_mgr@bazaarpulse.in` sees only Mumbai rows (`Viewer` role).
- [x] Performance: Cold page render `< 2.5s` via Performance Analyzer.
- [x] Accessibility: Colorblind-safe Sky-Blue/Slate palette + descriptive visual titles & alt text.
