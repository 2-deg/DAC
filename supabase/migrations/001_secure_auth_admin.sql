-- ═══════════════════════════════════════════════════════════════════════════════
-- DAU · Data Analytics Universe — 001_secure_auth_admin.sql
-- Free-tier Supabase hardening: profiles, RLS (default deny), admin helpers,
-- audit log, privilege-escalation guards.
--
-- HOW TO RUN
--   Supabase Dashboard → SQL Editor → New query → paste this entire file → Run.
--   It is idempotent: every object is created IF NOT EXISTS / OR REPLACE, so it
--   is safe to re-run.
--
-- ⚠️  SECURITY MODEL — READ THIS
--   Client-side route guards (RequireAuth / RequireAdmin in the React app) are
--   ONLY UX conveniences. They cannot be trusted: anyone can call the Supabase
--   REST API directly with any anon key. REAL security is enforced HERE, by
--   Postgres Row Level Security: with RLS enabled and default-deny policies, a
--   non-admin who calls the API directly simply gets zero rows / permission
--   errors from the database itself.
--
--   All privileged code below runs as SECURITY DEFINER with `SET search_path =
--   public` (fixed, so a malicious `search_path` from a client request can never
--   hijack function calls).
--
-- FREE TIER ONLY: email/password auth + free TOTP (authenticator-app) MFA.
--   No phone/SMS MFA, no SAML SSO, no paid add-ons anywhere in this file.
-- ═══════════════════════════════════════════════════════════════════════════════


-- ───────────────────────────────────────────────────────────────────────────────
-- 1. PROFILES TABLE
--    One row per auth user. `id` mirrors auth.users(id) so joins are trivial and
--    RLS helpers can compare against auth.uid() directly.
-- ───────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  email       text,
  full_name   text,
  role        text NOT NULL DEFAULT 'user'
              CHECK (role IN ('user', 'admin')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS
  'One row per auth user (auto-created by trigger). role ∈ {user, admin}. RLS: users see/update only their own row; admins see all. Role changes are guarded by a trigger.';

-- Belt-and-braces: clients must never INSERT or DELETE profile rows.
-- (Rows are created by the trigger on auth.users; deletion cascades from
-- auth.users. RLS default-deny already blocks this, these REVOKEs are extra.)
REVOKE INSERT, DELETE ON TABLE public.profiles FROM anon, authenticated;
REVOKE ALL ON TABLE public.profiles FROM anon;


-- ───────────────────────────────────────────────────────────────────────────────
-- 2. ADMIN HELPERS  (SECURITY DEFINER → immune to RLS recursion)
--    `is_admin()` is the single source of truth used by every policy below.
--    Marked STABLE so Postgres can cache the result per statement.
-- ───────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  )
$$;

COMMENT ON FUNCTION public.is_admin() IS
  'True when the current JWT user has role=admin in profiles. SECURITY DEFINER to avoid RLS recursion; safe because it only reads profiles.';

-- MFA-aware admin check: admin AND the session has completed a second factor
-- (TOTP authenticator app → JWT `aal` claim = 'aal2'). Free tier: TOTP only.
CREATE OR REPLACE FUNCTION public.is_admin_mfa()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_admin()
     AND (COALESCE(auth.jwt() ->> 'aal', 'aal1') = 'aal2')
$$;

COMMENT ON FUNCTION public.is_admin_mfa() IS
  'True when is_admin() AND the JWT assurance level is aal2 (TOTP verified). Use for sensitive admin writes.';

REVOKE EXECUTE ON FUNCTION public.is_admin_mfa() FROM anon;


-- ───────────────────────────────────────────────────────────────────────────────
-- 3. AUTO-CREATE PROFILE ON SIGNUP / INVITE
--    Every new auth.users row gets a profiles row with role='user'.
--    SECURITY DEFINER because the insert happens during the auth flow, outside
--    any user session context.
-- ───────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, created_at, updated_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data ->> 'full_name',
      NEW.raw_user_meta_data ->> 'name',
      ''
    ),
    'user',           -- least privilege: nobody is born an admin
    now(),
    now()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ───────────────────────────────────────────────────────────────────────────────
-- 4. PRIVILEGE-ESCALATION GUARD (BEFORE UPDATE on profiles)
--    Blocks non-admin role changes EVEN IF a caller talks to the Supabase API
--    directly with an anon/authenticated key, bypassing the React app.
--    Also: prevents demotion of the last remaining admin (self-lockout guard)
--    and keeps updated_at fresh on every change.
-- ───────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.enforce_role_change_security()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();

  IF NEW.role IS DISTINCT FROM OLD.role THEN

    -- ─── SERVER-SIDE CONTEXT (no user JWT) ──────────────────────────────────
    -- auth.uid() is NULL when there is no end-user JWT: Supabase SQL Editor,
    -- dashboard operations, and service-role jobs. Those are trusted, privileged
    -- contexts (the SQL Editor connects as the table owner and bypasses RLS), so
    -- the guard must not fire there — otherwise admin promotion from the SQL
    -- Editor would be impossible. This is NOT a client-side hole: every PostgREST
    -- request carries a JWT. Anonymous-key requests (auth.uid() NULL) are still
    -- blocked by the RLS UPDATE policy (id = auth.uid() OR is_admin() → false),
    -- and authenticated users always have auth.uid() set, so the check below
    -- fully applies to them.
    IF auth.uid() IS NULL THEN
      RETURN NEW;
    END IF;

    -- ─── MFA REQUIREMENT TOGGLE ─────────────────────────────────────────────
    -- The active check below requires is_admin() (works before MFA enrollment).
    -- Once your admins have enrolled TOTP MFA, switch to the stricter gate by
    -- commenting the first IF and uncommenting the second. Role changes will
    -- then require a verified second factor (aal2) in the admin's session.
    --
    -- ✅ Active while MFA rollout is in progress:
    IF NOT public.is_admin() THEN
      RAISE EXCEPTION 'Only admins may change roles.'
        USING ERRCODE = '42501'; -- insufficient_privilege
    END IF;
    --
    -- 🔒 Stricter gate — uncomment once all admins have MFA (aal2):
    -- IF NOT public.is_admin_mfa() THEN
    --   RAISE EXCEPTION 'Admin MFA (aal2) required to change roles.'
    --     USING ERRCODE = '42501';
    -- END IF;
    -- ────────────────────────────────────────────────────────────────────────

    -- Last-admin guard at the database level: no client can demote the only
    -- remaining admin, so the workspace can never be locked out.
    IF OLD.role = 'admin' AND NEW.role <> 'admin' THEN
      IF NOT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE role = 'admin' AND id <> OLD.id
      ) THEN
        RAISE EXCEPTION 'Cannot remove the last remaining admin.'
          USING ERRCODE = 'P0001';
      END IF;
    END IF;

  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_role_update ON public.profiles;
CREATE TRIGGER profiles_guard_role_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_role_change_security();


-- ───────────────────────────────────────────────────────────────────────────────
-- 5. ROW LEVEL SECURITY — every table, default deny
--    Enabling RLS with NO policy = deny all. Each policy below then grants the
--    narrowest slice possible.
-- ───────────────────────────────────────────────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
-- NOTE: Do NOT use `FORCE ROW LEVEL SECURITY` here. FORCE would apply RLS to the
-- table owner (postgres), which would break the SECURITY DEFINER helpers above
-- (is_admin() itself queries this table). Plain ENABLE is the correct setting:
-- all non-owner roles (anon / authenticated) are fully subject to RLS.


DROP POLICY IF EXISTS "profiles_select_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_self_or_admin"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR (SELECT public.is_admin())   -- wrapped in (select …) → evaluated once per statement
  );

DROP POLICY IF EXISTS "profiles_update_self_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_self_or_admin"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid()
    OR (SELECT public.is_admin())
  )
  WITH CHECK (
    id = auth.uid()
    OR (SELECT public.is_admin())
  );

-- Column-level protection for the role field is enforced by the
-- enforce_role_change_security() trigger above (RLS is row-level only).
-- Users may update their own full_name/email display fields; any attempt to
-- change role without an admin session raises a database exception.

-- No INSERT policy  → nobody can forge profiles.
-- No DELETE policy  → nobody can remove profiles via API (cascades from auth.users).


-- ───────────────────────────────────────────────────────────────────────────────
-- 6. ADMIN AUDIT LOG (append-only, admin-readable)
--    Tracks role changes (automatic trigger) and any other admin actions via
--    the admin_log_action() RPC. Clients can NEVER insert/update/delete rows
--    directly — no INSERT/UPDATE/DELETE policies and table grants revoked.
-- ───────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id     uuid,                 -- auth user who performed the action (nullable for system events)
  actor_email  text,
  action       text NOT NULL,        -- e.g. 'role_change', 'content_update'
  target_type  text,                 -- e.g. 'profile', 'content'
  target_id    uuid,
  details      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Readable ONLY by admins (default deny for everyone else).
DROP POLICY IF EXISTS "admin_audit_logs_select_admin" ON public.admin_audit_logs;
CREATE POLICY "admin_audit_logs_select_admin"
  ON public.admin_audit_logs
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_admin()));

-- Append-only hardening: revoke all writes at the table level…
REVOKE INSERT, UPDATE, DELETE ON TABLE public.admin_audit_logs FROM anon, authenticated;
REVOKE ALL ON TABLE public.admin_audit_logs FROM anon;
-- …and a trigger that blocks UPDATE/DELETE even if grants are ever re-added.
CREATE OR REPLACE FUNCTION public.block_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'admin_audit_logs is append-only.'
    USING ERRCODE = '42501';
END;
$$;

DROP TRIGGER IF EXISTS admin_audit_logs_append_only ON public.admin_audit_logs;
CREATE TRIGGER admin_audit_logs_append_only
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.block_audit_mutation();

-- Auto-log every role change, capturing actor + before/after roles.
CREATE OR REPLACE FUNCTION public.audit_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    INSERT INTO public.admin_audit_logs
      (actor_id, actor_email, action, target_type, target_id, details)
    VALUES (
      auth.uid(),
      (SELECT email FROM public.profiles WHERE id = auth.uid()),
      'role_change',
      'profile',
      NEW.id,
      jsonb_build_object(
        'target_email', NEW.email,
        'old_role', OLD.role,
        'new_role', NEW.role
      )
    );
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_audit_role_change ON public.profiles;
CREATE TRIGGER profiles_audit_role_change
  AFTER UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.audit_role_change();

-- RPC for admins to log other privileged actions (future content writes, etc.).
-- The SECURITY DEFINER insert bypasses the missing INSERT policy; the is_admin()
-- check is what actually gates it.
CREATE OR REPLACE FUNCTION public.admin_log_action(
  p_action      text,
  p_target_type text DEFAULT NULL,
  p_target_id   uuid DEFAULT NULL,
  p_details     jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (SELECT public.is_admin()) THEN
    RAISE EXCEPTION 'Only admins may write audit entries.'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.admin_audit_logs
    (actor_id, actor_email, action, target_type, target_id, details)
  VALUES (
    auth.uid(),
    (SELECT email FROM public.profiles WHERE id = auth.uid()),
    p_action,
    p_target_type,
    p_target_id,
    COALESCE(p_details, '{}'::jsonb)
  );
END;
$$;

REVOKE EXECUTE ON FUNCTION public.admin_log_action(text, text, uuid, jsonb) FROM anon;
GRANT  EXECUTE ON FUNCTION public.admin_log_action(text, text, uuid, jsonb) TO authenticated;


-- ───────────────────────────────────────────────────────────────────────────────
-- 7. TEMPLATE FOR FUTURE DATABASE-BACKED CONTENT
--    DAU content is currently static (bundled JSON/markdown). When you move
--    lessons/labs/datasets into tables, copy this pattern — every content table
--    must enable RLS with public-facing reads and MFA-gated admin writes.
--
--    CREATE TABLE public.content_items (
--      id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
--      kind       text NOT NULL,           -- 'lesson' | 'lab' | 'workplace' | 'portfolio' | 'dataset'
--      title      text NOT NULL,
--      payload    jsonb NOT NULL DEFAULT '{}'::jsonb,
--      published  boolean NOT NULL DEFAULT false,
--      updated_at timestamptz NOT NULL DEFAULT now()
--    );
--    ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;
--
--    -- Public visitors read published rows:
--    CREATE POLICY "content_read_published" ON public.content_items
--      FOR SELECT TO anon, authenticated
--      USING (published OR (SELECT public.is_admin()));
--
--    -- Admin reads see drafts too:
--    CREATE POLICY "content_admin_read" ON public.content_items
--      FOR SELECT TO authenticated
--      USING ((SELECT public.is_admin()));
--
--    -- ─── MFA REQUIREMENT TOGGLE (admin writes) ──────────────────────────────
--    -- Start permissive while rolling out MFA, then tighten:
--    CREATE POLICY "content_admin_write" ON public.content_items
--      FOR ALL TO authenticated
--      USING ((SELECT public.is_admin()))              -- ← rollout phase
--      WITH CHECK ((SELECT public.is_admin()));
--    -- Once MFA is enabled everywhere, switch the two is_admin() calls to
--    -- public.is_admin_mfa() so writes require a verified TOTP factor (aal2):
--    --   USING ((SELECT public.is_admin_mfa()))
--    --   WITH CHECK ((SELECT public.is_admin_mfa()))
--    -- ─────────────────────────────────────────────────────────────────────────
-- ───────────────────────────────────────────────────────────────────────────────


-- ═══════════════════════════════════════════════════════════════════════════════
-- 8. PROMOTE YOUR FIRST ADMIN — run AFTER creating yourself via Dashboard invite
--
--   Easiest path: open supabase/promote_admin.sql (it already has the email
--   filled in) and run it in the SQL Editor after creating that user in
--   Authentication → Users. It is idempotent.
--
--   Or run the generic snippet below with your email substituted (matches
--   case-insensitively). The role-guard trigger deliberately allows this when
--   there is no user JWT (SQL Editor context): auth.uid() IS NULL → skip.
--   Client requests always carry a JWT and stay fully guarded.
--
--   Step 1: Supabase Dashboard → Authentication → Users → "Add user" →
--           "Send invitation", using your real email. Complete the invite email.
--   Step 2: Run exactly ONE of the snippets below in the SQL Editor:
--
--   UPDATE public.profiles
--      SET role = 'admin', updated_at = now()
--    WHERE lower(email) = lower('you@example.com');
--
--   …or, if you already know the user's uuid:
--
--   UPDATE public.profiles
--      SET role = 'admin', updated_at = now()
--    WHERE id = '00000000-0000-0000-0000-000000000000'::uuid;
--
--   Step 3: Verify (should return role = 'admin'):
--
--   SELECT id, email, role, created_at FROM public.profiles ORDER BY created_at;
--
--   Then sign in at /login on the site; you will be routed through /mfa to
--   enroll TOTP MFA before /admin unlocks.
-- ═══════════════════════════════════════════════════════════════════════════════
