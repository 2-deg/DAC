# Supabase + Netlify — Remaining Manual Steps (DAU Auth & Admin)

**Live status (updated):** the database migration and the Supabase auth
configuration have already been applied to project `gxptylvlrszgndnmmois`
("2-deg's Project") via the Supabase connector. What remains is below —
about 10 minutes total.

## ✅ Already done (no action needed)

- Migration applied & verified: `profiles` + `admin_audit_logs`, RLS default-deny
  (3 policies), signup auto-profile trigger, role-guard trigger, `is_admin()` /
  `is_admin_mfa()`, append-only audit log.
- "Allow new users to sign up" → **OFF** (invite-only).
- Site URL → `https://dac-k8us.netlify.app`.
- Redirect URLs → `https://dac-k8us.netlify.app`, `/login`, `/reset-password`
  (+ localhost dev equivalents). No wildcards.
- Email confirmations required (auto-confirm off); TOTP MFA enabled,
  phone MFA / SAML off.

## 1 · Create the admin user in Supabase (~2 min)

Dashboard → **Authentication → Users → Add user → Create new user**
- Email: `jasveer95324@gmail.com`
- Create a **new strong password** (12+ characters) — share it privately; never commit it.
- ✅ **Auto Confirm User**: ON.

## 2 · Promote to admin (~1 min)

Dashboard → **SQL Editor** → paste [`supabase/promote_admin.sql`](../supabase/promote_admin.sql) → Run.
Idempotent; the final SELECT should return one row with `role = 'admin'`.
(If you ask the agent in a later session, it can also run this via the connector.)

## 3 · Two dashboard-only auth settings (~1 min)

These are not exposed to the API connector — set them in the Dashboard
(**Authentication → Sign In / Providers → Email**):
- **Minimum password length** → `12` (currently 6).
- **Leaked password protection** → ON (currently off).

## 4 · Netlify env vars (~2 min)

**Site configuration → Environment variables** — add exactly:

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://gxptylvlrszgndnmmois.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | the **anon / publishable** key from Supabase → Project Settings → API keys |

Both are public by design (guarded by RLS). **Never** add the `service_role` key
here or anywhere in the frontend.

Optional flags (defaults are fine):
- `VITE_ALLOW_PUBLIC_SIGNUP` — omit (false) keeps `/signup` redirecting to `/login`.
- `VITE_REQUIRE_ADMIN_MFA` — omit (true) keeps the TOTP gate.
- `VITE_SHOW_AUTH_NAV` — omit (false) keeps Sign In / Admin / Sign Out links
  **hidden** from the header (unlisted admin access; reach `/login` by URL).
  Set to `true` to show the links. Toggle lives in `web/src/config/auth.ts`.

## 5 · Deploy (~2 min)

Trigger **Deploys → Clear cache and deploy site** so Vite bakes the env vars
into the bundle. `netlify.toml` already ships the SPA fallback (`/* → /index.html 200`,
so `/login`, `/mfa`, `/admin`, `/forgot-password`, `/reset-password` all return 200
on hard refresh) and the security headers: `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
CSP with `connect-src 'self' https://*.supabase.co wss://*.supabase.co` and
`img-src 'self' data: blob:` (TOTP QR code).

Note: the console error about an inline script in the Netlify badge iframe
(`about:srcdoc`) is cosmetic — `script-src` is intentionally strict.

## 6 · First login & MFA enrollment (~2 min)

1. Go to `https://dac-k8us.netlify.app/login` (nav links are hidden by default).
2. Sign in with the admin account → you are routed to `/mfa`.
3. Scan the QR code with any authenticator app (Google Authenticator, 1Password,
   Authy, Bitwarden) or paste the manual secret → enter the 6-digit code.
4. `/admin` unlocks: Overview, Users, Content, Security & Settings.

## 7 · Free-tier pause reminder ⏸️

Supabase pauses free projects after 7 days of inactivity. If sign-in starts
failing with "Unreachable" (visible on `/admin/settings`), restore the project
from the Supabase dashboard, or set a weekly health ping (see git history /
previous checklist) to keep it awake politely.

## Later: tighten the MFA gate server-side

Once every admin has TOTP enrolled, edit
`supabase/migrations/001_secure_auth_admin.sql`'s role-guard trigger: comment the
`is_admin()` check and uncomment the `is_admin_mfa()` block, then re-run it in the
SQL Editor. Role changes will then require a verified second factor (aal2) at the
database level.
