# Data Analytics Universe (DAU) — Interactive Learning Platform

**Data Analytics Universe (DAU)** is a complete, original, evidence-grounded interactive data analytics learning platform designed to take learners from absolute beginner to senior professional data analyst.

## Frontend V2

[Creative Direction V2](docs/FRONTEND_CREATIVE_DIRECTION_V2.md) is the authoritative visual specification and supersedes previous frontend visual plans, design tokens and presentation acceptance criteria. Frontend appearance and presentation architecture may change; educational content and working functionality must be preserved.

**Checkpoint:** Phase 5 knowledge atlas and shared lesson foundation implemented; Phase 6: inference laboratory implemented; workbook and laboratory navigation implemented; all six studios have targeted V2 workspaces; Phase 7 case desk implemented; M01–M04 exhibits implemented (22 of 60 lessons); All 60 lessons have exhibits; all five application routes have V2 treatments; RC3 optimization implemented; immutable certification underway ([release certification](docs/V2_FINAL_RELEASE_CERTIFICATION.md)). The [unified prototype](/concept/unified) and [persistent implementation plan](docs/FRONTEND_V2_IMPLEMENTATION_PLAN.md) track the approved direction. See [implementation captures](docs/visual-v2/implementation/README.md).

## Core Content & Deployment
- [MASTER_CURRICULUM.md](MASTER_CURRICULUM.md) — Complete 12-module, 60-chapter curriculum map
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) — Multi-platform static deployment guide (**Netlify**, **Vercel**, **Render**)
- **Verification:** Run `npm run verify` (TypeScript + 60-lesson regression suite) and `npm --prefix web run build`.
