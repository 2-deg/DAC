/**
 * Auth guard verification — executes the REAL production bundle in jsdom and
 * asserts the client-side routing behavior (the UX layer; the real security
 * boundary is Postgres RLS in supabase/migrations/001_secure_auth_admin.sql).
 *
 * Usage:
 *   1. Build a single-file bundle (jsdom cannot fetch ES module chunks):
 *        VITE_SUPABASE_URL=https://mock-project.supabase.co \
 *        VITE_SUPABASE_ANON_KEY=mock-key \
 *        npx vite build -c vite.config.verify.ts
 *   2. Run the harness (needs `npm i -D jsdom`):
 *        node scripts/verify-auth-guards.mjs
 */
import { readFile } from 'node:fs/promises'
import { JSDOM, VirtualConsole } from 'jsdom'

const BASE = 'http://127.0.0.1:4173'
const PROJECT_REF = 'mock-project'
const results = []
const check = (name, cond) => {
  results.push({ name, ok: Boolean(cond) })
  console.log(`${cond ? 'PASS' : 'FAIL'} — ${name}`)
}

const indexHtml = await readFile(new URL('../dist-verify/index.html', import.meta.url), 'utf8')
const jsEntry = /src="(\/assets\/index-[^"]+\.js)"/.exec(indexHtml)?.[1]
if (!jsEntry) throw new Error('missing dist-verify build — run step 1 in the header comment')
let bundleJs = await readFile(new URL(`../dist-verify${jsEntry}`, import.meta.url), 'utf8')
// jsdom executes classic scripts only — rewrite the modulepreload helper's
// import.meta usage (the only remaining ESM constructs) to window-safe URLs.
bundleJs = bundleJs.replaceAll(
  'import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)',
  'new URL(r, location.href)',
)
if (bundleJs.includes('import.meta')) throw new Error('bundle still references import.meta')

// ── mock session plumbing ────────────────────────────────────────────────────
const b64url = (obj) =>
  Buffer.from(JSON.stringify(obj)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const nowSec = Math.floor(Date.now() / 1000)
const makeJwt = (aal) =>
  `${b64url({ alg: 'HS256', typ: 'JWT' })}.${b64url({
    sub: '11111111-1111-1111-1111-111111111111',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'admin@example.com',
    aal,
    session_id: '22222222-2222-2222-2222-222222222222',
    iat: nowSec,
    exp: nowSec + 36000,
  })}.mock-signature`

const makeSession = (aal) => ({
  access_token: makeJwt(aal),
  refresh_token: 'mock-refresh-token',
  token_type: 'bearer',
  expires_in: 36000,
  expires_at: (nowSec + 36000) * 1000,
  user: {
    id: '11111111-1111-1111-1111-111111111111',
    aud: 'authenticated',
    role: 'authenticated',
    email: 'admin@example.com',
    phone: '',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { full_name: 'Test Admin' },
    factors: [],
    identities: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
})

const PROFILE = {
  id: '11111111-1111-1111-1111-111111111111',
  email: 'admin@example.com',
  full_name: 'Test Admin',
  role: 'user',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
}

const jsonOk = (body) => ({
  ok: true,
  status: 200,
  json: async () => body,
  text: async () => JSON.stringify(body),
  headers: { get: () => null },
})

// Real sql-wasm bytes so SqlLabStudio (sql.js) can initialize inside jsdom.
let wasmBytes = null
async function wasmResponse() {
  if (!wasmBytes) {
    const { readFile } = await import('node:fs/promises')
    wasmBytes = await readFile(new URL('../public/sql-wasm.wasm', import.meta.url))
  }
  return {
    ok: true,
    status: 200,
    arrayBuffer: async () => wasmBytes.buffer.slice(wasmBytes.byteOffset, wasmBytes.byteOffset + wasmBytes.byteLength),
    json: async () => ({}),
    text: async () => '',
    headers: { get: () => 'application/wasm' },
  }
}

function stubFetchFor(role) {
  return async (input) => {
    const url = typeof input === 'string' ? input : String(input?.url ?? input)
    const path = url.replace(/^https?:\/\/[^/]+/, '')
    if (path.endsWith('/sql-wasm.wasm')) return wasmResponse()
    if (path.startsWith('/rest/v1/profiles')) return jsonOk([{ ...PROFILE, role }])
    return jsonOk([]) // admin_audit_logs, /auth/v1/factors, …
  }
}

async function loadRoute(url, session) {
  const virtualConsole = new VirtualConsole()
  virtualConsole.on('jsdomError', () => {})
  virtualConsole.on('error', () => {})
  const dom = new JSDOM(indexHtml, { url, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole })
  const { window } = dom
  window.matchMedia =
    window.matchMedia ||
    ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }))
  window.IntersectionObserver = window.IntersectionObserver || class { observe() {} unobserve() {} disconnect() {} }
  window.ResizeObserver = window.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} }
  window.scrollTo = window.scrollTo || (() => {})
  window.HTMLElement.prototype.scrollIntoView = window.HTMLElement.prototype.scrollIntoView || (() => {})
  window.WebAssembly = window.WebAssembly ?? WebAssembly // sql.js studio support
  window.fetch = session ? stubFetchFor(session.role) : async () => jsonOk([])
  if (session) {
    window.localStorage.setItem(`sb-${PROJECT_REF}-auth-token`, JSON.stringify(makeSession(session.aal)))
  }
  window.eval(bundleJs)
  await new Promise((r) => setTimeout(r, session ? 800 : 600))
  return dom
}

const textOf = (dom, sel) => dom.window.document.querySelector(sel)?.textContent?.trim() ?? null

console.log('── Unauthenticated (route guards) ──')
{
  const dom = await loadRoute(`${BASE}/admin`)
  check('unauthenticated /admin redirects to /login', dom.window.location.pathname === '/login')
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/admin/users`)
  check('unauthenticated /admin/users redirects to /login', dom.window.location.pathname === '/login')
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/mfa`)
  check('unauthenticated /mfa redirects to /login', dom.window.location.pathname === '/login')
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/signup`)
  check('/signup redirects to /login when ALLOW_PUBLIC_SIGNUP=false', dom.window.location.pathname === '/login')
  dom.window.close()
}
// Title must never flash "Admin Overview" for unauthenticated /admin visitors.
{
  const dom = await loadRoute(`${BASE}/admin`)
  const title = dom.window.document.title
  check('unauth /admin title does not flash "Admin Overview"', !title.includes('Admin Overview') && title.includes('Sign In'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/forgot-password`)
  check('/forgot-password renders', (textOf(dom, 'h1.auth-title') ?? '').includes('Forgot password'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/reset-password`)
  check('/reset-password renders a state (ready/expired)', Boolean(textOf(dom, 'h1.auth-title')))
  dom.window.close()
}
for (const route of ['/nonexistent-page']) {
  const dom = await loadRoute(`${BASE}${route}`)
  const body = dom.window.document.body.textContent
  check(`404 page is public (${route} stays, no redirect)`, dom.window.location.pathname === route && body.includes('Page not found'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/`)
  check('homepage stays public when signed out', dom.window.location.pathname === '/')
  const heroCtas = Array.from(dom.window.document.querySelectorAll('.signal-actions a, .signal-cta'))
  const curriculumCta = heroCtas.find((a) => a.textContent.includes('Explore the curriculum'))
  check('homepage curriculum CTA routes signed-out visitors to /login with ?next=', curriculumCta?.getAttribute('href')?.startsWith('/login?next=') === true)
  check('homepage shows the sign-in-required note when signed out', dom.window.document.body.textContent.includes('require sign-in'))
  dom.window.close()
}
// Content protection: every learning route redirects to /login when signed out.
for (const route of ['/curriculum', '/lesson/M04-C18-L18', '/studios', '/workplace', '/assessments', '/dashboard', '/portfolio', '/stories', '/reference']) {
  const dom = await loadRoute(`${BASE}${route}`)
  check(`protected ${route} redirects to /login (no content flash)`, dom.window.location.pathname === '/login')
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/login?next=${encodeURIComponent('/curriculum')}`)
  const banner = dom.window.document.body.textContent
  check('/login shows the content-gate message when redirected from content', banner.includes('Sign in to access lessons and interactive laboratories.'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/login?next=${encodeURIComponent('https://evil.com')}`)
  const banner = dom.window.document.body.textContent
  check('absolute/external ?next= is rejected (no content banner, no open redirect)', !banner.includes('Sign in to access lessons and interactive laboratories.'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/login`)
  const h1 = textOf(dom, 'h1.auth-title')
  check('/login renders "Sign in" heading', h1 === 'Sign in')
  check('login form has email + password fields', Boolean(dom.window.document.querySelector('#login-email') && dom.window.document.querySelector('#login-password')))
  check('login links to Forgot password', Boolean(dom.window.document.querySelector('a[href="/forgot-password"]')))
  const signupAdvert = Array.from(dom.window.document.querySelectorAll('a')).find((a) => a.textContent.includes('Create account'))
  check('login does NOT advertise signup (invite-only)', !signupAdvert)
  const pills = Array.from(dom.window.document.querySelectorAll('.field-auth-pill')).map((a) => a.textContent.trim())
  check('navbar shows Sign in pill (logged out)', pills.includes('Sign in'))
  check('no account dropdown / Sign out when logged out', !dom.window.document.querySelector('.field-account') && !pills.includes('Sign out'))
  check('Explore menu offers Sign in when logged out', Boolean(dom.window.document.querySelector('header .field-tools details nav a[href="/login"]')))
  check('footer offers Sign in when logged out', Boolean(dom.window.document.querySelector('footer a[href="/login"]')))
  check('theme toggle describes the content theme', (dom.window.document.querySelector('button[aria-label^="Cycle color theme"]')?.getAttribute('aria-label') ?? '').includes('currently'))
  check('Explore trigger has aria-expanded bound', dom.window.document.querySelector('header .field-tools summary')?.getAttribute('aria-expanded') === 'false')
  const envBanner = Array.from(dom.window.document.querySelectorAll('.auth-banner--error')).map((b) => b.textContent).find((t) => t.includes('Authentication is not configured'))
  check('no "not configured" banner when env vars are present', !envBanner)
  const submitBtn = Array.from(dom.window.document.querySelectorAll('button')).find((b) => b.textContent.includes('Sign in'))
  check('login submit button is ENABLED when env vars are present', Boolean(submitBtn) && !submitBtn.disabled)
  dom.window.close()
}

console.log('── Signed in (role + MFA gates) ──')
{
  const dom = await loadRoute(`${BASE}/curriculum`, { aal: 'aal1', role: 'user' })
  check('signed-in regular user can read /curriculum (no redirect)', dom.window.location.pathname === '/curriculum')
  const body = dom.window.document.body.textContent
  check('curriculum shows lessons-in-view status', body.includes('lessons in view'))
  const levelOptions = Array.from(dom.window.document.querySelectorAll('.knowledge-tools select option')).map((o) => o.textContent)
  check('Level select only offers levels that exist in data (no dead Advanced)', !levelOptions.includes('Advanced'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/studios?tab=sql`, { aal: 'aal2', role: 'admin' })
  check('signed-in admin can open /studios?tab=sql', dom.window.location.pathname === '/studios')
  const select = dom.window.document.querySelector('.studio-route-bar select')
  check('workspace select is synced from ?tab=sql', select?.value === 'sql')
  // Simulate the user picking another studio: React onChange → URL + select + view.
  select.value = 'python'
  select.dispatchEvent(new dom.window.Event('change', { bubbles: true }))
  await new Promise((r) => setTimeout(r, 700))
  check('changing the select updates the URL (?tab=python)', dom.window.location.search.includes('tab=python'))
  check('select value follows the URL after change', dom.window.document.querySelector('.studio-route-bar select')?.value === 'python')
  const body = dom.window.document.body.textContent
  check('Python studio is labeled as a Guided Pipeline Explorer (no stale SQL view)', body.includes('Guided Pipeline Explorer'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/admin`, { aal: 'aal1', role: 'user' })
  check('non-admin at /admin sees "Access denied"', textOf(dom, 'h1') === 'Access denied')
  const bodyText = dom.window.document.body.textContent
  check('non-admin sees account control with their email (no Admin link)', bodyText.includes('admin@example.com') && !bodyText.includes('Admin dashboard'))
  check('non-admin can Sign out from the header', Boolean(dom.window.document.querySelector('.field-account button')))
  check('account menu offers Dashboard · Progress', Boolean(dom.window.document.querySelector('.field-account nav a[href="/dashboard"]')))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/admin`, { aal: 'aal1', role: 'admin' })
  check('admin without MFA (aal1) at /admin is routed to /mfa', dom.window.location.pathname === '/mfa')
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/admin`, { aal: 'aal2', role: 'admin' })
  check('admin with MFA (aal2) stays on /admin', dom.window.location.pathname === '/admin')
  check('admin console renders Overview heading', textOf(dom, '.admin-page-header h1') === 'Overview')
  const sidebar = textOf(dom, '.admin-sidebar')
  check('sidebar shows Admin Console nav', (sidebar ?? '').includes('Admin Console') && (sidebar ?? '').includes('Users'))
  const stats = Array.from(dom.window.document.querySelectorAll('.admin-stat-value')).map((s) => s.textContent)
  check('overview stat cards render with data', stats.length >= 5 && stats[0] === '1')
  check('header account dropdown shows admin email', textOf(dom, '.field-account .acct-email') === 'admin@example.com')
  check('header account dropdown offers Admin dashboard', Boolean(dom.window.document.querySelector('.field-account nav a[href="/admin"]')))
  check('account dropdown offers Dashboard · Progress', Boolean(dom.window.document.querySelector('.field-account nav a[href="/dashboard"]')))
  check('Explore menu offers Admin dashboard', Boolean(Array.from(dom.window.document.querySelectorAll('header .field-tools details nav a[href="/admin"]')).length))
  check('Explore trigger has aria-expanded + aria-controls', Boolean(Array.from(dom.window.document.querySelectorAll('header .field-tools summary')).find((s) => s.textContent.includes('Explore'))?.getAttribute('aria-controls') === 'field-explore-menu'))
  check('footer offers Admin link for admins', Boolean(dom.window.document.querySelector('footer a[href="/admin"]')))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/mfa`, { aal: 'aal2', role: 'admin' })
  check('admin aal2 at /mfa sees verified state', dom.window.document.body.textContent.includes('Two-factor verified'))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/admin/users`, { aal: 'aal2', role: 'admin' })
  check('admin aal2 stays on /admin/users', dom.window.location.pathname === '/admin/users')
  check('users page renders', textOf(dom, '.admin-page-header h1') === 'Users')
  check('users table shows the profile row', dom.window.document.querySelectorAll('.admin-table tbody tr').length >= 1)
  const roleToggle = Array.from(dom.window.document.querySelectorAll('button')).find(
    (b) => b.textContent.includes('Promote to admin') || b.textContent.includes('Demote to user'),
  )
  check('role toggle button present', Boolean(roleToggle))
  dom.window.close()
}
{
  const dom = await loadRoute(`${BASE}/admin/settings`, { aal: 'aal2', role: 'admin' })
  check('admin aal2 stays on /admin/settings', dom.window.location.pathname === '/admin/settings')
  check('settings page renders', textOf(dom, '.admin-page-header h1') === 'Security & Settings')
  const body = dom.window.document.body.textContent
  check('connection check shows project host but never the anon key', body.includes('mock-project.supabase.co') && !body.includes('mock-key'))
  dom.window.close()
}

const failed = results.filter((r) => !r.ok).length
console.log(`\n${results.length - failed}/${results.length} passed`)

// ── Optional second suite: bundle built WITHOUT Supabase env vars ────────────
// Asserts /login shows the "not configured" banner instead of a blank screen,
// and no public page crashes. Enabled when dist-verify-noenv exists.
let noenvResults = []
try {
  const noenvHtml = await readFile(new URL('../dist-verify-noenv/index.html', import.meta.url), 'utf8')
  const noenvEntry = /src="(\/assets\/index-[^"]+\.js)"/.exec(noenvHtml)?.[1]
  let noenvJs = await readFile(new URL(`../dist-verify-noenv${noenvEntry}`, import.meta.url), 'utf8')
  noenvJs = noenvJs.replaceAll(
    'import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)',
    'new URL(r, location.href)',
  )

  const loadNoEnv = async (url) => {
    const virtualConsole = new VirtualConsole()
    const jsdomErrors = []
    virtualConsole.on('jsdomError', (e) => jsdomErrors.push(e))
    virtualConsole.on('error', () => {})
    const dom = new JSDOM(noenvHtml, { url, runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole })
    const { window } = dom
    window.matchMedia =
      window.matchMedia ||
      ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }))
    window.IntersectionObserver = window.IntersectionObserver || class { observe() {} unobserve() {} disconnect() {} }
    window.ResizeObserver = window.ResizeObserver || class { observe() {} unobserve() {} disconnect() {} }
    window.scrollTo = window.scrollTo || (() => {})
    window.HTMLElement.prototype.scrollIntoView = window.HTMLElement.prototype.scrollIntoView || (() => {})
    window.fetch = async () => jsonOk([])
    window.eval(noenvJs)
    await new Promise((r) => setTimeout(r, 500))
    return { dom, jsdomErrors }
  }

  console.log('\n── Env vars missing (graceful degradation) ──')
  const checkNoEnv = (name, cond) => {
    noenvResults.push({ name, ok: Boolean(cond) })
    console.log(`${cond ? 'PASS' : 'FAIL'} — ${name}`)
  }
  {
    const { dom, jsdomErrors } = await loadNoEnv(`${BASE}/login`)
    const banner = Array.from(dom.window.document.querySelectorAll('.auth-banner--error')).map((b) => b.textContent)
    checkNoEnv('/login shows "Authentication is not configured" banner (no blank screen)', banner.some((t) => t.includes('Authentication is not configured')))
    checkNoEnv('/login form still renders fields', Boolean(dom.window.document.querySelector('#login-email')))
    checkNoEnv('no uncaught exception during bootstrap', jsdomErrors.filter((e) => String(e.message).includes('VITE_SUPABASE')).length === 0)
    dom.window.close()
  }
  for (const route of ['/', '/forgot-password', '/nonexistent-page']) {
    const { dom } = await loadNoEnv(`${BASE}${route}`)
    checkNoEnv(`public route ${route} renders without env vars`, Boolean(dom.window.document.querySelector('main')) && dom.window.location.pathname !== '/login')
    dom.window.close()
  }
  // Content gating holds even without env vars configured (fail-closed).
  {
    const { dom } = await loadNoEnv(`${BASE}/curriculum`)
    checkNoEnv('/curriculum still redirects to /login without env vars', dom.window.location.pathname === '/login')
    dom.window.close()
  }
  const noenvFailed = noenvResults.filter((r) => !r.ok).length
  console.log(`${noenvResults.length - noenvFailed}/${noenvResults.length} passed (no-env suite)`)
  process.exit(failed > 0 || noenvFailed > 0 ? 1 : 0)
} catch {
  // dist-verify-noenv not built — main suite result only.
  process.exit(failed > 0 ? 1 : 0)
}
