# V2 deployment compatibility — configuration reviewed, providers unverified

| Provider | Checked-in settings | Status |
|---|---|---|
| Netlify | `web` base; `npm ci && npm run build`; publishes `dist`; Node 22; SPA fallback and WASM headers | Configuration inspected. No RC2 Netlify deployment tested. |
| Vercel | Repo-root config installs and builds `web`, publishes `web/dist`, rewrites to `/index.html`; `web/vercel.json` also contains an SPA rewrite | Configuration inspected. Verify the actual Vercel project root and Node choice before deploy. No live Vercel test. |
| Render | Static service publishes `web/dist`; clean web install/build; Node 22; SPA rewrite; pull-request previews enabled in blueprint | Configuration inspected. No live Render test. |

RC local preview served the application shell on direct nested lesson and studio URLs, loaded SQLite WASM, refreshed the canonical lesson URL, and downloaded an actual nonempty CSV rather than SPA HTML. No required runtime environment variable was found in those scenarios. A local Vite response is not proof that a provider applies its rewrites and asset precedence correctly.

Production Netlify access was protected in the prior audit; RC2 is not deployed there. After a review PR is warranted, verify the provider preview's published commit, direct nested URL and refresh, JS and WASM MIME types, and real CSV/workbook downloads. Do not change provider access settings as part of certification.
