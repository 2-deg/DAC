import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { AuthLoader } from '../../components/auth/guards'
import './auth.css'

/**
 * Full Supabase recovery flow landing page.
 *
 * Handles all three ways a user can arrive here with a valid recovery grant:
 *  1. `?token_hash=…&type=recovery|invite` — email templates configured with
 *     the Supabase token-hash pattern (recommended for invites).
 *  2. `?code=…` — PKCE exchange from resetPasswordForEmail's redirectTo.
 *  3. An already-active recovery session (user clicked through an implicit link).
 */
type VerifyState = 'checking' | 'ready' | 'failed'

export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate()
  const { session, authAvailable } = useAuth()
  const [verifyState, setVerifyState] = useState<VerifyState>('checking')
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!supabase) {
        if (!cancelled) setVerifyState('failed')
        return
      }
      const params = new URLSearchParams(window.location.search)
      const tokenHash = params.get('token_hash')
      const type = params.get('type')
      const code = params.get('code')

      try {
        if (tokenHash && (type === 'recovery' || type === 'invite' || type === 'signup' || type === 'magiclink')) {
          const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
          if (error) throw error
        } else if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code)
          if (error) throw error
        }
        if (!cancelled) setVerifyState('ready')
      } catch (err) {
        if (!cancelled) {
          setVerifyState('failed')
          setVerifyError(
            err instanceof Error && err.message
              ? 'This recovery link is invalid or has expired. Request a new one.'
              : 'This recovery link is invalid or has expired. Request a new one.',
          )
        }
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])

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
    const { error: updateError } = await supabase.auth.updateUser({ password })
    setSubmitting(false)
    if (updateError) {
      setError(updateError.message.includes('different from the old')
        ? 'Choose a password you have not used before.'
        : 'Could not update the password. The link may have expired — request a new one.')
      return
    }
    setDone(true)
    window.setTimeout(() => navigate('/', { replace: true }), 1800)
  }

  if (verifyState === 'checking') return <AuthLoader label="Verifying recovery link…" />

  return (
    <div className="auth-page">
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 2v24M2 14h24M5.5 5.5l17 17m0-17-17 17" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span>DAU · Reset password</span>
        </div>

        {verifyState === 'failed' && !session ? (
          <>
            <h1 className="auth-title">Link expired</h1>
            <div className="auth-banner auth-banner--error" role="alert">
              <span aria-hidden="true">✕</span>
              <span>{verifyError ?? 'This recovery link is invalid or has expired.'}</span>
            </div>
            <Link to="/forgot-password" className="auth-btn auth-btn-ghost" style={{ textDecoration: 'none' }}>
              Request a new link
            </Link>
          </>
        ) : done ? (
          <>
            <h1 className="auth-title">Password updated</h1>
            <div className="auth-banner auth-banner--success" role="status">
              <span aria-hidden="true">✓</span>
              <span>Your password has been changed. Redirecting you to the site…</span>
            </div>
          </>
        ) : (
          <>
            <h1 className="auth-title">Choose a new password</h1>
            <p className="auth-subtitle">
              Use at least 12 characters. A long passphrase is easier to remember and harder to crack.
            </p>
            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                <span aria-hidden="true">✕</span>
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={onSubmit} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                <div className="auth-field">
                  <label htmlFor="reset-password">New password</label>
                  <input
                    id="reset-password"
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
                  <label htmlFor="reset-confirm">Confirm new password</label>
                  <input
                    id="reset-confirm"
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
                  {submitting ? 'Updating…' : 'Update password'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
    </div>
  )
}

export default ResetPasswordPage
