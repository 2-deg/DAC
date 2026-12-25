-- ═══════════════════════════════════════════════════════════════════════════════
-- DAU — promote_admin.sql
-- Grants the admin role to the account below. Run this in the Supabase SQL
-- Editor AFTER the user exists in Authentication → Users.
--
-- Prerequisites (in order):
--   1. supabase/migrations/001_secure_auth_admin.sql has been applied
--      (it creates public.profiles and the role-guard triggers).
--   2. The user was created in Supabase Dashboard → Authentication → Users →
--      Add user → Create new user (strong password, Auto Confirm User = on).
--
-- Idempotent: safe to run more than once.
--   • If a profile row already exists (the normal case — the signup trigger
--     creates it automatically), ON CONFLICT flips its role to 'admin'.
--   • If the profile row is somehow missing, it is inserted as admin.
--
-- Why this works from the SQL Editor: the role-guard trigger
-- (enforce_role_change_security) skips enforcement when auth.uid() IS NULL —
-- i.e. when there is no end-user JWT, as in the SQL Editor. Client-side
-- requests always carry a JWT and remain fully guarded (trigger + RLS).
--
-- To promote a DIFFERENT email, replace the address in the WHERE clause.
-- ═══════════════════════════════════════════════════════════════════════════════

INSERT INTO public.profiles (id, email, role)
SELECT id, email, 'admin'
FROM auth.users
WHERE email = 'jasveer95324@gmail.com'
ON CONFLICT (id) DO UPDATE SET role = 'admin', updated_at = now();


-- ── Verify: should return one row with role = 'admin' ─────────────────────────
SELECT id, email, role
FROM public.profiles
WHERE email = 'jasveer95324@gmail.com';

-- If the SELECT returns ZERO rows, the auth user does not exist yet — create it
-- in Authentication → Users first, then re-run this file.
