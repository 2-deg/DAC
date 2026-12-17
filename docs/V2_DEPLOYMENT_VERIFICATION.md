# V2 deployment verification — hosted app access blocked

| Provider | Checked-in settings | Status |
|---|---|---|
| Netlify | `web` base; `npm ci && npm run build`; publishes `dist`; Node 22; SPA fallback and WASM headers | Configuration inspected. No RC2 Netlify deployment tested. |
| Vercel | Repo-root config installs and builds `web`, publishes `web/dist`, rewrites to `/index.html`; `web/vercel.json` also contains an SPA rewrite | Configuration inspected. Verify the actual Vercel project root and Node choice before deploy. No live Vercel test. |
| Render | Static service publishes `web/dist`; clean web install/build; Node 22; SPA rewrite; pull-request previews enabled in blueprint | Configuration inspected. No live Render test. |

RC local preview served the application shell on direct nested lesson and studio URLs, loaded SQLite WASM, refreshed the canonical lesson URL, and downloaded an actual nonempty CSV rather than SPA HTML. No required runtime environment variable was found in those scenarios. A local Vite response is not proof that a provider applies its rewrites and asset precedence correctly.

Production Netlify access was protected in the prior audit; RC2 is not deployed there. After a review PR is warranted, verify the provider preview's published commit, direct nested URL and refresh, JS and WASM MIME types, and real CSV/workbook downloads. Do not change provider access settings as part of certification.

## RC3 review and provider evidence

- [Review PR #10](https://github.com/2-deg/DAC/pull/10) is open and unmerged at `34fdbd232b2611f6a1680523d1207554676c698a`.
- [GitHub Actions production build, push](https://github.com/2-deg/DAC/actions/runs/50161933039) passed on that exact SHA. The [PR production-build run](https://github.com/2-deg/DAC/actions/runs/50161941510) also passed; its head metadata is the same SHA. The PR workflow may check out GitHub's test merge ref, so it is distinct from the exact-commit push evidence.
- Netlify's commit status is **Deploy Preview ready** for the exact SHA. [Deploy record](https://app.netlify.com/projects/dac-k8us/deploys/6b24540b1c1dc9e92542de1f) · [preview](https://deploy-preview-10--dac-k8us.netlify.app/). The provider reported passing header and redirect checks; its page-change check was skipped, not passed.
- Anonymous requests to the preview homepage, direct C53 lesson and SQL studio URL all led to **Team Protection** rather than app content. As a result, hosted rendering, nested routing/refresh, all six studios, SQLite WASM execution, downloads, mobile navigation, theme, search and browser console/network behaviour remain **unverified on Netlify**. No permissions changed. The protection page requests sign-in with an invited account; this session had no authenticated preview access.
- The [immutable local deployment control](release-evidence/rc3-local-deployment-smoke.log) passed the homepage, mobile Explore menu, direct C53 and refresh, six studio routes, real SQLite query, CSV download, theme persistence, global search and monitored browser/network checks. WASM was `application/wasm` (688,280 bytes), clean-orders CSV was `text/csv` (32,912 bytes), and the XLSX asset returned a 7,310-byte ZIP-format workbook (Vite preview did not supply a MIME type). Direct C53 and homepage returned the same local SPA shell. These are not hosted results.
- **Vercel:** root and web-specific rewrites/configuration reviewed; no hosted test. **Render:** static build, publish path and rewrite configuration reviewed; no hosted test.
- The [PR visual workflow](https://github.com/2-deg/DAC/actions/runs/50161941482) passed on the same PR head metadata: its 15-route × 9-width smoke check, prototype checks and artifact upload succeeded. It is separate from the 2,133-visit local RC3 matrix. GitHub reported the Node 20 actions-runtime deprecation warning; this did not fail the run.

## RC4 final-review deployment gate

The [RC4 source and artifact identifiers](V2_FINAL_RELEASE_CERTIFICATION.md#rc4-immutable-focus-fix-candidate) supersede RC3 for the focus fix only. Historical Netlify and Actions observations above belong to RC3. The [RC4 local deployment control](release-evidence/rc4-local-deployment-smoke.log) passed, but is not hosted validation. Use [PR #10 checks](https://github.com/2-deg/DAC/pull/10/checks) to distinguish the final head's builds from the historical checks. The [Netlify preview](https://deploy-preview-10--dac-k8us.netlify.app/) requires authorized access for hosted browser sign-off; no account or access settings have been changed. Vercel and Render remain configuration-only. Final human visual approval is required; do not merge.
