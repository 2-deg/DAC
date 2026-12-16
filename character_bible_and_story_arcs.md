# Data Analytics Universe — Character Bible, Visual Language & Story Arcs (V14)

## 1. Visual Design Tokens (Light & Dark Mode Compatible, WCAG AA+)
| Semantic Role | Light Mode Hex | Dark Mode Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Brand / Transformation** | `#0EA5E9` (Sky 500) | `#38BDF8` (Sky 400) | SQL joins, Python transforms, interactive controls, focal highlights |
| **Deep Brand Anchor** | `#0284C7` (Sky 600) | `#0F172A` (Slate 900) | Headers, primary buttons, dark canvas surface |
| **Raw / Uncleaned Data** | `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | Raw CSV tables, context bars, baseline series |
| **Verified Result / Ground Truth** | `#10B981` (Emerald 500) | `#34D399` (Emerald 400) | Passed reconciliation checks, verified outputs, SLA met |
| **Warning / Trap / Bias Alert** | `#F59E0B` (Amber 500) / `#EF4444` (Red 500) | `#FBBF24` / `#F87171` | Denominator traps, NULL exclusions, SRM halts, truncated axes |

## 2. Recurring Cast (Fictional Company: BazaarPulse Commerce)
1. **Mira Nair (Junior Data Analyst):** Curious, sharp, methodical. Starts in `M01` making relatable beginner mistakes (averaging PIN codes, forgetting `$` anchors, falling into `NULL !=` traps) and grows into a confident senior analyst by `M12`. Visual cue: sky-blue notebook & glasses.
2. **Arjun Mehta (Principal Analytics Mentor):** Calm, Socratic, insists on checking denominators, table grain, and causal DAGs before writing code. Visual cue: whiteboard marker & coffee mug.
3. **Tara Kapoor (VP of Growth & Commercial Operations):** Fast-moving, sharp executive stakeholder who brings realistic urgent, ambiguous briefs ("Pull Q3 churn before the 6 PM investor call!"). Visual cue: blazer & tablet dashboard.
4. **Dev Sharma (Senior Data Engineer):** Pragmatic guardian of schemas, idempotent pipelines, Parquet storage, and PII security. Visual cue: hoodie & server-rack badge.
5. **Pixel (Stick-Figure Data Doodle Mascot):** Expressive minimalist stick figure with a tiny magnifying glass who pops into margins to point out `NULL` traps, truncated Y-axes, and `#SPILL!` collisions.

## 3. Cross-Chapter Narrative Arc
- **Act I (`M01–M03`, Onboarding):** Mira joins BazaarPulse, fixes her first denominator & spreadsheet errors, and builds a reconciled Excel hub scorecard.
- **Act II (`M04–M07`, Technical Mastery):** Mira moves into PostgreSQL/SQLite cohorts, Python vectorization, messy Q3 webhook cleanup (saving ₹100.9k of B2B revenue from accidental deletion!), and honest executive charts.
- **Act III (`M08–M10`, Strategic Impact):** Mira architects the certified Star Schema dashboard with Dynamic RLS, rescues Express Fleet from a Simpson's Paradox shutdown, catches a severe checkout A/B SRM bug, and quantifies Pune's billboard lift via Difference-in-Differences.
- **Act IV (`M11–M12`, Senior Leadership):** Mira partners with Dev on dbt data contracts, blocks an unsafe PII upload to an external AI tool, and leads BazaarPulse's QBR.
