# Analyst Interview Preparation Guide (V13)

## 1. High-Frequency SQL Interview Patterns (Original Questions)
1. **Second-Highest Order per City (Handling Ties):** Use `DENSE_RANK() OVER (PARTITION BY city ORDER BY order_value DESC) = 2` (NOT `ROW_NUMBER()`, which breaks on ties, and NOT `LIMIT 1 OFFSET 1`, which fails across multiple cities).
2. **Consecutive Active Days (Gaps & Islands):** Subtract `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY active_date)` days from `active_date`; consecutive dates share the exact same anchor date!
3. **30-Day Rolling Active Users (WAU/MAU):** Self-join or `RANGE BETWEEN INTERVAL '29 days' PRECEDING AND CURRENT ROW` on a daily user-activity spine.

## 2. High-Frequency Case Interview Drills
- **Case A (Metric Drop):** *"Daily orders fell 15% yesterday."* → Walk cleanly through: (1) Clarify metric/window → (2) Logging/pipeline lag check → (3) Segment KPI tree (City × OS × Payment UPI/COD × New/Returning) → (4) Internal deploy/promo vs External holiday/outage → (5) Quantified fix.
- **Case B (Experiment Design):** *"Should we lower the free-delivery threshold from ₹499 to ₹399?"* → Define Primary OEC (**Incremental CM2 Contribution Profit per User**, NOT just order volume!), Guardrails (rider utilization, P95 delivery time, cancellation rate), Randomization unit (user or city switchback if rider-supply constrained), Power/MDE calculation, and 14-day horizon.
