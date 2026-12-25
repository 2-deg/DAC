# Supabase + Netlify — Final Go-Live Steps (DAU Auth & Admin)

**Diagnosis (audited):** the repository code and build config are verified
correct — the live "Authentication is not configured" banner means the two
Netlify environment variables are not yet present in the production build
(not set, not enabled for Production, or the site was not rebuilt after
setting them). Vite bakes `VITE_*` variables in **at build time**, so a
"Clear cache and deploy site" run after adding them is mandatory.

Repo audit results:
- ✅ The only env reads are `import.meta.env.VITE_SUPABASE_URL` and
  `import.meta.env.VITE_SUPABASE_ANON_KEY` (`web/src/lib/supabase.ts`) — no
  `process.env`, no `NEXT_PUBLIC_*`, no mismatched names.
- ✅ `.env.example` lists exactly those names; `.env` / `.env.*` are gitignored
  (only `.env.example` is tracked).
- ✅ No hardcoded URL / key / password / `service_role` anywhere in the repo.
- ✅ No `envPrefix` or `define` overrides in `vite.config.ts` — default `VITE_`
  inlining intact.
- ✅ `netlify.toml` contains **no** `VITE_*` entries — it cannot override or
  shadow Dashboard variables.
- ✅ CSP: `connect-src 'self' https://*.supabase.co wss://*.supabase.co` and
  `img-src 'self' data: blob:` (TOTP QR) — auth + realtime work in production.
- ✅ SPA fallback (`/* /index.html 200` + `public/_redirects`) covers `/login`,
  `/mfa`, `/admin`, `/forgot-password`, `/reset-password` on hard refresh.
- ✅ Verified locally: a production build with placeholder env vars inlines both
  values into the bundle, the banner disappears, and the Sign in button enables
  (covered by automated checks). Without vars the build still succeeds and the
  pages degrade to the clear banner (never a blank screen).
- ✅ `/forgot-password` shows the same banner as `/login` when unconfigured.

## Step 1 · Copy the values from Supabase (~1 min)

Supabase Dashboard → project **2-deg's Project** → **Project Settings → API**:
- **Project URL** → `https://gxptylvlrszgndnmmois.supabase.co`
- **anon / publishable** key (Project Settings → **API Keys**) → copy the
  public anon key (legacy `eyJ…` anon key or the newer `sb_publishable_…` —
  either works; both are public-by-design, guarded by RLS).

Never copy the `service_role` / `sb_secret_…` key. Nothing secret ever goes
into the frontend.

## Step 2 · Add them in Netlify (~2 min)

Netlify → **Site configuration → Environment variables → Add a variable**:
- Key: `VITE_SUPABASE_URL` · Value: the Project URL from step 1
- Key: `VITE_SUPABASE_ANON_KEY` · Value: the anon key from step 1

Make sure both are **enabled for the Production context** (and Build scope —
the default). No other variables are required; optional flags:
- `VITE_ALLOW_PUBLIC_SIGNUP` — omit (invite-only default).
- `VITE_REQUIRE_ADMIN_MFA` — omit (TOTP gate on).
- `VITE_SHOW_AUTH_NAV` — omit (auth links visible).

## Step 3 · Rebuild (~2 min)

Netlify → **Deploys → Trigger deploy → Clear cache and deploy site**.
Vite inlines env vars at build time, so the banner disappears only after this
rebuild. Verify: open the site → `Sign in` (header/Explore/footer) → the form
is enabled with no banner.

## Already done — no action needed

- ✅ Database migration applied live (profiles, audit log, RLS, triggers, helpers).
- ✅ Auth config: signup disabled, Site URL + exact redirect allow-list, TOTP on.
- ✅ **`jasveer95324@gmail.com` already exists** (email confirmed) and is already
  `role = 'admin'` (recorded in `admin_audit_logs`) — you do **not** need to
  create the user or run the promotion SQL again.
- ⚠️ Password rotation recommended: the initial admin password was shared
  through chat. After first login, change it via `/forgot-password` (email
  reset flow, 12+ characters), or set a new one from Dashboard →
  Authentication → Users → the user row.

## After go-live (recommended)

- Supabase Dashboard → Authentication → Sign In / Providers → Email:
  **Minimum password length → 12**, **Leaked password protection → ON**
  (dashboard-only toggles).
- First admin login: `Sign in` → `/mfa` → scan the QR with any authenticator
  app → `/admin` unlocks.
- Free-tier pause: Supabase pauses free projects after 7 days of inactivity —
  restore from the dashboard if sign-in ever reports "Unreachable"
  (visible on `/admin/settings`).
