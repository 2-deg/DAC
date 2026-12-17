# Data Analytics Universe (DAU) — Interactive Learning Platform

**Data Analytics Universe (DAU)** is a complete, original, evidence-grounded interactive data analytics learning platform designed to take learners from absolute beginner to senior professional data analyst.

## Frontend V3 — Signal Field prototype

[Creative Direction V3](docs/FRONTEND_CREATIVE_DIRECTION_V3.md) supersedes earlier **visual** prescriptions. V3 changes the homepage and shared identity only. The 60 lessons, six studios, datasets and application workflows remain in place. The prototype is awaiting human visual approval, not a production release.

- [Desktop capture](docs/visual-v3/homepage-1440.jpg) · [mobile capture](docs/visual-v3/homepage-390.jpg) · [short interaction recording](docs/visual-v3/homepage-motion.mp4)
- Preview locally: `npm --prefix web ci`, then `npm --prefix web run dev`.
- V2 production baseline and historical evidence: [RC4 certification](docs/V2_FINAL_RELEASE_CERTIFICATION.md), [V2 direction](docs/FRONTEND_CREATIVE_DIRECTION_V2.md), [V2 captures](docs/visual-v2/implementation/README.md). Original concept routes remain at `/concept`.

## Core Content & Deployment
- [MASTER_CURRICULUM.md](MASTER_CURRICULUM.md) — Complete 12-module, 60-chapter curriculum map
- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) — Multi-platform static deployment guide (**Netlify**, **Vercel**, **Render**)
- **Verification:** Run `npm run verify` (TypeScript + 60-lesson regression suite) and `npm --prefix web run build`.
