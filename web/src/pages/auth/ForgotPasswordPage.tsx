import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './auth.css'

export const ForgotPasswordPage: React.FC = () => {
  const { resetPassword, authAvailable } = useAuth()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setError(null)
    setSubmitting(true)
    const result = await resetPassword(email)
    setSubmitting(false)
    if (!result.ok) {
      setError(result.error ?? 'Something went wrong. Please try again.')
      return
    }
    setSent(true)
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
          <span>DAU · Password recovery</span>
        </div>
        <h1 className="auth-title">Forgot password</h1>
        <p className="auth-subtitle">
          Enter your account email and we&apos;ll send a secure recovery link.
        </p>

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

        {sent ? (
          <>
            <div className="auth-banner auth-banner--success" role="status">
              <span aria-hidden="true">✓</span>
              <span>
                If an account exists for <strong>{email}</strong>, a recovery link is on its way.
                Check your inbox (and spam folder). The link expires shortly for security.
              </span>
            </div>
            <Link to="/login" className="auth-btn auth-btn-ghost" style={{ textDecoration: 'none' }}>
              Back to sign in
            </Link>
          </>
        ) : (
          <>
            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                <span aria-hidden="true">✕</span>
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={onSubmit} noValidate>
              <div className="auth-field">
                <label htmlFor="forgot-email">Email</label>
                <input
                  id="forgot-email"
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
              <div style={{ height: '0.9rem' }} />
              <button type="submit" className="auth-btn" disabled={submitting || !authAvailable}>
                {submitting ? 'Sending…' : 'Send recovery link'}
              </button>
            </form>
            <div className="auth-meta-row">
              <Link to="/login" className="auth-link">
                Back to sign in
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
    </div>
  )
}

export default ForgotPasswordPage
