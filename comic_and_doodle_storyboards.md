# Visual Storyboards — Comic & Stick-Figure Scripts (V14)

## SB-01 (`M01-C03-L03`) — BazaarPulse War Room Whiteboard
- **Characters:** Mira, Arjun, Pixel
- **Dialogue:** Mira: 'Mumbai is 92% and Pune is 70%, so average is 81%!' Arjun: 'Check the denominators, Mira—Mumbai has 10x more orders!' Pixel holds up a giant 10,000-weight vs 1,000-weight balance scale.
- **Data State:** `Mumbai: 9,200/10,000 (92%) | Pune: 700/1,000 (70%) -> Combined: 9,900/11,000 = 90.0%`
- **Visual Focus:** Asymmetric balance beam tipping heavily toward Mumbai's 10,000 order volume.
- **Caption:** *Never average percentages across unequal denominators—sum numerators and denominators first.*
- **Alt Text:** Three-panel stick-figure comic showing Mira averaging 92% and 70% to 81%, Arjun pointing to order volumes, and Pixel balancing a 10,000-order weight against a 1,000-order weight to reveal the true 90.0% rate.

## SB-02 (`M02-C11-L11`) — Ops Review Desk During Monsoon Rain
- **Characters:** Tara, Mira, Pixel
- **Dialogue:** Tara: 'Express is 67% vs Standard 78%—shut Express down!' Mira flips a transparency sheet splitting Clear vs Heavy Rain. Pixel points at two green checkmarks: 'Express wins in BOTH!'
- **Data State:** `Clear: Express 95% > Standard 90% | Rain: Express 60% > Standard 55% | Overall: 67% < 78.3%`
- **Visual Focus:** Layered rain-cloud overlay revealing 80% of Express orders occurred during heavy rain.
- **Caption:** *Simpson's Paradox: A confounder with unequal group sizes can reverse overall rankings.*
- **Alt Text:** Comic storyboard where Tara sees Express trailing overall at 67% vs 78%, then Mira stratifies by Clear and Heavy Rain weather to prove Express outperforms Standard by 5 percentage points in both strata.

## SB-03 (`M04-C18-L18`) — SQL Query Terminal with Pixel Holding a Sealed Envelope
- **Characters:** Mira, Pixel
- **Dialogue:** Mira: 'WHERE coupon_code != WELCOME10 returned only 1 row instead of 5!' Pixel taps a sealed envelope labeled NULL: 'You asked if Unknown != WELCOME10. SQL answered UNKNOWN—and WHERE only keeps TRUE!'
- **Data State:** `8 orders: 3 WELCOME10, 1 SAVE5, 4 NULL -> naive != returns 1; COALESCE returns 5.`
- **Visual Focus:** Three-door gate labeled TRUE (open), FALSE (locked), UNKNOWN (locked).
- **Caption:** *SQL Three-Valued Logic drops NULL rows on != comparisons unless handled with COALESCE or IS DISTINCT FROM.*
- **Alt Text:** Stick-figure doodle showing Pixel at a SQL WHERE gate where only TRUE passes through while FALSE and UNKNOWN (from NULL != WELCOME10) are blocked.

## SB-04 (`M06-C30-L30`) — Cleaning Pipeline Audit Screen
- **Characters:** Mira, Dev, Pixel
- **Dialogue:** Pixel grabs a giant eraser hovering over two ₹50,000 rows: 'IQR says delete these outliers!' Dev shouts 'WAIT! Those are verified B2B Corporate pantry invoices—flag them, don't erase ₹100,900 of revenue!'
- **Data State:** `497 clean orders: 495 B2C (median ~₹550) + 2 B2B_Corporate (₹48,500 & ₹52,400).`
- **Visual Focus:** Emerald 'RETAIN & FLAG: B2B_Corporate' stamp replacing a red trash can icon.
- **Caption:** *An outlier is an investigation trigger, never an automatic delete command.*
- **Alt Text:** Comic panel showing Pixel stopping an automated IQR delete script from erasing two legitimate ₹50,000 B2B bulk orders and stamping them with a B2B_Corporate segment flag instead.

## SB-05 (`M07-C35-L35`) — Boardroom Projector Showing Before/After Bar Charts
- **Characters:** Tara, Mira, Pixel
- **Dialogue:** Tara gasps at a truncated chart (88.5%–93%): 'Pune collapsed!' Mira clicks Next Slide to the 0%-baseline chart: 'Actually Pune is 89.6%—just 0.4 pp shy of target.' Pixel adds a ruler starting cleanly at 0.
- **Data State:** `Mumbai 92.4%, Bengaluru 91.8%, Delhi-NCR 90.9%, Hyderabad 90.2%, Pune 89.6%.`
- **Visual Focus:** Split-screen comparison matching visualization/charts/fig1_before_after_truncated_axis.png.
- **Caption:** *Bar charts encode length—always anchor bar baselines at zero.*
- **Alt Text:** Storyboard contrasting a panic-inducing truncated bar chart with an honest zero-baseline horizontal bar chart showing Pune only 0.4 percentage points below the 90% SLA target.

## SB-06 (`M10-C49-L49`) — Experimentation Review Dashboard
- **Characters:** Arjun, Mira, Pixel
- **Dialogue:** Mira: 'Treatment won +2.4% with p = 0.002—ready to ship?' Arjun points to the top counter: '51,800 vs 48,200 on a 50/50 split!' Pixel slams a red SRM HALT lever.
- **Data State:** `Control n=51,800, Treatment n=48,200 -> chi2=129.6, p<1e-29 (Severe SRM).`
- **Visual Focus:** Flashing Amber/Red SRM Gate blocking the 'Ship to 100%' button.
- **Caption:** *Always clear the Sample Ratio Mismatch gate before trusting any A/B test p-value.*
- **Alt Text:** Comic showing Arjun halting a checkout launch after spotting a 51,800 vs 48,200 Sample Ratio Mismatch despite a 0.002 p-value.
