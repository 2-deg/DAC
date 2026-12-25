import React, { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { ALLOW_PUBLIC_SIGNUP } from '../../config/auth'
import { safeNextPath } from '../../lib/paths'
import { useLocation } from 'react-router-dom'
import './auth.css'

/**
 * Public signup — rendered ONLY when ALLOW_PUBLIC_SIGNUP is true.
 * Default deployment is invite-only: this component redirects to /login and
 * the Supabase project also has "Allow new users to sign up" disabled.
 */
export const SignupPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { authAvailable } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pendingConfirm, setPendingConfirm] = useState(false)

  const nextPath = safeNextPath(
    (location.state as { from?: string } | null)?.from ??
      new URLSearchParams(location.search).get('next'),
  )

  if (!ALLOW_PUBLIC_SIGNUP) return <Navigate to="/login" replace />

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || !supabase) return
    setError(null)
    if (password.length < 12) {
      setError('Password must be at least 12 characters long.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { emailRedirectTo: `${window.location.origin}/login` },
      })
      if (signUpError) {
        setError('Could not create the account. Check the email format and try again.')
        return
      }
      if (data.session) {
        navigate(nextPath, { replace: true })
        return
      }
      setPendingConfirm(true)
    } catch {
      setError('Could not create the account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 2v24M2 14h24M5.5 5.5l17 17m0-17-17 17" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span>DAU · Create account</span>
        </div>

        {pendingConfirm ? (
          <>
            <h1 className="auth-title">Confirm your email</h1>
            <div className="auth-banner auth-banner--success" role="status">
              <span aria-hidden="true">✓</span>
              <span>
                If registrations are open, a confirmation email is on its way to{' '}
                <strong>{email}</strong>. Confirm your address, then sign in.
              </span>
            </div>
            <Link to="/login" className="auth-btn auth-btn-ghost" style={{ textDecoration: 'none' }}>
              Go to sign in
            </Link>
          </>
        ) : (
          <>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-subtitle">Public enrollment is enabled for this deployment.</p>
            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                <span aria-hidden="true">✕</span>
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={onSubmit} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="auth-field">
                  <label htmlFor="signup-email">Email</label>
                  <input
                    id="signup-email"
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
                  <label htmlFor="signup-password">Password</label>
                  <input
                    id="signup-password"
                    className="auth-input"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 12 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={12}
                    disabled={!authAvailable}
                  />
                </div>
                <div className="auth-field">
                  <label htmlFor="signup-confirm">Confirm password</label>
                  <input
                    id="signup-confirm"
                    className="auth-input"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat the password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    minLength={12}
                    disabled={!authAvailable}
                  />
                </div>
                <button type="submit" className="auth-btn" disabled={submitting || !authAvailable}>
                  {submitting ? 'Creating…' : 'Create account'}
                </button>
              </div>
            </form>
            <div className="auth-meta-row">
              <Link to="/login" className="auth-link">
                Already have an account? Sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
    </div>
  )
}

export default SignupPage
