# Supabase + Netlify — Remaining Manual Steps (DAU Auth & Admin)

**Live status (updated):** the database migration, auth configuration, admin
account creation, and admin promotion are **all done** on project
`gxptylvlrszgndnmmois` ("2-deg's Project"). What remains is only Netlify-side
plus first login — about 5 minutes.

## ✅ Already done (no action needed)

- Migration applied & verified: `profiles` + `admin_audit_logs`, RLS default-deny
  (3 policies), signup auto-profile trigger, role-guard trigger, `is_admin()` /
  `is_admin_mfa()`, append-only audit log.
- "Allow new users to sign up" → **OFF** (invite-only).
- Site URL → `https://dac-k8us.netlify.app`; redirect allow-list exact, no wildcards.
- Email confirmations required; TOTP MFA enabled; phone MFA / SAML off.
- Admin user `jasveer95324@gmail.com` created (email confirmed) and promoted to
  `role = 'admin'` — recorded in `admin_audit_logs` (`role_change: user → admin`).

## 1 · Netlify env vars (~2 min)

**Site configuration → Environment variables** — add exactly:

| Key | Value |
|---|---|
| `VITE_SUPABASE_URL` | `https://gxptylvlrszgndnmmois.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd4cHR5bHZscnN6Z25kbm1tb2lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxOTYzMzQsImV4cCI6MjExMzc3MjMzNH0.6EuXaiObCCoc45VweENj52zKmXCgBs_NPZeCDOKtFCs` |

Both are public-by-design values (the anon key is protected by Postgres RLS).
The newer `sb_publishable_…` key from Supabase → Settings → API keys works too.
**Never** add the `service_role` / `sb_secret_…` key to Netlify or the frontend.

Optional flags (defaults are fine, all omitted = safest):
- `VITE_ALLOW_PUBLIC_SIGNUP` — omit (false) keeps `/signup` redirecting to `/login`.
- `VITE_REQUIRE_ADMIN_MFA` — omit (true) keeps the TOTP gate.
- `VITE_SHOW_AUTH_NAV` — omit (true) keeps the **visible** Sign in / Account /
  Admin links in the header, Explore menu, and footer. Set to `false` to hide
  them again (unlisted admin access — `/login` and `/admin` stay reachable by
  URL either way). Toggle lives in `web/src/config/auth.ts`.

## 2 · Deploy (~2 min)

**Deploys → Clear cache and deploy site** so Vite bakes the env vars into the
bundle. `netlify.toml` already ships the SPA fallback (`/* → /index.html 200`) and
security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: strict-origin-when-cross-origin`, CSP with
`connect-src 'self' https://*.supabase.co wss://*.supabase.co` and
`img-src 'self' data: blob:` (TOTP QR). The console note about the Netlify badge
iframe (`about:srcdoc`) is cosmetic — `script-src` is intentionally strict.

## 3 · Two dashboard-only auth settings (~1 min)

Not exposed to the API connector — set in **Authentication → Sign In / Providers → Email**:
- **Minimum password length** → `12` (currently 6).
- **Leaked password protection** → ON.

## 4 · First login & MFA enrollment (~2 min)

1. Open `https://dac-k8us.netlify.app` and click **Sign in** in the header,
   the Explore menu, or the footer (or go straight to `/login`).
2. Sign in → you are routed to `/mfa`.
3. Scan the QR (or paste the manual secret) with any authenticator app → enter
   the 6-digit code → `/admin` unlocks (Overview, Users, Content, Security & Settings).
   Once signed in, the header shows your email with an **Admin dashboard** link
   and **Sign out**.

## 5 · Rotate the admin password (recommended)

The initial password was shared through an insecure channel (chat), so change it
soon after first login: go to `/forgot-password`, receive the reset email, and set
a fresh 12+ character password. (Client flows enforce 12+; Supabase server
minimum is still 6 until step 3 is done.)

## 6 · Free-tier pause reminder ⏸️

Supabase pauses free projects after 7 days of inactivity. If sign-in fails with
"Unreachable" (visible on `/admin/settings`), restore the project from the
Supabase dashboard — or schedule a weekly health ping to keep it awake politely.

## Later: tighten the MFA gate server-side

Once every admin has TOTP enrolled, edit the role-guard trigger in
`supabase/migrations/001_secure_auth_admin.sql`: comment the `is_admin()` check,
uncomment the `is_admin_mfa()` block, re-run in the SQL Editor. Role changes then
require a verified second factor (aal2) at the database level.
