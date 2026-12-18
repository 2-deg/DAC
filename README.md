# Data Analytics Universe (DAU) — Interactive Learning Platform

**Data Analytics Universe (DAU)** is a complete, original, evidence-grounded interactive data analytics learning platform designed to take learners from absolute beginner to senior professional data analyst.

## Frontend V3 — Signal Field

[Creative Direction V3](docs/FRONTEND_CREATIVE_DIRECTION_V3.md) supersedes earlier **visual** prescriptions. The homepage direction is approved. The [shared design system](docs/V3_DESIGN_SYSTEM.md) is in place. The [C17 lesson prototype](docs/V3_C17_REVIEW.md) was approved as the foundation for V3.1. See the [persistent implementation plan](docs/FRONTEND_V3_IMPLEMENTATION_PLAN.md). The 60 lessons, six studios, datasets and application workflows remain in place; this is not a production release.

- [Desktop capture](docs/visual-v3/homepage-1440.jpg) · [mobile capture](docs/visual-v3/homepage-390.jpg) · [short interaction recording](docs/visual-v3/homepage-motion.mp4)
- Preview locally: `npm --prefix web ci`, then `npm --prefix web run dev`.
- V2 production baseline and historical evidence: [RC4 certification](docs/V2_FINAL_RELEASE_CERTIFICATION.md), [V2 direction](docs/FRONTEND_CREATIVE_DIRECTION_V2.md), [V2 captures](docs/visual-v2/implementation/README.md). Original concept routes remain at `/concept`.

## V3.1 — Visual learning experience

The C17 foundation is approved. The [C17 visual-learning reference](docs/V3_1_C17_REFERENCE.md) is in place. The [C01 migration](docs/V3_1_C01_MIGRATION.md) is verified. C02’s sampling audit and C03’s denominator exhibit are verified. C04’s growth, break-even and elasticity models are verified. C05’s pricing optimizer and dot product are verified, completing the M01 migration. C06 opens M02 with an editable dispatch sample. C07’s conditional-probability exhibit is verified. C08’s guarantee risk desk is verified. C09’s sampling machine and confidence interval are verified. C10’s hypothesis testing laboratory is verified. C11’s fleet comparison is verified, completing M02. C12’s editable spreadsheet audit is verified. C13’s workbook criteria trace is verified. C14’s catalog audit is verified. C15’s dynamic array workbench is verified. C16’s pivot, reshape and reconciliation labs complete M03. C18’s SQLite filtering trace is verified; the C17 reference remains complete. C19’s JOIN and aggregation laboratory is verified. C20’s recursive traversal and query refactor are verified. C21’s window ledger and ranking lab are verified. C22’s cohorts, funnel and physical plan explorer complete M04. C23’s verified Python trace opens M05. C24’s NumPy workbench is verified. C25’s verified DataFrame inspector is complete. C26’s merge, group and reshape lab is verified. C27’s scientific and engine comparisons complete M05. C28’s raw-CSV missingness investigation is verified. C29’s warehouse handover and shared survivorship ledger are verified. C30’s finance release check is verified. The next task is **C31: structured EDA and decision logs**. Follow the [persistent V3.1 implementation plan and queue](docs/V3_1_IMPLEMENTATION_PLAN.md). Future migration evidence is tracked lesson by lesson; neither shared styling nor a passing build counts as a lesson transformation.

## Core Content & Deployment
- [MASTER_CURRICULUM.md](MASTER_CURRICULUM.md) — Complete 12-module, 60-chapter curriculum map
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) — Multi-platform static deployment guide (**Netlify**, **Vercel**, **Render**)
- **Verification:** Run `npm run verify` (TypeScript + 60-lesson regression suite) and `npm --prefix web run build`.
