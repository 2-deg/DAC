/**
 * Production build guard.
 *
 * Production builds FAIL with a clear message when the Supabase env vars are
 * missing — so a broken login can never ship silently again. Covered hosts:
 *   • Netlify   — CONTEXT=production
 *   • Render    — RENDER=true on the service build, except pull-request
 *                 previews (IS_PULL_REQUEST=true), which stay in banner mode
 * Local builds and previews are unaffected: without a production context the
 * app intentionally degrades to the "not configured" banner instead.
 *
 * Wired into `npm run build` (see package.json).
 */
const CONTEXT = process.env.CONTEXT ?? ''
const RENDER = process.env.RENDER ?? ''
const IS_PULL_REQUEST = process.env.IS_PULL_REQUEST ?? ''

const isNetlifyProduction = CONTEXT === 'production'
const isRenderProduction = RENDER === 'true' && IS_PULL_REQUEST !== 'true'

if (!isNetlifyProduction && !isRenderProduction) process.exit(0)

const missing = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY'].filter(
  (key) => !process.env[key] || process.env[key].trim() === '',
)

if (missing.length > 0) {
  console.error(
    [
      '',
      '✋ Production build blocked: Supabase environment variables are missing.',
      `   Missing: ${missing.join(', ')}`,
      '',
      '   Fix (2 minutes):',
      '   1. Set these in your hosting dashboard (enabled for production builds):',
      '      • Netlify → Site configuration → Environment variables',
      '      • Render   → your service → Environment (or the blueprint prompt)',
      '        VITE_SUPABASE_URL      = https://gxptylvlrszgndnmmois.supabase.co',
      '        VITE_SUPABASE_ANON_KEY = the public anon/publishable key',
      '          (Supabase → Project Settings → API keys — NOT the service_role/secret key)',
      '   2. Trigger a clear-cache deploy.',
      '',
    ].join('\n'),
  )
  process.exit(1)
}

console.log('✓ Supabase env vars present for production build')
