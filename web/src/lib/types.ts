/** Shared domain types for DAU auth + admin. */

export type UserRole = 'user' | 'admin'

/** Mirrors public.profiles (see supabase/migrations/001_secure_auth_admin.sql). */
export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  role: UserRole
  created_at: string | null
  updated_at: string | null
}

/** Mirrors public.admin_audit_logs (append-only; admin-readable). */
export interface AdminAuditLog {
  id: string
  actor_id: string | null
  actor_email: string | null
  action: string
  target_type: string | null
  target_id: string | null
  details: Record<string, unknown> | null
  created_at: string
}

/** Minimal shape of a TOTP factor from supabase.auth.mfa.listFactors(). */
export interface TotpFactor {
  id: string
  type: 'totp'
  status: 'verified' | 'unverified'
  friendlyName?: string | null
  createdAt?: string
  updatedAt?: string
}

/** Result of supabase.auth.mfa.enroll({ factorType: 'totp' }). */
export interface TotpEnrollment {
  factorId: string
  /** SVG data-URI QR code to scan with an authenticator app. */
  qrCode: string | null
  /** Manual-entry secret (base32) for authenticator apps without a camera. */
  secret: string | null
}

export type AalLevel = 'aal1' | 'aal2' | null

export interface ActionResult {
  ok: boolean
  /** Generic, user-safe error. Never includes whether an email exists. */
  error?: string
}
