/**
 * Production build guard.
 *
 * Netlify production deploys (CONTEXT=production) FAIL with a clear message
 * when the Supabase env vars are missing — so a broken login can never ship
 * silently again. Local builds and deploy previews are unaffected: without a
 * production context the app intentionally degrades to the "not configured"
 * banner instead.
 *
 * Wired into `npm run build` (see package.json).
 */
const CONTEXT = process.env.CONTEXT ?? ''

if (CONTEXT !== 'production') process.exit(0)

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
      '   1. Netlify → Site configuration → Environment variables → Add a variable',
      '      • VITE_SUPABASE_URL      = https://gxptylvlrszgndnmmois.supabase.co',
      '      • VITE_SUPABASE_ANON_KEY = the public anon/publishable key',
      '        (Supabase → Project Settings → API keys — NOT the service_role/secret key)',
      '      → set both with scope "Builds" enabled for the Production context',
      '   2. Deploys → Trigger deploy → Clear cache and deploy site',
      '',
    ].join('\n'),
  )
  process.exit(1)
}

console.log('✓ Supabase env vars present for production build')
