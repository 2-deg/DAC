import { ALLOW_PUBLIC_SIGNUP } from './auth'

/**
 * Centralized access matrix for DAU.
 *
 * REQUIRE_AUTH_FOR_CONTENT (default true):
 *   When true, every learning route requires a signed-in session:
 *     • /curriculum, /lesson/:id, /studios, /workplace, /assessments,
 *       /dashboard, /portfolio, /stories, /reference
 *   Always public regardless of this flag:
 *     • / (landing preview), /login, /forgot-password, /reset-password,
 *       /signup (only when ALLOW_PUBLIC_SIGNUP is true), and the 404 page.
 *   Admin routes (/admin/**) are a stricter gate entirely: session + role
 *   'admin' + TOTP MFA (aal2) — see RequireAdmin.
 *
 *   NOTE: this is a UX gate. Lesson/dataset content is currently bundled in
 *   static frontend JS, so it ships with the build no matter what. For real
 *   backend protection, move content into the RLS-gated tables defined in
 *   supabase/migrations/002_protect_content_rls.sql.
 *
 * ALLOW_PUBLIC_SIGNUP — imported from ./auth (default false = invite-only).
 *   Flip to true (or set VITE_ALLOW_PUBLIC_SIGNUP=true) to enable self-signup;
 *   new users always get role 'user' via the database trigger.
 *
 * FREE_PREVIEW_LESSON_IDS — canonical lesson ids (e.g. 'M01-C01-L01') anyone
 *   can open without signing in. Empty by default: every lesson needs login.
 */
export const REQUIRE_AUTH_FOR_CONTENT = true

export const FREE_PREVIEW_LESSON_IDS: string[] = []

export { ALLOW_PUBLIC_SIGNUP }

export const SIGNIN_FOR_CONTENT_MESSAGE =
  'Sign in to access lessons and interactive laboratories.'

export const isFreePreviewLesson = (lessonId: string | undefined): boolean => {
  if (!lessonId) return false
  // Canonical ids match exactly; short URL forms (e.g. 'L17' resolving to
  // 'M04-C17-L17') match by suffix so a preview id stays preview either way.
  return FREE_PREVIEW_LESSON_IDS.some(
    (id) => id === lessonId || id.endsWith(`-${lessonId}`) || lessonId.endsWith(`-${id}`),
  )
}
