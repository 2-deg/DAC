import React, { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { ProgressProvider } from './context/ProgressContext'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/AuthContext'
import { RequireAuth, RequireAdmin, RequireContent, LessonGate } from './components/auth/guards'
import { ALLOW_PUBLIC_SIGNUP } from './config/auth'
import { Navbar } from './components/Navbar'
import { SiteFooter } from './components/SiteFooter'
import { ErrorBoundary } from './components/ErrorBoundary'

const CurriculumPage = lazy(() => import('./pages/CurriculumPage').then((m) => ({ default: m.CurriculumPage })))
const LessonStudioPage = lazy(() => import('./pages/LessonStudioPage').then((m) => ({ default: m.LessonStudioPage })))
const StudiosPage = lazy(() => import('./pages/StudiosPage').then((m) => ({ default: m.StudiosPage })))
const WorkplacePage = lazy(() => import('./pages/WorkplacePage').then((m) => ({ default: m.WorkplacePage })))
const StoriesPage = lazy(() => import('./pages/StoriesPage').then((m) => ({ default: m.StoriesPage })))
const AssessmentsPage = lazy(() => import('./pages/AssessmentsPage').then((m) => ({ default: m.AssessmentsPage })))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ReferencePage = lazy(() => import('./pages/ReferencePage').then((m) => ({ default: m.ReferencePage })))

const LoginPage = lazy(() => import('./pages/auth/LoginPage'))
const SignupPage = lazy(() => import('./pages/auth/SignupPage'))
const MfaPage = lazy(() => import('./pages/auth/MfaPage'))
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/auth/ResetPasswordPage'))

const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const AdminOverviewPage = lazy(() => import('./admin/OverviewPage'))
const AdminUsersPage = lazy(() => import('./admin/UsersPage'))
const AdminContentPage = lazy(() => import('./admin/ContentPage'))
const AdminSettingsPage = lazy(() => import('./admin/SettingsPage'))
const ConceptIndex = lazy(() => import('./concepts/ConceptIndex'))
const SignalAtlas = lazy(() => import('./concepts/SignalAtlas'))
const DecisionLedger = lazy(() => import('./concepts/DecisionLedger'))
const UnifiedUniverse = lazy(() => import('./concepts/UnifiedUniverse'))
const Workbench = lazy(() => import('./concepts/Workbench'))
const SignalHome = lazy(() => import("./pages/SignalHome"))

const ROUTE_TITLES: Record<string, string> = {
  '/concept': 'V2 Concept Selection · Data Analytics Universe',
  '/concept/a': 'Signal Atlas · Data Analytics Universe',
  '/concept/b': 'Decision Ledger · Data Analytics Universe',
  '/concept/unified': 'Unified Analytical Universe · Data Analytics Universe',
  '/concept/c': 'Workbench · Data Analytics Universe',
  '/': 'Data Analytics Universe · Interactive Learning Platform',
  '/curriculum': 'Curriculum · Data Analytics Universe',
  '/studios': 'Interactive Studios · Data Analytics Universe',
  '/workplace': 'Virtual Analyst Workplace · Data Analytics Universe',
  '/stories': 'Comics, Characters & Analogies · Data Analytics Universe',
  '/assessments': 'Assessments & Mock Exams · Data Analytics Universe',
  '/portfolio': 'Portfolio Projects · Data Analytics Universe',
  '/dashboard': 'Learning Dashboard · Data Analytics Universe',
  '/reference': 'Datasets, Sources & Reference · Data Analytics Universe',
  '/login': 'Sign In · Data Analytics Universe',
  '/signup': 'Create Account · Data Analytics Universe',
  '/mfa': 'Two-Factor Authentication · Data Analytics Universe',
  '/forgot-password': 'Password Recovery · Data Analytics Universe',
  '/reset-password': 'Reset Password · Data Analytics Universe',
  '/admin': 'Admin Overview · Data Analytics Universe',
  '/admin/users': 'Admin Users · Data Analytics Universe',
  '/admin/content': 'Admin Content · Data Analytics Universe',
  '/admin/settings': 'Admin Security & Settings · Data Analytics Universe',
}

const RouteTitleUpdater: React.FC = () => {
  const { pathname } = useLocation()
  const { loading: authLoading, session, isAdmin } = useAuth()
  useEffect(() => {
    if (!pathname.startsWith('/lesson/')) {
      if (pathname.startsWith('/admin')) {
        // Never flash an admin title while the guard is resolving, or when the
        // visitor is unauthenticated / non-admin (they are about to be
        // redirected to /login or the access-denied page).
        if (authLoading) return
        if (!session || !isAdmin) {
          document.title = 'Sign In · Data Analytics Universe'
          return
        }
      }
      document.title = ROUTE_TITLES[pathname] || 'Data Analytics Universe'
    }
  }, [pathname, authLoading, session, isAdmin])
  return null
}

/** Layout-preserving skeleton for lazy route chunks — no full-page text flash. */
const PageLoader = () => (
  <div className="max-w-6xl mx-auto px-4 py-10" role="status" aria-busy="true" aria-label="Loading">
    <div className="space-y-4 animate-pulse" aria-hidden="true">
      <div className="h-10 w-2/3 max-w-md rounded-xl bg-[var(--accent-soft)]" />
      <div className="h-5 w-1/2 max-w-sm rounded-lg bg-[var(--bg-secondary)]" />
      <div className="grid sm:grid-cols-2 gap-4 pt-2">
        <div className="h-40 rounded-2xl bg-[var(--bg-secondary)]" />
        <div className="h-40 rounded-2xl bg-[var(--bg-secondary)]" />
      </div>
      <div className="h-24 rounded-2xl bg-[var(--bg-secondary)]" />
    </div>
    <span className="sr-only">Loading…</span>
  </div>
)

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProgressProvider>
          <BrowserRouter>
          <RouteTitleUpdater />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-[var(--accent)] focus:text-white focus:text-xs focus:font-semibold focus:shadow-lg"
          >
            Skip to main content
          </a>
          <Routes>
            <Route path="/concept/*" element={
              <main id="main-content" tabIndex={-1}>
                <ErrorBoundary><Suspense fallback={<PageLoader />}><Routes>
                  <Route index element={<ConceptIndex />} />
                  <Route path="a" element={<SignalAtlas />} />
                  <Route path="b" element={<DecisionLedger />} />
                  <Route path="c" element={<Workbench />} />
                  <Route path="unified" element={<UnifiedUniverse />} />
                  <Route path="*" element={<ConceptIndex />} />
                </Routes></Suspense></ErrorBoundary>
              </main>
            } />
            <Route path="*" element={
          <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
            <Navbar />
            <ErrorBoundary>
              <Suspense fallback={<main id="main-content" tabIndex={-1} className="flex-1"><PageLoader /></main>}>
                <main id="main-content" tabIndex={-1} className="flex-1 outline-none page-enter">
                  <Routes>
                    {/* ── Public: landing preview, auth flows, 404 ── */}
                    <Route path="/" element={<SignalHome />} />
                    {/* ── Learning content: requires sign-in (see config/access.ts).
                        While auth initializes a skeleton renders — no content flash. ── */}
                    <Route path="/curriculum" element={<RequireContent><CurriculumPage /></RequireContent>} />
                    <Route path="/lesson/:id" element={<LessonGate><LessonStudioPage /></LessonGate>} />
                    <Route path="/studios" element={<RequireContent><StudiosPage /></RequireContent>} />
                    <Route path="/workplace" element={<RequireContent><WorkplacePage /></RequireContent>} />
                    <Route path="/stories" element={<RequireContent><StoriesPage /></RequireContent>} />
                    <Route path="/assessments" element={<RequireContent><AssessmentsPage /></RequireContent>} />
                    <Route path="/portfolio" element={<RequireContent><PortfolioPage /></RequireContent>} />
                    <Route path="/dashboard" element={<RequireContent><DashboardPage /></RequireContent>} />
                    <Route path="/reference" element={<RequireContent><ReferencePage /></RequireContent>} />
                    {/* ── Auth flows (UX layer; real security lives in RLS) ── */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    {/* /signup is invite-only by default: redirect at the ROUTE level so the URL and
                        page title flip to /login instantly, before the lazy chunk even loads. */}
                    <Route
                      path="/signup"
                      element={ALLOW_PUBLIC_SIGNUP ? <SignupPage /> : <Navigate to="/login" replace />}
                    />
                    <Route
                      path="/mfa"
                      element={
                        <RequireAuth>
                          <MfaPage />
                        </RequireAuth>
                      }
                    />
                    {/* ── Admin console (session + role admin [+ MFA] enforced) ── */}
                    <Route
                      path="/admin"
                      element={
                        <RequireAdmin>
                          <AdminLayout />
                        </RequireAdmin>
                      }
                    >
                      <Route index element={<AdminOverviewPage />} />
                      <Route path="users" element={<AdminUsersPage />} />
                      <Route path="content" element={<AdminContentPage />} />
                      <Route path="settings" element={<AdminSettingsPage />} />
                    </Route>
                    <Route
                      path="*"
                      element={
                        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
                          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Page not found</h1>
                          <p className="text-sm text-[var(--text-secondary)]">
                            That route doesn&apos;t exist. Jump back to the homepage or curriculum.
                          </p>
                          <div className="flex items-center justify-center gap-3">
                            <Link to="/" className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white">
                              Go Home
                            </Link>
                            <Link to="/curriculum" className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] text-[var(--text-primary)]">
                              Browse Curriculum
                            </Link>
                          </div>
                        </div>
                      }
                    />
                  </Routes>
                </main>
                <SiteFooter />
              </Suspense>
            </ErrorBoundary>
          </div>
            } />
          </Routes>
        </BrowserRouter>
        </ProgressProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
