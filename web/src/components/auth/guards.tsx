import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { REQUIRE_ADMIN_MFA } from '../../config/auth'
import { REQUIRE_AUTH_FOR_CONTENT, isFreePreviewLesson } from '../../config/access'
/**
 * UX-only route guard. Real security is enforced by Postgres RLS in
 * supabase/migrations/001_secure_auth_admin.sql — this component can never
 * protect data, it can only show the right page to the right person.
 */

export const AuthLoader: React.FC<{ label?: string }> = ({ label = 'Checking your session…' }) => (
  <div className="max-w-4xl mx-auto px-4 py-24 text-center text-sm text-[var(--text-muted)] animate-pulse">
    {label}
  </div>
)

/** Renders a clean "Access denied" page (non-admins, or profile unavailable). */
export const AccessDenied: React.FC<{ reason?: 'not_admin' | 'no_profile' }> = ({ reason = 'not_admin' }) => (
  <div className="auth-denied">
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
      <div
        aria-hidden="true"
        className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
        style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-subtle)' }}
      >
        🛡️
      </div>
      <h1 className="text-2xl font-bold text-[var(--text-primary)]">Access denied</h1>
      {reason === 'no_profile' ? (
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          You&apos;re signed in, but no profile record was found for your account. Ask an administrator
          to confirm the database migration <code className="font-mono-code text-xs">001_secure_auth_admin.sql</code> has
          been applied, then try signing in again.
        </p>
      ) : (
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          This area is restricted to administrators. If you believe you should have access,
          ask an existing admin to grant your account the admin role in the Users panel.
        </p>
      )}
      <a
        href="/"
        className="inline-block px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-[var(--accent-ink)]"
      >
        Back to the site
      </a>
    </div>
  </div>
)

/** Waits for session load, then requires a signed-in session. */
export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { loading, session } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoader />
  if (!session) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to="/login" replace state={{ from: next }} />
  }
  return <>{children}</>
}

/**
 * Requires a valid session + profile.role === 'admin'.
 * If admin MFA is required and the session is only aal1, route through /mfa
 * (enrollment for first-timers, code challenge for returning admins).
 */
export const RequireAdmin: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { loading, session, profile, profileLoaded, isAdmin, aal } = useAuth()
  const location = useLocation()

  if (loading || (session && !profileLoaded)) return <AuthLoader />
  if (!session) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to="/login" replace state={{ from: next }} />
  }
  if (!profile) return <AccessDenied reason="no_profile" />
  if (!isAdmin) return <AccessDenied reason="not_admin" />
  if (REQUIRE_ADMIN_MFA && aal !== 'aal2') {
    const next = `${location.pathname}${location.search}`
    return <Navigate to={`/mfa?next=${encodeURIComponent(next)}`} replace />
  }
  return <>{children}</>
}

/**
 * Gate for learning content (curriculum, lessons, studios, workplace, …).
 * Honors REQUIRE_AUTH_FOR_CONTENT and the free-preview lesson allowlist.
 * While auth initializes it renders the loading skeleton — protected content
 * is never flashed before a redirect decision is made.
 */
export const RequireContent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { loading, session } = useAuth()
  const location = useLocation()

  if (!REQUIRE_AUTH_FOR_CONTENT) return <>{children}</>
  if (loading) return <AuthLoader label="Preparing your workspace…" />
  if (!session) {
    const next = `${location.pathname}${location.search}`
    return <Navigate to="/login" replace state={{ from: next }} />
  }
  return <>{children}</>
}

/** Lesson-route gate: free-preview lessons bypass the auth requirement. */
export const LessonGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const params = useLocation()
  const lessonId = params.pathname.split('/').pop() ?? ''
  if (isFreePreviewLesson(lessonId)) return <>{children}</>
  return <RequireContent>{children}</RequireContent>
}
