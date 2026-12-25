import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase, SUPABASE_CONFIGURED } from '../lib/supabase'
import type { AalLevel, ActionResult, Profile, TotpEnrollment, TotpFactor, UserRole } from '../lib/types'

interface AuthContextType {
  /** True until the initial session lookup resolves. */
  loading: boolean
  /** False when env vars are missing (public pages still work; auth is disabled). */
  authAvailable: boolean
  session: Session | null
  user: User | null
  profile: Profile | null
  /** profile row was fetched (or confirmed missing) for the current session. */
  profileLoaded: boolean
  isAdmin: boolean
  /** Authenticator assurance level of the current session (aal1 = password only, aal2 = TOTP verified). */
  aal: AalLevel
  signIn: (email: string, password: string) => Promise<SignInResult>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<ActionResult>
  updateProfile: (patch: { full_name?: string }) => Promise<ActionResult>
  /** TOTP helpers (free tier — authenticator app, no SMS). */
  listFactors: () => Promise<TotpFactor[]>
  enrollTotp: (friendlyName?: string) => Promise<TotpEnrollment>
  challengeFactor: (factorId: string) => Promise<{ ok: boolean; challengeId?: string; error?: string }>
  verifyChallenge: (factorId: string, challengeId: string, code: string) => Promise<ActionResult>
  unenrollFactor: (factorId: string) => Promise<ActionResult>
}

export interface SignInResult extends ActionResult {
  /** True when the user has MFA factors enrolled and must complete a challenge. */
  mfaRequired: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const GENERIC_CREDENTIALS_ERROR = 'Invalid email or password. Please try again.'
const GENERIC_UNEXPECTED_ERROR = 'Something went wrong. Please try again in a moment.'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [profileLoaded, setProfileLoaded] = useState(false)
  const [aal, setAal] = useState<AalLevel>(null)
  // Guards against profile fetches for stale users racing after sign-out.
  const userIdRef = useRef<string | null>(null)

  const refreshAal = useCallback(async () => {
    if (!supabase) return
    try {
      const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      setAal((data?.currentLevel as AalLevel) ?? null)
    } catch {
      setAal(null)
    }
  }, [])

  const fetchProfile = useCallback(async (userId: string) => {
    if (!supabase) return
    userIdRef.current = userId
    setProfileLoaded(false)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()
      if (userIdRef.current !== userId) return // stale — user signed out meanwhile
      if (error) {
        if (import.meta.env.DEV) {
          console.warn('[DAU] profile fetch failed — has migration 001_secure_auth_admin.sql been applied?', error.message)
        }
        setProfile(null)
      } else {
        setProfile((data as Profile | null) ?? null)
      }
    } catch {
      if (userIdRef.current === userId) setProfile(null)
    } finally {
      if (userIdRef.current === userId) setProfileLoaded(true)
    }
  }, [])

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let cancelled = false

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (cancelled) return
        setSession(data.session)
        setUser(data.session?.user ?? null)
        if (data.session?.user) {
          void fetchProfile(data.session.user.id)
          void refreshAal()
        } else {
          setProfile(null)
          setProfileLoaded(true)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (event === 'SIGNED_OUT' || !nextSession?.user) {
        // Clear ALL cached auth/admin state.
        userIdRef.current = null
        setProfile(null)
        setProfileLoaded(true)
        setAal(null)
        return
      }
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        // Fetch outside the callback (avoids supabase-js deadlock when called
        // synchronously inside onAuthStateChange).
        queueMicrotask(() => {
          void fetchProfile(nextSession.user.id)
          void refreshAal()
        })
      }
    })

    return () => {
      cancelled = true
      subscription.subscription.unsubscribe()
    }
  }, [fetchProfile, refreshAal])

  const signIn = useCallback(async (email: string, password: string): Promise<SignInResult> => {
    if (!supabase) return { ok: false, mfaRequired: false, error: 'Authentication is not configured.' }
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error) {
        // Generic message on purpose — never reveal whether an email exists.
        return { ok: false, mfaRequired: false, error: GENERIC_CREDENTIALS_ERROR }
      }
      // Users with TOTP enrolled get a valid aal1 session; they must complete
      // a challenge to reach aal2. Send them to /mfa for the code entry.
      const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
      const mfaRequired = data?.nextLevel === 'aal2'
      return { ok: true, mfaRequired }
    } catch {
      return { ok: false, mfaRequired: false, error: GENERIC_UNEXPECTED_ERROR }
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    // Clear cached state first so admin data disappears immediately.
    userIdRef.current = null
    setSession(null)
    setUser(null)
    setProfile(null)
    setProfileLoaded(true)
    setAal(null)
    try {
      await supabase.auth.signOut()
    } catch {
      // Session may already be gone; nothing to do.
    }
  }, [])

  const resetPassword = useCallback(async (email: string): Promise<ActionResult> => {
    if (!supabase) return { ok: false, error: 'Authentication is not configured.' }
    try {
      const redirectTo = `${window.location.origin}/reset-password`
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
      if (error) return { ok: false, error: GENERIC_UNEXPECTED_ERROR }
      // Same reply regardless of account existence → no email enumeration.
      return { ok: true }
    } catch {
      return { ok: false, error: GENERIC_UNEXPECTED_ERROR }
    }
  }, [])

  const updateProfile = useCallback(async (patch: { full_name?: string }): Promise<ActionResult> => {
    if (!supabase || !user) return { ok: false, error: 'Not signed in.' }
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: patch.full_name ?? '' })
        .eq('id', user.id)
      if (error) return { ok: false, error: error.message }
      await fetchProfile(user.id)
      return { ok: true }
    } catch {
      return { ok: false, error: GENERIC_UNEXPECTED_ERROR }
    }
  }, [fetchProfile, user])

  // ── TOTP (free authenticator-app MFA) ────────────────────────────────────────

  const listFactors = useCallback(async (): Promise<TotpFactor[]> => {
    if (!supabase) return []
    const { data, error } = await supabase.auth.mfa.listFactors()
      if (error) return []
    return ((data?.totp ?? []) as unknown as TotpFactor[])
  }, [])

  const enrollTotp = useCallback(async (friendlyName = 'DAU Authenticator'): Promise<TotpEnrollment> => {
    if (!supabase) throw new Error('Authentication is not configured.')
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName })
    if (error || !data) throw new Error(error?.message ?? 'Enrollment failed.')
    return {
      factorId: data.id,
      qrCode: data.totp?.qr_code ?? null,
      secret: data.totp?.secret ?? null,
    }
  }, [])

  const challengeFactor = useCallback(async (factorId: string) => {
    if (!supabase) return { ok: false as const, error: 'Authentication is not configured.' }
    const { data, error } = await supabase.auth.mfa.challenge({ factorId })
    if (error || !data) return { ok: false as const, error: error?.message ?? 'Could not start verification.' }
    return { ok: true as const, challengeId: data.id }
  }, [])

  const verifyChallenge = useCallback(async (factorId: string, challengeId: string, code: string): Promise<ActionResult> => {
    if (!supabase) return { ok: false, error: 'Authentication is not configured.' }
    try {
      const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code: code.replace(/\s+/g, '') })
      if (error) return { ok: false, error: 'Invalid or expired code. A new challenge has been started.' }
      setAal('aal2')
      return { ok: true }
    } catch {
      return { ok: false, error: GENERIC_UNEXPECTED_ERROR }
    }
  }, [])

  const unenrollFactor = useCallback(async (factorId: string): Promise<ActionResult> => {
    if (!supabase) return { ok: false, error: 'Authentication is not configured.' }
    try {
      const { error } = await supabase.auth.mfa.unenroll({ factorId })
      if (error) return { ok: false, error: error.message }
      await refreshAal()
      return { ok: true }
    } catch {
      return { ok: false, error: GENERIC_UNEXPECTED_ERROR }
    }
  }, [refreshAal])

  const isAdmin = profile?.role === ('admin' satisfies UserRole)

  const value = useMemo<AuthContextType>(
    () => ({
      loading,
      authAvailable: SUPABASE_CONFIGURED,
      session,
      user,
      profile,
      profileLoaded,
      isAdmin,
      aal,
      signIn,
      signOut,
      resetPassword,
      updateProfile,
      listFactors,
      enrollTotp,
      challengeFactor,
      verifyChallenge,
      unenrollFactor,
    }),
    [loading, session, user, profile, profileLoaded, isAdmin, aal, signIn, signOut, resetPassword, updateProfile, listFactors, enrollTotp, challengeFactor, verifyChallenge, unenrollFactor],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export { GENERIC_CREDENTIALS_ERROR, GENERIC_UNEXPECTED_ERROR }
