/**
 * Single typed Supabase browser client for DAU.
 *
 * Reads ONLY public env vars (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 * These are safe to expose: the anon key is a public identifier guarded by
 * Postgres Row Level Security. The service_role key must NEVER appear here,
 * in any VITE_* variable, or in Netlify's public build env vars.
 *
 * Behavior when env vars are missing:
 *   • dev (`npm run dev`)  → throws immediately with setup instructions.
 *   • production build     → logs a console error and reports
 *     SUPABASE_CONFIGURED=false so the public site keeps working untouched and
 *     auth features render a clear "not configured" notice instead of crashing.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const SUPABASE_URL_ENV = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

const MISSING_ENV_MESSAGE =
  '[DAU] Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.\n' +
  '  1. Copy web/.env.example to web/.env\n' +
  '  2. Fill values from Supabase Dashboard → Project Settings → API.\n' +
  '  3. Restart the dev server.'

export const SUPABASE_CONFIGURED: boolean = Boolean(SUPABASE_URL_ENV && SUPABASE_ANON_KEY)

if (!SUPABASE_CONFIGURED) {
  if (import.meta.env.DEV) {
    // Fail loudly in development — the app cannot run without a database.
    throw new Error(MISSING_ENV_MESSAGE)
  }
  // In production, never break the public pages; degrade gracefully.
  console.error(MISSING_ENV_MESSAGE)
}

export const SUPABASE_URL: string | null = SUPABASE_CONFIGURED ? (SUPABASE_URL_ENV as string) : null

/** Public anon key — safe to expose (protected by RLS); used for health pings. */
export const SUPABASE_ANON_KEY_PUBLIC: string | null = SUPABASE_CONFIGURED
  ? (SUPABASE_ANON_KEY as string)
  : null

export const supabase: SupabaseClient | null = SUPABASE_CONFIGURED
  ? createClient(SUPABASE_URL_ENV as string, SUPABASE_ANON_KEY as string, {
      auth: {
        // Supabase's built-in session handling persists the session in
        // localStorage and refreshes tokens automatically. We deliberately do
        // NOT hand-roll any additional token storage.
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  : null

/**
 * Host of the configured Supabase project (e.g. "abcd1234.supabase.co") for a
 * read-only connection check in the admin settings page. Never exposes keys.
 */
export const SUPABASE_HOST: string | null = (() => {
  if (!SUPABASE_URL) return null
  try {
    return new URL(SUPABASE_URL).host
  } catch {
    return null
  }
})()
