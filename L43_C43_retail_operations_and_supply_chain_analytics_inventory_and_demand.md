# M09-C43-L43: Retail, Operations & Supply Chain Analytics: Inventory & Demand

- **Level:** Intermediate-Advanced | **Prerequisites:** `M09-C41-L41` | **Estimated Study Time:** 55 minutes
- **Learning Outcomes:**
  1. Compute **Inventory Turnover**, **Days Inventory Outstanding (DIO)**, **Fill Rate**, and **Stockout Cost**.
  2. Apply **ABC-XYZ Inventory Segmentation** and compute statistical **Safety Stock** & **Reorder Point (ROP)**.
  3. Account for **Censored Demand** (lost sales during stockouts) when forecasting retail demand.

## 1. Motivating Problem (BazaarPulse Commerce)
BazaarPulse's Bengaluru dark store sold `0` units of Organic Milk on Sunday because the shelf emptied at 9:00 AM. A naive forecasting script averages Sunday's `0` sales into next week's forecast and orders *even less* milk — creating a **stockout death spiral**!

## 2. Intuition First
Inventory is a **tightrope between two costs**: hold too much and cash rots in spoilage/storage; hold too little and you lose sales and customer trust. Moreover, POS sales records measure *fulfilled* sales, not *true demand* whenever an item is out of stock (**censored demand**).

## 3. Core Supply Chain Formulas
- **Inventory Turnover:** $\text{Turnover} = \frac{\text{Annual COGS}}{\text{Average Inventory Value}}$ *(Use COGS, never Retail Revenue, so numerator and denominator are both valued at cost!)*
- **Days Inventory Outstanding (DIO):** $\text{DIO} = \frac{365}{\text{Inventory Turnover}}$
- **Reorder Point (ROP) with Safety Stock** (under normal lead-time demand):
  $$\text{Safety Stock} = z_{\text{SL}} \cdot \sigma_d \sqrt{L}, \qquad \text{ROP} = \bar{d} \cdot L + \text{Safety Stock}$$
  where $\bar{d}$ = avg daily demand, $\sigma_d$ = daily demand SD, $L$ = supplier lead time in days, $z_{\text{SL}}$ = service-level $z$-score (e.g., `1.645` for 95% cycle service level).
- **ABC-XYZ Matrix:** `ABC` ranks SKUs by **revenue contribution** (Pareto 80/15/5); `XYZ` ranks SKUs by **demand volatility** (Coefficient of Variation $CV = \sigma / \mu$). `AX` items get automated tight replenishment; `CZ` items become made-to-order or pruned.

## 4. Worked Example (Verified Numerically)
- Annual COGS = `₹12.0 Cr`, Average Inventory = `₹2.0 Cr`:
  - **Inventory Turnover** = $12.0 / 2.0 = \mathbf{6.0\times/\text{year}}$.
  - **DIO** = $365 / 6.0 = \mathbf{60.83\text{ days}}$ of inventory sitting on shelves.
- Safety Stock for `SKU-101`: $\bar{d} = 40$/day, $\sigma_d = 10$/day, $L = 4$ days, 95% service level ($z = 1.645$):
  - $\text{Safety Stock} = 1.645 \times 10 \times \sqrt{4} = \mathbf{33\text{ units}}$; $\text{ROP} = 40(4) + 33 = \mathbf{193\text{ units}}$.

## 5. Real-World Usage, Trade-Offs & Boundaries
- **Indian Quick-Commerce & Festive Spikes:** Forecasting models in India must explicitly encode **moving lunar/festival calendars** (Diwali, Holi, Eid, Raksha Bandhan shift Gregorian dates every year!) and monsoon delivery-time surges.

## 6. Common Mistakes & Misconception Checks
- **Mistake 1:** Computing Inventory Turnover as `Revenue / Inventory` (mixes retail price numerator with cost denominator — inflates turnover!).
- **Misconception Check:** *If an item was out of stock for half the week and sold 20 units, was true weekly demand 20 units?* → **No** — demand was **right-censored**; impute lost demand using in-stock hours/days before feeding forecasting models!

## 7. Analogy & Its Limits
- **Analogy:** Safety stock is your spare fuel reserve when driving through unpredictable highway traffic; lead time $L$ is distance to the next petrol pump.
- **Limit:** Standard $\sigma_d \sqrt{L}$ assumes deterministic supplier lead time $L$; when supplier delivery times themselves vary ($\sigma_L > 0$), use $\text{SS} = z\sqrt{L\sigma_d^2 + \bar{d}^2\sigma_L^2}$.

## 8. Visual Specification
```mermaid
flowchart LR
  POS["Raw POS Sales"] --> CEN["Adjust Censored Stockout Days"]
  CEN --> ABC["ABC-XYZ Segmentation"]
  ABC --> ROP["Compute Safety Stock & ROP
= d_bar*L + z*sd*sqrt(L)"]
```
*Alt text:* Supply chain analytics pipeline adjusting censored stockout demand, segmenting SKUs by ABC-XYZ, and computing safety stock and reorder points.

## 9. Practice Questions & Complete Solutions
1. **Q1:** Why does doubling supplier lead time $L$ from 1 day to 4 days double Safety Stock?
   - **Solution:** Safety stock scales with $\sqrt{L}$; $\sqrt{4} / \sqrt{1} = 2\times$ — proving why reliable fast local suppliers dramatically reduce working capital!
2. **Q2:** A retailer has `₹50L` average inventory and `₹200L` annual COGS. Compute Turnover and DIO.
   - **Solution:** Turnover = `4.0x`; DIO = `365 / 4.0 = 91.25 days`.

## 10. Revision Summary & References
- Use COGS for turnover, adjust for censored stockout demand before forecasting, and size safety stock statistically around service-level targets.
- **References:** `SRC-008` (NIST/SEMATECH Process Control & Forecasting).
