/// <reference types="vite/client" />

/**
 * Typed environment variables.
 * Everything prefixed VITE_ is inlined into the public bundle — public values
 * only (Supabase URL + anon key). Never add secrets here.
 */
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
  /** "true" enables the public /signup route; anything else keeps it invite-only. */
  readonly VITE_ALLOW_PUBLIC_SIGNUP?: string
  /** "false" lets admins skip the TOTP enrollment gate; default is required. */
  readonly VITE_REQUIRE_ADMIN_MFA?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
