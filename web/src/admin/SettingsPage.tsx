import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { SUPABASE_HOST, SUPABASE_URL, SUPABASE_ANON_KEY_PUBLIC, SUPABASE_CONFIGURED } from '../lib/supabase'
import { REQUIRE_ADMIN_MFA } from '../config/auth'
import ConfirmDialog from './ConfirmDialog'
import type { TotpFactor } from '../lib/types'
import './admin.css'

type HealthState = 'checking' | 'up' | 'down'

export const AdminSettingsPage: React.FC = () => {
  const { user, profile, aal, signOut, updateProfile, listFactors, unenrollFactor } = useAuth()
  const navigate = useNavigate()

  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [savingName, setSavingName] = useState(false)
  const [nameNotice, setNameNotice] = useState<string | null>(null)
  const [nameError, setNameError] = useState<string | null>(null)

  const [factors, setFactors] = useState<TotpFactor[]>([])
  const [factorsLoading, setFactorsLoading] = useState(true)
  const [mfaNotice, setMfaNotice] = useState<string | null>(null)
  const [mfaError, setMfaError] = useState<string | null>(null)
  const [pendingUnenroll, setPendingUnenroll] = useState<TotpFactor | null>(null)
  const [unenrolling, setUnenrolling] = useState(false)

  const [health, setHealth] = useState<HealthState>('checking')
  const [healthMs, setHealthMs] = useState<number | null>(null)

  // Keep the name field in sync if the profile refreshes.
  useEffect(() => {
    setFullName(profile?.full_name ?? '')
  }, [profile?.full_name])

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      const list = await listFactors()
      if (cancelled) return
      setFactors(list)
      setFactorsLoading(false)
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [listFactors])

  // Read-only connection check: Supabase Auth health endpoint. Only the project
  // host is displayed — never keys.
  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!SUPABASE_URL || !SUPABASE_ANON_KEY_PUBLIC) {
        setHealth('down')
        return
      }
      const started = performance.now()
      try {
        const response = await fetch(`${SUPABASE_URL}/auth/v1/health`, {
          headers: { apikey: SUPABASE_ANON_KEY_PUBLIC },
        })
        if (cancelled) return
        setHealthMs(Math.round(performance.now() - started))
        setHealth(response.ok ? 'up' : 'down')
      } catch {
        if (!cancelled) setHealth('down')
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])

  const onSaveName = async (e: React.FormEvent) => {
    e.preventDefault()
    if (savingName) return
    setNameError(null)
    setNameNotice(null)
    setSavingName(true)
    const result = await updateProfile({ full_name: fullName.trim() })
    setSavingName(false)
    if (!result.ok) {
      setNameError(result.error ?? 'Could not save.')
      return
    }
    setNameNotice('Profile updated.')
  }

  const confirmUnenroll = async () => {
    if (!pendingUnenroll) return
    setUnenrolling(true)
    setMfaError(null)
    setMfaNotice(null)
    const result = await unenrollFactor(pendingUnenroll.id)
    setUnenrolling(false)
    const removedId = pendingUnenroll.id
    setPendingUnenroll(null)
    if (!result.ok) {
      setMfaError(result.error ?? 'Could not remove the factor.')
      return
    }
    setFactors((list) => list.filter((f) => f.id !== removedId))
    setMfaNotice('Authenticator removed. You will be asked to re-enroll before the next admin visit.')
  }

  const onSignOut = async () => {
    await signOut()
    navigate('/', { replace: true })
  }

  const verifiedFactors = factors.filter((f) => f.status === 'verified')

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Security &amp; Settings</h1>
          <p>Your admin account, MFA status, and the live Supabase connection.</p>
        </div>
      </div>

      <section className="admin-section">
        <h2>Admin profile</h2>
        <p className="admin-section-sub">
          Stored in <code className="font-mono-code">public.profiles</code> — you can edit your own
          display fields. Role changes always require another admin.
        </p>
        {nameNotice && (
          <div className="admin-banner admin-banner--success" role="status">
            <span aria-hidden="true">✓</span>
            <span>{nameNotice}</span>
          </div>
        )}
        {nameError && (
          <div className="admin-banner admin-banner--error" role="alert">
            <span aria-hidden="true">✕</span>
            <span>{nameError}</span>
          </div>
        )}
        <form onSubmit={onSaveName} style={{ display: 'grid', gap: '0.9rem', maxWidth: 480 }}>
          <div className="admin-filter-row" style={{ alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', minWidth: 90, paddingTop: 10 }}>
              Email
            </span>
            <input className="admin-input" type="email" value={user?.email ?? ''} disabled aria-readonly="true" />
          </div>
          <div className="admin-filter-row" style={{ alignItems: 'flex-start' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', minWidth: 90, paddingTop: 10 }}>
              Full name
            </span>
            <input
              className="admin-input"
              type="text"
              value={fullName}
              maxLength={120}
              placeholder="Your name"
              aria-label="Full name"
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="admin-btn admin-btn--sm" disabled={savingName}>
              {savingName ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>
      </section>

      <section className="admin-section">
        <h2>Two-factor authentication (TOTP)</h2>
        <p className="admin-section-sub">
          Free authenticator-app MFA. Session assurance level:{' '}
          <span className={`admin-aal-badge ${aal === 'aal2' ? 'admin-aal-badge--aal2' : ''}`}>
            {aal === 'aal2' ? 'aal2 · MFA verified' : 'aal1 · password only'}
          </span>
        </p>
        {mfaNotice && (
          <div className="admin-banner admin-banner--success" role="status">
            <span aria-hidden="true">✓</span>
            <span>{mfaNotice}</span>
          </div>
        )}
        {mfaError && (
          <div className="admin-banner admin-banner--error" role="alert">
            <span aria-hidden="true">✕</span>
            <span>{mfaError}</span>
          </div>
        )}
        {factorsLoading ? (
          <div className="admin-spinner">Loading authenticator status…</div>
        ) : factors.length === 0 ? (
          <p className="admin-empty">
            No authenticator enrolled yet. Open <a href="/mfa" className="auth-link">/mfa</a> to scan the
            QR code with Google Authenticator, 1Password, Authy, or Bitwarden.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Factor</th>
                  <th scope="col">Status</th>
                  <th scope="col">Added</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {factors.map((f) => (
                  <tr key={f.id}>
                    <td>{f.friendlyName || 'Authenticator app'}</td>
                    <td>
                      <span className={`admin-aal-badge ${f.status === 'verified' ? 'admin-aal-badge--aal2' : ''}`}>
                        {f.status}
                      </span>
                    </td>
                    <td>{f.createdAt ? new Date(f.createdAt).toLocaleDateString() : '—'}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-btn admin-btn--sm admin-btn--danger"
                        onClick={() => setPendingUnenroll(f)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {REQUIRE_ADMIN_MFA && verifiedFactors.length === 0 && (
          <div className="admin-banner admin-banner--info">
            <span aria-hidden="true">ℹ️</span>
            <span>
              Admin MFA is <strong>required</strong> in this deployment — the admin console will route
              you through enrollment until a TOTP factor is verified.
            </span>
          </div>
        )}
      </section>

      <section className="admin-section">
        <h2>Connection check</h2>
        <p className="admin-section-sub">
          Read-only status of the Supabase project this deployment talks to. Keys are never displayed —
          only the public project host and reachability.
        </p>
        <div className="admin-table-wrap" style={{ minWidth: 0 }}>
          <table className="admin-table" style={{ minWidth: 0 }}>
            <tbody>
              <tr>
                <th scope="row" style={{ width: 180 }}>
                  Environment vars
                </th>
                <td>
                  {SUPABASE_CONFIGURED
                    ? 'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (values hidden)'
                    : 'Not configured — public env vars are missing'}
                </td>
              </tr>
              <tr>
                <th scope="row">Project host</th>
                <td className="font-mono-code" style={{ fontSize: '0.78rem' }}>
                  {SUPABASE_HOST ?? '—'}
                </td>
              </tr>
              <tr>
                <th scope="row">Auth service</th>
                <td>
                  {health === 'checking'
                    ? 'Checking…'
                    : health === 'up'
                      ? `Reachable${healthMs !== null ? ` · ${healthMs} ms` : ''}`
                      : 'Unreachable — check the project (free-tier projects pause after 7 days of inactivity)'}
                </td>
              </tr>
              <tr>
                <th scope="row">Session level</th>
                <td>{aal ?? '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-section">
        <h2>Session</h2>
        <p className="admin-section-sub">
          Signing out clears the session and all cached admin state in this browser.
        </p>
        <button type="button" className="admin-btn admin-btn--danger" onClick={() => void onSignOut()}>
          Sign out
        </button>
      </section>

      <ConfirmDialog
        open={pendingUnenroll !== null}
        title="Remove authenticator?"
        tone="danger"
        busy={unenrolling}
        confirmLabel="Remove factor"
        onCancel={() => setPendingUnenroll(null)}
        onConfirm={() => void confirmUnenroll()}
        body={
          <>
            <p>
              Removing <strong>{pendingUnenroll?.friendlyName || 'this authenticator'}</strong> downgrades
              your next admin session to password-only (aal1). Because admin MFA is required, you will be
              routed through <code className="font-mono-code">/mfa</code> to enroll a new authenticator
              before you can open the console again.
            </p>
          </>
        }
      />
    </>
  )
}

export default AdminSettingsPage
