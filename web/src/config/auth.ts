/**
 * Auth configuration flags for DAU.
 *
 * ALLOW_PUBLIC_SIGNUP (default false):
 *   When false, /signup redirects to /login and the UI never advertises
 *   registration — only users invited from the Supabase Dashboard
 *   (Authentication → Users → Add user → Send invitation) can ever sign in.
 *   Flip via env (VITE_ALLOW_PUBLIC_SIGNUP=true) or here when open enrollment
 *   is wanted later.
 *
 * REQUIRE_ADMIN_MFA (default true):
 *   Admins must complete free TOTP enrollment / challenge (session aal2)
 *   before /admin unlocks. Client-side gate only — see the migration's
 *   is_admin_mfa() toggle for the server-side equivalent.
 *
 * SHOW_AUTH_NAV (default false):
 *   Controls whether the header shows the subtle Sign In / Admin / Sign Out
 *   pills. Hidden by default so admin entry stays unlisted — reach /login and
 *   /admin by URL. Set VITE_SHOW_AUTH_NAV=true (Netlify env var or web/.env)
 *   to surface the links in the header.
 */

const envPublicSignup = import.meta.env.VITE_ALLOW_PUBLIC_SIGNUP
export const ALLOW_PUBLIC_SIGNUP: boolean = envPublicSignup === 'true'

const envAdminMfa = import.meta.env.VITE_REQUIRE_ADMIN_MFA
export const REQUIRE_ADMIN_MFA: boolean = envAdminMfa !== 'false'

const envShowAuthNav = import.meta.env.VITE_SHOW_AUTH_NAV
export const SHOW_AUTH_NAV: boolean = envShowAuthNav === 'true'

/** Production site URL — used in docs and as the Supabase Site URL checklist value. */
export const PRODUCTION_SITE_URL = 'https://dac-k8us.netlify.app'
