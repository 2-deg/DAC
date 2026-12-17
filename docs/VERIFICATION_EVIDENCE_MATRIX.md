# Verification Evidence Matrix — Data Analytics Universe

| Verification Layer | Tool / Runner | Scope | Status | Evidence Link / Output |
| :--- | :--- | :--- | :--- | :--- |
| **Content & Lesson Regression** | `npm run verify` (`scripts/verify_all_60_lessons.mjs`) | All 60 lessons (`L01_C01`–`L60_C60`), Markdown tables, Mermaid blocks, `SRC-xxx` references | **PASS** | 60/60 lessons pass locally & in CI (`50143414771` on PR #9, `50143977531` on `main`) |
| **TypeScript & Production Build (PR #9)** | `tsc -b && vite build` | Entire `web/` SPA bundle on `45a5679` | **PASS** | `https://github.com/2-deg/DAC/actions/runs/50143414771/job/154621524054` |
| **Responsive & Visual Browser Matrix (PR #9)** | GitHub Actions Playwright Chromium (`.github/workflows/visual-verify.yml`) | 15 routes × 9 viewports (`320, 360, 390, 412, 768, 1024, 1280, 1440, 1920px`) = **135 checks** | **PASS** | **0 horizontal overflows**, **0 console errors**, **0 page errors**, **0 HTTP 404s** (`https://github.com/2-deg/DAC/actions/runs/50143414314/job/154621522486`) |
| **Visual Screenshot & JSON Report Artifacts** | `actions/upload-artifact@v4` (`visual-verification-screenshots`) | Full-page screenshots at `320px`, `390px`, `768px`, `1280px`, `1440px` + `report.json` | **PASS** | Uploaded on run `50143414314` |
| **Main Branch Production Build** | GitHub Actions `Production Build & Content Verification` | Merge commit `b143ed3e1d5ebc3b7ec2df926965c5a2d07c72f4` on `main` | **PASS** | `https://github.com/2-deg/DAC/actions/runs/50143977531/job/154623526388` (22s) |
| **Production Website (Netlify)** | `https://dac-k8us.netlify.app` | Live production site | **PROTECTED (Team Protection)** | Netlify site is private (`Team protection`); unauthenticated HTTP inspection is blocked until Team Protection is disabled in Netlify settings |
