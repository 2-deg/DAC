# Verification Evidence Matrix — Data Analytics Universe

| Verification Layer | Tool / Runner | Scope | Status | Evidence Link / Output |
| :--- | :--- | :--- | :--- | :--- |
| **Content & Lesson Regression** | `npm run verify` (`scripts/verify_all_60_lessons.mjs`) | All 60 lessons (`L01_C01`–`L60_C60`), Markdown tables, Mermaid blocks, `SRC-xxx` references | **PASS** | 60/60 lessons pass locally & in CI (`verify-build` run `50142902322`) |
| **TypeScript & Production Build** | `tsc -b && vite build` | Entire `web/` SPA bundle | **PASS** | Clean build in `verify-build` (`https://github.com/2-deg/DAC/actions/runs/50142902322/job/154619711674`) |
| **Responsive & Visual Browser Matrix** | GitHub Actions Playwright Chromium (`.github/workflows/visual-verify.yml`) | 15 routes × 9 viewports (`320, 360, 390, 412, 768, 1024, 1280, 1440, 1920px`) = **135 checks** | **PASS** | **0 horizontal overflows**, **0 console errors**, **0 page errors**, **0 HTTP 404s** (`https://github.com/2-deg/DAC/actions/runs/50142902381/job/154619711626`) |
| **Visual Screenshot & JSON Report Artifacts** | `actions/upload-artifact@v4` (`visual-verification-screenshots`) | Full-page screenshots at `320px`, `390px`, `768px`, `1280px`, `1440px` + `report.json` | **PASS** | Uploaded on run `50142902381` |
| **Live Production Preview Deployment** | Netlify Deploy Preview (PR #9) | Built SPA served over HTTPS with SPA fallback rules | **PASS** | `https://deploy-preview-9--dac-k8us.netlify.app` |
