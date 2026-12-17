# Data Analytics Universe (DAU) — Interactive Learning Platform

**Data Analytics Universe (DAU)** is a complete, original, evidence-grounded interactive data analytics learning platform designed to take learners from absolute beginner to senior professional data analyst.

## Visual Identity & Frontend Architecture (Authorized Redesign)
- **Editorial Engineering Aesthetic:** Inspired by Fanout.sh and Linear — calm, high-contrast dark (`#0B0D10` / `#111418` / `#171B20` / `#8AB4F8`), editorial light (`#FAFAFA` / `#F1F3F5` / `#FFFFFF` / `#2563EB`), and warm sepia (`#F8F3E8`) themes with `1px` hairline borders.
- **Full Creative & Architectural Freedom:** The frontend (`web/`) is authorized for complete structural re-engineering, device-specific responsive layouts (mobile-first vertical journeys, desktop knowledge maps), and modern interaction design.
- **100% Educational Content Preservation:** All 60 canonical lessons (`M01`–`M12`), 6 interactive studios, 66 MCQs, 12 industry case studies, 6 portfolio briefs, and BazaarPulse Commerce datasets (`sql/bazaarpulse.db`, CSVs, Excel workbooks) are preserved intact.
- **Recurring Cast (BazaarPulse Commerce):** Mira Nair (Junior Analyst), Arjun Mehta (Principal Mentor), Tara Kapoor (VP of Growth), Dev Sharma (Senior Data Engineer), and Pixel (Data Doodle mascot).

## Planning & Audit Documentation
- [docs/FRONTEND_REDESIGN_MASTER_PLAN.md](docs/FRONTEND_REDESIGN_MASTER_PLAN.md) — Phased frontend re-engineering plan
- [docs/FRONTEND_REDESIGN_PROGRESS.md](docs/FRONTEND_REDESIGN_PROGRESS.md) — Live checkpoint tracker
- [docs/REPOSITORY_FILE_INVENTORY.md](docs/REPOSITORY_FILE_INVENTORY.md) — Complete 223-file repository inventory
- [docs/FRONTEND_CONSTRAINT_AUDIT.md](docs/FRONTEND_CONSTRAINT_AUDIT.md) — Resolved project-level design conflicts
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — Color, typography, and layout tokens

## Core Content & Deployment
- [MASTER_CURRICULUM.md](MASTER_CURRICULUM.md) — Complete 12-module, 60-chapter curriculum map
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) — Multi-platform static deployment guide (**Netlify**, **Vercel**, **Render**)
- **Production Website (Netlify):** `https://dac-k8us.netlify.app` *(currently behind Netlify Team Protection — requires invited Netlify account or disabling Team Protection in Netlify site settings for public access)*
- **Latest Production Merge (`main`):** PR #9 merged at `b143ed3e1d5ebc3b7ec2df926965c5a2d07c72f4` — `Production Build & Content Verification` passed ([Run `50143977531`](https://github.com/2-deg/DAC/actions/runs/50143977531)) and Playwright 15-route × 9-viewport matrix passed 135/135 checks ([Run `50143414314`](https://github.com/2-deg/DAC/actions/runs/50143414314)).
- **Verification:** Run `npm run verify` (TypeScript + 60-lesson regression suite) and `npm --prefix web run build`.
