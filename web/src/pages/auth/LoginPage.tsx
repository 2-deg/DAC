import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ALLOW_PUBLIC_SIGNUP } from '../../config/auth'
import { SIGNIN_FOR_CONTENT_MESSAGE } from '../../config/access'
import { safeNextPath } from '../../lib/paths'
import { GENERIC_CREDENTIALS_ERROR } from '../../context/AuthContext'
import './auth.css'

const DAU_MARK = (
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <path d="M14 2v24M2 14h24M5.5 5.5l17 17m0-17-17 17" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

/** Cooldown that keeps the submit button disabled after failures — friendly to
 *  Supabase auth rate limits instead of hammering them. */
function useCooldown(seconds: number): [number, () => void] {
  const [remaining, setRemaining] = useState(0)
  const timer = useRef<number | null>(null)
  useEffect(() => {
    if (remaining <= 0) return
    timer.current = window.setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000)
    return () => {
      if (timer.current) window.clearInterval(timer.current)
    }
  }, [remaining])
  const trigger = () => setRemaining(seconds)
  return [remaining, trigger]
}

export const LoginPage: React.FC = () => {
  const { signIn, authAvailable } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const nextPath = safeNextPath(new URLSearchParams(location.search).get('next'))
  const fromState = (location.state as { from?: string } | null)?.from
  const target = safeNextPath(fromState ?? null, nextPath)
  // True when the visitor was bounced here from protected learning content.
  const cameFromContent = target !== '/' && target !== '/login'

  // Belt-and-braces: guarantee the correct document title even if the global
  // route-title updater raced a redirect (e.g. /mfa → /login).
  useEffect(() => {
    document.title = 'Sign In · Data Analytics Universe'
  }, [])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cooldown, triggerCooldown] = useCooldown(5)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || cooldown > 0) return
    setError(null)
    setSubmitting(true)
    const result = await signIn(email, password)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error ?? GENERIC_CREDENTIALS_ERROR)
      triggerCooldown()
      return
    }
    if (result.mfaRequired) {
      navigate(`/mfa?next=${encodeURIComponent(target)}`, { replace: true })
      return
    }
    navigate(target, { replace: true })
  }

  return (
    <div className="auth-page">
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          {DAU_MARK}
          <span>DAU · Data Analytics Universe</span>
        </div>
        <h1 className="auth-title">Sign in</h1>
        <p className="auth-subtitle">
          Access is currently invite-only. Accounts are created by an administrator from the
          Supabase dashboard.
        </p>

        {cameFromContent && (
          <div className="auth-banner auth-banner--info" role="status">
            <span aria-hidden="true">🔒</span>
            <span>{SIGNIN_FOR_CONTENT_MESSAGE}</span>
          </div>
        )}

        {!authAvailable && (
          <div className="auth-banner auth-banner--error" role="alert">
            <span aria-hidden="true">⚠️</span>
            <span>
              <strong>Authentication is not configured.</strong> Set{' '}
              <code className="font-mono-code">VITE_SUPABASE_URL</code> and{' '}
              <code className="font-mono-code">VITE_SUPABASE_ANON_KEY</code> to enable sign-in.
            </span>
          </div>
        )}

        {error && (
          <div className="auth-banner auth-banner--error" role="alert">
            <span aria-hidden="true">✕</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} noValidate>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <div className="auth-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                className="auth-input"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={!authAvailable}
              />
            </div>
            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                className="auth-input"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={!authAvailable}
              />
            </div>
            <button
              type="submit"
              className="auth-btn"
              disabled={submitting || cooldown > 0 || !authAvailable}
            >
              {submitting
                ? 'Signing in…'
                : cooldown > 0
                  ? `Retry available in ${cooldown}s`
                  : 'Sign in'}
            </button>
          </div>
        </form>

        <div className="auth-meta-row">
          <Link to="/forgot-password" className="auth-link">
            Forgot password?
          </Link>
          {ALLOW_PUBLIC_SIGNUP && (
            <Link to="/signup" className="auth-link">
              Create account
            </Link>
          )}
        </div>
      </div>

      <p className="auth-footer-note">
        Protected by Postgres Row Level Security. Admin areas additionally require a
        two-factor authenticator code.
      </p>
    </div>
    </div>
  )
}

export default LoginPage
