# Supabase + Netlify Setup Checklist — DAU Auth & Admin (Free Tier, $0)

Everything code-side is done. Complete these **manual** steps once, in order.
Total time: ~15 minutes. Uses only free-tier features (no SMS MFA, no SAML, no add-ons).

---

## 1 · Create the Supabase project (~2 min)

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Name it (e.g. `dau-prod`), set a strong DB password (store it in a password manager — **not** in git), pick the region closest to your users.
3. Free plan — no payment method needed.

## 2 · Run the database migration (~1 min)

1. Open **SQL Editor** → **New query**.
2. Paste the full contents of [`supabase/migrations/001_secure_auth_admin.sql`](../supabase/migrations/001_secure_auth_admin.sql) → **Run**.
   - Idempotent — safe to re-run. It creates `profiles`, `admin_audit_logs`, RLS policies (default deny), the privilege-escalation trigger, the auto-profile trigger, and the `is_admin()` / `is_admin_mfa()` helpers.

## 3 · Configure Supabase Auth (all free) (~5 min)

**Authentication → Users → "Allow new users to sign up": OFF.**
Only users you invite from the Dashboard can get accounts. (The app's `/signup` route is also disabled via `ALLOW_PUBLIC_SIGNUP = false`.)

**Authentication → Sign In / Providers → Email:**
- ✅ **Confirm email** — ON.
- **Minimum password length** — set to `12` (the UI enforces 12 too).
- ✅ **Leaked password protection** — ON (free).

**Authentication → Factors (MFA):**
- ✅ **TOTP (app-based)** — enabled (on by default; verify the toggle). No SMS anywhere.

**Authentication → URL Configuration:**
- **Site URL:** `https://dac-k8us.netlify.app`
- **Redirect URLs** — add exactly these (no wildcards!):
  ```
  https://dac-k8us.netlify.app
  https://dac-k8us.netlify.app/login
  https://dac-k8us.netlify.app/reset-password
  http://localhost:5173/login
  http://localhost:5173/reset-password
  ```

**Authentication → Emails → Templates** (one-time, makes invites & resets land on the right page):
- **Invite user** template — set the button link to:
  ```
  {{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=invite
  ```
- **Reset password** template — set the button link to:
  ```
  {{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery
  ```
  (The app also passes its own `redirectTo` for resets, so recovery works even without this edit; the invite template edit is what makes invited admins land on a password-setup page.)

## 4 · Invite yourself & promote the first admin (~2 min)

1. **Authentication → Users → Add user → Send invitation** using your real email → accept the email → you'll land on `/reset-password` to set your password (min 12 chars).
2. **SQL Editor** — run the "promote your first admin" snippet from the bottom of the migration (also printed here — substitute your email):
   ```sql
   UPDATE public.profiles
      SET role = 'admin', updated_at = now()
    WHERE lower(email) = lower('you@example.com');
   ```
3. Sign in on the site → you'll be routed through `/mfa` to enroll your authenticator (Google Authenticator, 1Password, Authy, Bitwarden — all work) → then `/admin` unlocks.
4. Once **all** admins have TOTP enrolled, flip the MFA toggle inside the migration file: comment the `is_admin()` check in `enforce_role_change_security()` and uncomment the `is_admin_mfa()` block. Role changes then *require* a verified second factor at the database level.

## 5 · Netlify (~5 min)

**Site configuration → Environment variables** — add exactly these (values from **Supabase → Project Settings → API**):

| Key | Value | Notes |
|---|---|---|
| `VITE_SUPABASE_URL` | `https://<your-project-ref>.supabase.co` | public by design |
| `VITE_SUPABASE_ANON_KEY` | `<anon/public key>` | public by design (protected by RLS) |
| `VITE_ALLOW_PUBLIC_SIGNUP` | *(omit or `false`)* | invite-only default |
| `VITE_REQUIRE_ADMIN_MFA` | *(omit or `true`)* | MFA gate on by default |

> ⚠️ **Never** add the `service_role` key to Netlify's build env vars or anywhere in the frontend — anything with the `VITE_` prefix ships in the public bundle. If you ever need `service_role`, it belongs only in server-side functions.

**Deploy:** push this branch → Netlify auto-deploys. `netlify.toml` already includes:
- SPA fallback (`/* → /index.html 200`) so `/login`, `/mfa`, `/admin/*` survive hard refresh.
- Security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and a CSP whose `connect-src` allows `https://*.supabase.co wss://*.supabase.co` (optionally tighten to your exact project host after setup).

**Verify after deploy:** visit `https://dac-k8us.netlify.app/admin` signed out → you should be redirected to `/login`.

## 6 · Free-tier pause reminder ⏸️

Supabase **pauses free projects after 7 days of inactivity**. When paused, sign-in fails with a connection error and the admin Settings page shows "Auth service: Unreachable".

- **Unpause:** Supabase Dashboard → your project → **Restore project** (~1 min, free).
- **Keep it awake, cleanly:** schedule a weekly ping instead of a high-frequency hack. Example GitHub Action:
  ```yaml
  # .github/workflows/ping-supabase.yml
  name: ping-supabase
  on:
    schedule:
      - cron: "0 9 * * 1"   # Mondays 09:00 UTC
  jobs:
    ping:
      runs-on: ubuntu-latest
      steps:
        - run: curl -fsS -H "apikey: ${{ secrets.SUPABASE_ANON_KEY }}" "${{ secrets.SUPABASE_URL }}/auth/v1/health"
  ```
  Store `SUPABASE_URL` / `SUPABASE_ANON_KEY` as GitHub repo secrets (the anon key is public anyway). One request per week is the polite, low-traffic way to prevent pauses — or simply restore manually when you notice.

---

## Security model recap

- **Client-side guards (`RequireAuth` / `RequireAdmin`) are UX only.** Real security is enforced by **Postgres RLS**: default-deny policies, an `is_admin()` helper, a trigger that blocks non-admin role changes (even via direct API calls), a last-admin lockout guard at the DB level, and an append-only audit log readable only by admins.
- Users can read/update only their own profile rows; roles can never be self-assigned.
- Tokens are handled exclusively by supabase-js's built-in session storage — no manual `localStorage` tokens, no `dangerouslySetInnerHTML` in any new code.
- The Content panel is read-only because content is static today; when content moves into Supabase, use the RLS template in migration section 7 (with the same `is_admin_mfa()` toggle pattern).
