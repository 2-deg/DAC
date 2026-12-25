import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Profile, UserRole } from '../lib/types'
import ConfirmDialog from './ConfirmDialog'
import './admin.css'

type RoleFilter = 'all' | 'user' | 'admin'

interface PendingChange {
  profile: Profile
  nextRole: UserRole
}

const MAX_ROWS = 500

export const AdminUsersPage: React.FC = () => {
  const { profile: myProfile } = useAuth()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all')
  const [pending, setPending] = useState<PendingChange | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false
    const run = async () => {
      if (!supabase) {
        setError('Supabase is not configured.')
        setLoading(false)
        return
      }
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(MAX_ROWS)
      if (cancelled) return
      if (fetchError) {
        setError(
          `Could not load users: ${fetchError.message}. If this mentions a missing table or policy, apply supabase/migrations/001_secure_auth_admin.sql in the Supabase SQL Editor.`,
        )
      } else {
        setProfiles((data as Profile[]) ?? [])
      }
      setLoading(false)
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [])

  const adminCount = useMemo(() => profiles.filter((p) => p.role === 'admin').length, [profiles])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return profiles.filter((p) => {
      if (roleFilter !== 'all' && p.role !== roleFilter) return false
      if (!q) return true
      return (
        (p.email ?? '').toLowerCase().includes(q) ||
        (p.full_name ?? '').toLowerCase().includes(q)
      )
    })
  }, [profiles, query, roleFilter])

  /** Client-side protection mirrors the DB trigger: block demoting the last
   *  admin and block changing your own role (self-lockout). */
  const isChangeBlocked = (candidate: PendingChange): string | null => {
    if (candidate.profile.id === myProfile?.id) {
      return 'You cannot change your own role — ask another admin. This prevents accidental self-lockout.'
    }
    if (
      candidate.profile.role === 'admin' &&
      candidate.nextRole !== 'admin' &&
      adminCount <= 1
    ) {
      return 'This is the last remaining admin — demotion would lock everyone out of the admin area.'
    }
    return null
  }

  const requestRoleChange = (profile: Profile) => {
    const nextRole: UserRole = profile.role === 'admin' ? 'user' : 'admin'
    setNotice(null)
    setError(null)
    setPending({ profile, nextRole })
  }

  const confirmRoleChange = async () => {
    if (!pending || !supabase) return
    const blocked = isChangeBlocked(pending)
    if (blocked) {
      setPending(null)
      setError(blocked)
      return
    }
    setSaving(true)
    setError(null)
    const { error: updateError } = await supabase
      .from('profiles')
      .update({ role: pending.nextRole })
      .eq('id', pending.profile.id)
    setSaving(false)
    if (updateError) {
      setPending(null)
      setError(`The database rejected this change: ${updateError.message}`)
      return
    }
    setProfiles((rows) =>
      rows.map((row) =>
        row.id === pending.profile.id ? { ...row, role: pending.nextRole } : row,
      ),
    )
    setNotice(
      `${pending.profile.email ?? 'User'} is now ${pending.nextRole === 'admin' ? 'an admin' : 'a standard user'}. The change was recorded in the audit log.`,
    )
    setPending(null)
  }

  const pendingBlockMessage = pending ? isChangeBlocked(pending) : null

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Users</h1>
          <p>
            Accounts and roles, backed by <code className="font-mono-code">public.profiles</code>. Role
            changes are validated by a database trigger and appended to the audit log.
          </p>
        </div>
      </div>

      {error && (
        <div className="admin-banner admin-banner--error" role="alert">
          <span aria-hidden="true">✕</span>
          <span>{error}</span>
        </div>
      )}
      {notice && !error && (
        <div className="admin-banner admin-banner--success" role="status">
          <span aria-hidden="true">✓</span>
          <span>{notice}</span>
        </div>
      )}

      <section className="admin-section">
        <div className="admin-filter-row">
          <input
            type="search"
            className="admin-search"
            placeholder="Search by email or name…"
            aria-label="Search users by email or name"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            className="admin-select"
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
          >
            <option value="all">All roles</option>
            <option value="admin">Admins</option>
            <option value="user">Users</option>
          </select>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {filtered.length} of {profiles.length} shown
          </span>
        </div>

        {loading ? (
          <div className="admin-spinner">Loading users…</div>
        ) : filtered.length === 0 ? (
          <p className="admin-empty">
            {profiles.length === 0
              ? 'No user profiles found yet. Invite users from Supabase Dashboard → Authentication → Users.'
              : 'No users match the current search or filter.'}
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Name</th>
                  <th scope="col">Role</th>
                  <th scope="col">Joined</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const self = p.id === myProfile?.id
                  const lastAdmin = p.role === 'admin' && adminCount <= 1
                  return (
                    <tr key={p.id}>
                      <td>
                        {p.email ?? <span style={{ color: 'var(--text-muted)' }}>{p.id}</span>}
                        {self && (
                          <span className="admin-read-only-pill" style={{ marginLeft: '0.45rem' }}>
                            you
                          </span>
                        )}
                      </td>
                      <td>{p.full_name || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                      <td>
                        <span
                          className={`admin-role-badge ${p.role === 'admin' ? 'admin-role-badge--admin' : 'admin-role-badge--user'}`}
                        >
                          {p.role === 'admin' ? '★ admin' : 'user'}
                        </span>
                      </td>
                      <td>{p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}</td>
                      <td>
                        <button
                          type="button"
                          className="admin-btn admin-btn--sm admin-btn--ghost"
                          onClick={() => requestRoleChange(p)}
                          title={
                            self
                              ? 'You cannot change your own role'
                              : lastAdmin
                                ? 'Cannot demote the last admin'
                                : undefined
                          }
                        >
                          {p.role === 'admin' ? 'Demote to user' : 'Promote to admin'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
        <p style={{ margin: 0, fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
          Safety rails: your own role can&apos;t be changed here, the last remaining admin can&apos;t be
          demoted, and the database trigger enforces both rules even if a request bypasses this UI.
          New accounts are invited from Supabase Dashboard → Authentication → Users.
        </p>
      </section>

      <ConfirmDialog
        open={pending !== null}
        title={pending?.nextRole === 'admin' ? 'Grant admin access?' : 'Revoke admin access?'}
        tone={pending?.nextRole === 'admin' ? 'default' : 'danger'}
        busy={saving}
        confirmLabel={pending?.nextRole === 'admin' ? 'Make admin' : 'Revoke admin'}
        onCancel={() => setPending(null)}
        onConfirm={() => void confirmRoleChange()}
        body={
          pending ? (
            <>
              <p>
                <strong>{pending.profile.email ?? pending.profile.id}</strong> will change from{' '}
                <span className="admin-role-badge admin-role-badge--user">{pending.profile.role}</span> to{' '}
                <span
                  className={`admin-role-badge ${pending.nextRole === 'admin' ? 'admin-role-badge--admin' : 'admin-role-badge--user'}`}
                >
                  {pending.nextRole}
                </span>
                .
              </p>
              {pending.nextRole === 'admin' ? (
                <p>
                  Admins can manage users and privileged data. They will be asked to enroll
                  two-factor authentication before opening the admin area.
                </p>
              ) : (
                <p>They will immediately lose access to the admin console on their next visit.</p>
              )}
              {pendingBlockMessage && (
                <p style={{ color: 'var(--coral)', fontWeight: 600 }}>⚠ {pendingBlockMessage}</p>
              )}
            </>
          ) : null
        }
      />
    </>
  )
}

export default AdminUsersPage
