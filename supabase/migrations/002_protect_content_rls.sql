-- ═══════════════════════════════════════════════════════════════════════════════
-- DAU — 002_protect_content_rls.sql
-- OPTIONAL backend content protection. Run this ONLY when you are ready to
-- move lesson/dataset/scenario content out of the static frontend bundle and
-- into the database. Applying it today is safe and non-breaking: it creates
-- empty tables and does not touch any existing app behavior.
--
-- WHY THIS MATTERS
--   Today all lesson/dataset/scenario content ships inside the static JS
--   bundle (src/data/*.json → dist/assets/*.js). The RequireAuth route gate is
--   UX only — the bytes are publicly downloadable from the deployed JS files.
--   True protection requires the content to live server-side behind RLS, with
--   the app fetching it after login.
--
-- POLICY SHAPE (mirrors 001_secure_auth_admin.sql conventions)
--   SELECT:    authenticated users only. anon gets NOTHING except rows
--              explicitly marked is_preview = true (freemium previews — leave
--              everything false today and nothing is public).
--   WRITE:     admins only — public.is_admin(); switch to public.is_admin_mfa()
--              via the toggle below once all admins have TOTP (aal2).
--   RLS is ENABLED on every table = default deny before policies apply.
--
-- MIGRATION STEPS WHEN READY (high level)
--   1. Run this file in the Supabase SQL Editor.
--   2. Import content: insert one row per lesson —
--        INSERT INTO public.lessons (slug, title, module_id, chapter_id,
--          difficulty, estimated_minutes, payload, published)
--        SELECT lesson_id, title, module_id, chapter_id, difficulty,
--               estimated_minutes,
--               jsonb_build_object('sections', sections), true
--        FROM … -- source rows (e.g. a staging table seeded from
--               -- src/data/lessons_content.json)
--   3. Serve from the API: replace the static imports in the app
--      (src/data/lessons_content.json etc.) with supabase.from('lessons')
--      queries. Keep the RequireAuth gate — it gives the clean redirect UX,
--      while RLS provides the actual protection.
--   4. Keep a build-time fallback (or an empty-state notice) for offline dev.
--
--   Nothing in the existing profiles/admin RLS, role-escalation trigger, or
--   admin MFA helpers is modified by this file.
-- ═══════════════════════════════════════════════════════════════════════════════


-- ───────────────────────────────────────────────────────────────────────────────
-- 1. public.lessons — one row per interactive lesson (payload = sections JSON)
-- ───────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.lessons (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              text NOT NULL UNIQUE,        -- canonical lesson_id, e.g. 'M04-C18-L18'
  title             text NOT NULL,
  module_id         text,
  chapter_id        text,
  difficulty        text,
  estimated_minutes integer,
  payload           jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_preview        boolean NOT NULL DEFAULT false,  -- freemium preview flag (anon-readable when true)
  published         boolean NOT NULL DEFAULT true,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.lessons IS
  'Lesson content served from the database. RLS: SELECT for authenticated users (plus is_preview rows for anon); writes for admins only.';

ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;

-- Authenticated learners read published lessons; anon reads ONLY is_preview rows.
DROP POLICY IF EXISTS "lessons_read_authenticated" ON public.lessons;
CREATE POLICY "lessons_read_authenticated"
  ON public.lessons
  FOR SELECT
  TO authenticated
  USING (published OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "lessons_read_preview_anon" ON public.lessons;
CREATE POLICY "lessons_read_preview_anon"
  ON public.lessons
  FOR SELECT
  TO anon
  USING (is_preview AND published);

-- Admin write toggle: is_admin() during rollout; is_admin_mfa() afterwards.
DROP POLICY IF EXISTS "lessons_admin_write" ON public.lessons;
CREATE POLICY "lessons_admin_write"
  ON public.lessons
  FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))           -- ← rollout phase
  WITH CHECK ((SELECT public.is_admin()));
-- 🔒 Once all admins have TOTP MFA (aal2), switch both sides to is_admin_mfa():
--   USING ((SELECT public.is_admin_mfa()))
--   WITH CHECK ((SELECT public.is_admin_mfa()))
-- ──────────────────────────────────────────────────────────────────────────────


-- ───────────────────────────────────────────────────────────────────────────────
-- 2. public.datasets — reference dataset catalog (metadata + optional payload)
-- ───────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.datasets (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dataset_id        text NOT NULL UNIQUE,        -- e.g. 'DS-01'
  name              text NOT NULL,
  description       text,
  row_count         text,
  payload           jsonb NOT NULL DEFAULT '{}'::jsonb,  -- e.g. preview rows / schema
  is_preview        boolean NOT NULL DEFAULT false,
  published         boolean NOT NULL DEFAULT true,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.datasets IS
  'Reference dataset catalog with optional row payloads. RLS mirrors lessons: authenticated reads, anon only is_preview rows, admin-only writes.';

ALTER TABLE public.datasets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "datasets_read_authenticated" ON public.datasets;
CREATE POLICY "datasets_read_authenticated"
  ON public.datasets
  FOR SELECT
  TO authenticated
  USING (published OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "datasets_read_preview_anon" ON public.datasets;
CREATE POLICY "datasets_read_preview_anon"
  ON public.datasets
  FOR SELECT
  TO anon
  USING (is_preview AND published);

DROP POLICY IF EXISTS "datasets_admin_write" ON public.datasets;
CREATE POLICY "datasets_admin_write"
  ON public.datasets
  FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))           -- ← rollout phase
  WITH CHECK ((SELECT public.is_admin()));
-- 🔒 MFA toggle: switch to public.is_admin_mfa() when rollout completes.


-- ───────────────────────────────────────────────────────────────────────────────
-- 3. public.workplace_scenarios — Virtual Analyst Workplace tickets
-- ───────────────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.workplace_scenarios (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id       text NOT NULL UNIQUE,
  title             text NOT NULL,
  difficulty        text,
  payload           jsonb NOT NULL DEFAULT '{}'::jsonb,  -- ticket brief, acceptance criteria
  is_preview        boolean NOT NULL DEFAULT false,
  published         boolean NOT NULL DEFAULT true,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.workplace_scenarios IS
  'Virtual Analyst Workplace scenarios. RLS mirrors lessons: authenticated reads, anon only is_preview rows, admin-only writes.';

ALTER TABLE public.workplace_scenarios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "workplace_read_authenticated" ON public.workplace_scenarios;
CREATE POLICY "workplace_read_authenticated"
  ON public.workplace_scenarios
  FOR SELECT
  TO authenticated
  USING (published OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "workplace_read_preview_anon" ON public.workplace_scenarios;
CREATE POLICY "workplace_read_preview_anon"
  ON public.workplace_scenarios
  FOR SELECT
  TO anon
  USING (is_preview AND published);

DROP POLICY IF EXISTS "workplace_admin_write" ON public.workplace_scenarios;
CREATE POLICY "workplace_admin_write"
  ON public.workplace_scenarios
  FOR ALL
  TO authenticated
  USING ((SELECT public.is_admin()))           -- ← rollout phase
  WITH CHECK ((SELECT public.is_admin()));
-- 🔒 MFA toggle: switch to public.is_admin_mfa() when rollout completes.


-- ───────────────────────────────────────────────────────────────────────────────
-- 4. Verify (run after applying): all three tables should report rls_enabled = t
--
--   SELECT tablename, rowsecurity FROM pg_tables
--    WHERE schemaname = 'public' AND tablename IN ('lessons','datasets','workplace_scenarios');
-- ═══════════════════════════════════════════════════════════════════════════════
