import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { AuthLoader } from '../../components/auth/guards'
import { safeNextPath } from '../../lib/paths'
import type { TotpEnrollment } from '../../lib/types'
import './auth.css'

/**
 * Free TOTP (authenticator-app) MFA page.
 *
 * Dual mode, driven by what the account already has enrolled:
 *  • Challenge — verified factors exist → ask for a 6-digit code to raise the
 *    session from aal1 (password) to aal2 (password + TOTP).
 *  • Enrollment — no verified factors → enroll a new TOTP factor (QR + manual
 *    secret), then immediately challenge to confirm it works.
 */
type Mode = 'loading' | 'enroll' | 'challenge' | 'success'

const CODE_LENGTH = 6

export const MfaPage: React.FC = () => {
  const { session, listFactors, enrollTotp, challengeFactor, verifyChallenge, unenrollFactor, aal } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const nextPath = safeNextPath(new URLSearchParams(location.search).get('next'), '/')

  const [mode, setMode] = useState<Mode>('loading')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [enrollment, setEnrollment] = useState<TotpEnrollment | null>(null)
  const [secretCopied, setSecretCopied] = useState(false)
  const [code, setCode] = useState('')
  const challengeIdRef = useRef<string | null>(null)
  const factorIdRef = useRef<string | null>(null)

  const startChallenge = useCallback(
    async (factorId: string) => {
      setError(null)
      const result = await challengeFactor(factorId)
      if (result.ok && result.challengeId) {
        challengeIdRef.current = result.challengeId
        return true
      }
      setError(result.error ?? 'Could not start verification. Please try again.')
      return false
    },
    [challengeFactor],
  )

  // Decide initial mode once the session is known.
  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!session) return
      const factors = await listFactors()
      if (cancelled) return
      const verified = factors.find((f) => f.status === 'verified')
      const unverified = factors.find((f) => f.status === 'unverified')

      if (verified) {
        factorIdRef.current = verified.id
        setMode('challenge')
        await startChallenge(verified.id)
        return
      }
      if (unverified) {
        // A previous enrollment was never confirmed. The QR/secret cannot be
        // fetched again, so remove the stray factor and enroll fresh.
        setMode('enroll')
        setBusy(true)
        try {
          await unenrollFactor(unverified.id)
        } catch {
          // Ignore — a stale unverified factor is harmless.
        }
        setBusy(false)
        return
      }
      setMode('enroll')
    }
    void run()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session])

  const beginEnrollment = async () => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const data = await enrollTotp('DAU Authenticator')
      factorIdRef.current = data.factorId
      setEnrollment(data)
      const ok = await startChallenge(data.factorId)
      if (!ok) setMode('enroll')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enrollment failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const onSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault()
    const factorId = factorIdRef.current
    const challengeId = challengeIdRef.current
    if (busy || !factorId || !challengeId || code.length !== CODE_LENGTH) return
    setBusy(true)
    setError(null)
    const result = await verifyChallenge(factorId, challengeId, code)
    if (!result.ok) {
      // Challenges are short-lived; immediately start a fresh one so the next
      // attempt is always against a live challenge.
      await startChallenge(factorId)
      setBusy(false)
      return
    }
    setMode('success')
    setBusy(false)
    navigate(nextPath, { replace: true })
  }

  const resendChallenge = async () => {
    const factorId = factorIdRef.current
    if (!factorId || busy) return
    setBusy(true)
    await startChallenge(factorId)
    setBusy(false)
  }

  const copySecret = async () => {
    if (!enrollment?.secret) return
    try {
      await navigator.clipboard.writeText(enrollment.secret)
      setSecretCopied(true)
      window.setTimeout(() => setSecretCopied(false), 2000)
    } catch {
      // Clipboard unavailable — the secret remains visible for manual entry.
    }
  }

  if (!session) return <AuthLoader label="Redirecting to sign-in…" />

  const alreadyVerified = aal === 'aal2'

  return (
    <div className="auth-page">
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <svg viewBox="0 0 28 28" aria-hidden="true">
            <path d="M14 2v24M2 14h24M5.5 5.5l17 17m0-17-17 17" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="14" cy="14" r="7" fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>
          <span>DAU · Two-factor authentication</span>
        </div>

        {mode === 'loading' && <AuthLoader label="Checking your authenticator status…" />}

        {mode === 'success' || alreadyVerified ? (
          <>
            <h1 className="auth-title">Two-factor verified</h1>
            <div className="auth-banner auth-banner--success" role="status">
              <span aria-hidden="true">✓</span>
              <span>Your session is now protected at the highest assurance level (aal2). Taking you back…</span>
            </div>
          </>
        ) : mode === 'challenge' ? (
          <>
            <h1 className="auth-title">Enter your authenticator code</h1>
            <p className="auth-subtitle">
              Open your authenticator app and enter the current 6-digit code for your DAU factor.
            </p>
            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                <span aria-hidden="true">✕</span>
                <span>{error}</span>
              </div>
            )}
            <form onSubmit={onSubmitCode} noValidate>
              <div className="auth-field">
                <label htmlFor="mfa-code" className="sr-only">
                  Six digit authenticator code
                </label>
                <input
                  id="mfa-code"
                  className="auth-input auth-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="••••••"
                  maxLength={CODE_LENGTH}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
                  autoFocus
                />
              </div>
              <div style={{ height: '0.9rem' }} />
              <button
                type="submit"
                className="auth-btn"
                disabled={busy || code.length !== CODE_LENGTH}
              >
                {busy ? 'Verifying…' : 'Verify code'}
              </button>
            </form>
            <div className="auth-meta-row">
              <button type="button" className="auth-link" onClick={() => void resendChallenge()} disabled={busy}>
                Send a new challenge
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="auth-title">Set up your authenticator</h1>
            <p className="auth-subtitle">
              Admin access requires a second factor. Use any free TOTP authenticator app —
              Google Authenticator, 1Password, Authy, Bitwarden, or similar. No phone number needed.
            </p>
            {error && (
              <div className="auth-banner auth-banner--error" role="alert">
                <span aria-hidden="true">✕</span>
                <span>{error}</span>
              </div>
            )}

            {!enrollment ? (
              <button type="button" className="auth-btn" onClick={() => void beginEnrollment()} disabled={busy}>
                {busy ? 'Preparing…' : 'Begin setup'}
              </button>
            ) : (
              <>
                <ol className="auth-steps">
                  <li>Scan the QR code with your authenticator app…</li>
                  <li>…or select “Enter a setup key” and paste the secret below.</li>
                  <li>Enter the 6-digit code the app shows to finish.</li>
                </ol>
                {enrollment.qrCode ? (
                  <div className="auth-qr">
                    <img src={enrollment.qrCode} alt="QR code for your authenticator app" width={176} height={176} />
                    <span className="auth-badge">Scan with your authenticator app</span>
                  </div>
                ) : (
                  <div className="auth-banner auth-banner--info">
                    <span aria-hidden="true">ℹ️</span>
                    <span>
                      Add the account manually in your authenticator app (setup key below), then enter the code.
                    </span>
                  </div>
                )}
                {enrollment.secret && (
                  <>
                    <div className="auth-field">
                      <label htmlFor="mfa-secret">Manual setup secret</label>
                      <div id="mfa-secret" className="auth-secret">
                        {enrollment.secret}
                      </div>
                    </div>
                    <button type="button" className="auth-btn auth-btn-ghost" onClick={() => void copySecret()}>
                      {secretCopied ? 'Copied ✓' : 'Copy secret'}
                    </button>
                  </>
                )}
                <form onSubmit={onSubmitCode} noValidate>
                  <div className="auth-field">
                    <label htmlFor="mfa-enroll-code" className="sr-only">
                      Six digit authenticator code
                    </label>
                    <input
                      id="mfa-enroll-code"
                      className="auth-input auth-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      placeholder="••••••"
                      maxLength={CODE_LENGTH}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
                    />
                  </div>
                  <div style={{ height: '0.9rem' }} />
                  <button
                    type="submit"
                    className="auth-btn"
                    disabled={busy || code.length !== CODE_LENGTH}
                  >
                    {busy ? 'Verifying…' : 'Confirm and enable'}
                  </button>
                </form>
              </>
            )}
          </>
        )}
      </div>

      <p className="auth-footer-note">
        TOTP MFA is fully free-tier. Codes are generated offline by your app and verified by
        Supabase Auth — nothing is sent over SMS.
      </p>
    </div>
    </div>
  )
}

export default MfaPage
