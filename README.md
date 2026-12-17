# Data Analytics Universe (DAU) — Interactive Learning Platform

**Data Analytics Universe (DAU)** is a complete, original, evidence-grounded interactive data analytics learning platform designed to take learners from absolute beginner to senior professional data analyst.

## Frontend V2

[Creative Direction V2](docs/FRONTEND_CREATIVE_DIRECTION_V2.md) is the authoritative visual specification and supersedes previous frontend visual plans, design tokens and presentation acceptance criteria. Frontend appearance and presentation architecture may change; educational content and working functionality must be preserved.

**Checkpoint:** Unified Analytical Universe is approved; Phase 3 shell and design system in development at `/concept/unified`. The [prototype selector](/concept) retains all three independent directions. See the [visual evidence](docs/visual-v2/README.md), [restriction audit](docs/CREATIVE_RESTRICTION_AUDIT.md), and [persistent implementation plan](docs/FRONTEND_V2_IMPLEMENTATION_PLAN.md). The existing homepage remains in place.

## Core Content & Deployment
- [MASTER_CURRICULUM.md](MASTER_CURRICULUM.md) — Complete 12-module, 60-chapter curriculum map
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) — Multi-platform static deployment guide (**Netlify**, **Vercel**, **Render**)
- **Verification:** Run `npm run verify` (TypeScript + 60-lesson regression suite) and `npm --prefix web run build`.
