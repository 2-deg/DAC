import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { AdminAuditLog, Profile } from '../lib/types'
import curriculum from '../data/curriculum.json'
import labs from '../data/interactive_lab_specifications.json'
import datasetCatalog from '../data/dataset_catalog.json'
import './admin.css'

const STUDIO_COUNT = 6 // Spreadsheet, SQL, Python, Math & Stats, Cleaning & EDA, Viz & BI

interface OverviewData {
  profiles: Profile[]
  auditLogs: AdminAuditLog[]
  auditUnavailable: boolean
}

export const AdminOverviewPage: React.FC = () => {
  const { profile } = useAuth()
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!supabase) {
        setError('Supabase is not configured.')
        setLoading(false)
        return
      }
      try {
        const [{ data: profilesData, error: profilesError }, { data: logsData, error: logsError }] =
          await Promise.all([
            supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(200),
            supabase
              .from('admin_audit_logs')
              .select('*')
              .order('created_at', { ascending: false })
              .limit(8),
          ])

        if (cancelled) return
        if (profilesError) {
          setError(
            `Could not load profiles: ${profilesError.message}. If this mentions a missing table or policy, apply supabase/migrations/001_secure_auth_admin.sql in the Supabase SQL Editor.`,
          )
          setLoading(false)
          return
        }
        setData({
          profiles: (profilesData as Profile[]) ?? [],
          auditLogs: (logsData as AdminAuditLog[]) ?? [],
          auditUnavailable: Boolean(logsError),
        })
      } catch {
        if (!cancelled) setError('Could not load the overview. Please refresh and try again.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])

  const users = data?.profiles ?? []
  const adminCount = users.filter((p) => p.role === 'admin').length
  const userCount = users.length - adminCount

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Overview</h1>
          <p>Live platform stats — accounts from Supabase, content from the static build.</p>
        </div>
        {profile && (
          <span className={`admin-role-badge ${profile.role === 'admin' ? 'admin-role-badge--admin' : 'admin-role-badge--user'}`}>
            {profile.role === 'admin' ? '★ admin' : 'user'}
          </span>
        )}
      </div>

      {error && (
        <div className="admin-banner admin-banner--error" role="alert">
          <span aria-hidden="true">✕</span>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="admin-spinner">Loading overview…</div>
      ) : (
        <>
          <div className="admin-stats">
            <div className="admin-stat">
              <span className="admin-stat-label">Total users</span>
              <span className="admin-stat-value">{users.length}</span>
              <span className="admin-stat-note">profiles in Supabase</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-label">Admins</span>
              <span className="admin-stat-value">{adminCount}</span>
              <span className="admin-stat-note">role = admin</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-label">Members</span>
              <span className="admin-stat-value">{userCount}</span>
              <span className="admin-stat-note">role = user</span>
            </div>
          </div>

          <div className="admin-stats">
            <div className="admin-stat">
              <span className="admin-stat-label">Modules</span>
              <span className="admin-stat-value">{curriculum.modules.length}</span>
              <span className="admin-stat-note">static curriculum</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-label">Lessons</span>
              <span className="admin-stat-value">{curriculum.lessons.length}</span>
              <span className="admin-stat-note">interactive visual lessons</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-label">Labs</span>
              <span className="admin-stat-value">{labs.length}</span>
              <span className="admin-stat-note">in-lesson laboratories</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-label">Studios</span>
              <span className="admin-stat-value">{STUDIO_COUNT}</span>
              <span className="admin-stat-note">live browser studios</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-label">Datasets</span>
              <span className="admin-stat-value">{datasetCatalog.length}</span>
              <span className="admin-stat-note">BazaarPulse reference data</span>
            </div>
          </div>

          <section className="admin-section">
            <h2>Recent signups</h2>
            {users.length === 0 ? (
              <p className="admin-empty">
                No profiles yet. Invite yourself from Supabase Dashboard → Authentication → Users →
                Add user → Send invitation — the profile row is created automatically on first sign-in.
              </p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Email</th>
                      <th scope="col">Role</th>
                      <th scope="col">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.slice(0, 5).map((p) => (
                      <tr key={p.id}>
                        <td>{p.email ?? p.id}</td>
                        <td>
                          <span
                            className={`admin-role-badge ${p.role === 'admin' ? 'admin-role-badge--admin' : 'admin-role-badge--user'}`}
                          >
                            {p.role}
                          </span>
                        </td>
                        <td>{p.created_at ? new Date(p.created_at).toLocaleString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="admin-section">
            <h2>Recent audit log entries</h2>
            <p className="admin-section-sub">
              Append-only ledger of privileged actions (role changes, future content writes).
            </p>
            {data?.auditUnavailable ? (
              <div className="admin-banner admin-banner--info">
                <span aria-hidden="true">ℹ️</span>
                <span>
                  The audit log table isn&apos;t readable yet — apply{' '}
                  <code className="font-mono-code">supabase/migrations/001_secure_auth_admin.sql</code> in the
                  Supabase SQL Editor to create it.
                </span>
              </div>
            ) : data && data.auditLogs.length === 0 ? (
              <p className="admin-empty">
                No audit entries yet. Role changes made in the Users panel are recorded here automatically.
              </p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">When</th>
                      <th scope="col">Action</th>
                      <th scope="col">Actor</th>
                      <th scope="col">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data?.auditLogs ?? []).map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.created_at ? new Date(entry.created_at).toLocaleString() : '—'}</td>
                        <td>
                          <span className="admin-read-only-pill">{entry.action}</span>
                        </td>
                        <td>{entry.actor_email ?? entry.actor_id ?? 'system'}</td>
                        <td style={{ maxWidth: 360, overflowWrap: 'anywhere' }}>
                          {entry.details
                            ? Object.entries(entry.details)
                                .map(([k, v]) => `${k}: ${String(v)}`)
                                .join(' · ')
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Need to manage accounts? Open <Link to="/admin/users" className="auth-link">Users</Link>.
            </p>
          </section>
        </>
      )}
    </>
  )
}

export default AdminOverviewPage
