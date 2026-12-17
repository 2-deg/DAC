import React, { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext'
import { ProgressProvider } from './context/ProgressContext'
import { Navbar } from './components/Navbar'
import { MobileBottomNav } from './components/MobileBottomNav'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LandingPage } from './pages/LandingPage'

const CurriculumPage = lazy(() => import('./pages/CurriculumPage').then((m) => ({ default: m.CurriculumPage })))
const LessonStudioPage = lazy(() => import('./pages/LessonStudioPage').then((m) => ({ default: m.LessonStudioPage })))
const StudiosPage = lazy(() => import('./pages/StudiosPage').then((m) => ({ default: m.StudiosPage })))
const WorkplacePage = lazy(() => import('./pages/WorkplacePage').then((m) => ({ default: m.WorkplacePage })))
const StoriesPage = lazy(() => import('./pages/StoriesPage').then((m) => ({ default: m.StoriesPage })))
const AssessmentsPage = lazy(() => import('./pages/AssessmentsPage').then((m) => ({ default: m.AssessmentsPage })))
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })))
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const ReferencePage = lazy(() => import('./pages/ReferencePage').then((m) => ({ default: m.ReferencePage })))

const ConceptIndex = lazy(() => import('./concepts/ConceptIndex'))
const SignalAtlas = lazy(() => import('./concepts/SignalAtlas'))
const DecisionLedger = lazy(() => import('./concepts/DecisionLedger'))
const UnifiedUniverse = lazy(() => import('./concepts/UnifiedUniverse'))
const Workbench = lazy(() => import('./concepts/Workbench'))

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
}

const RouteTitleUpdater: React.FC = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    if (!pathname.startsWith('/lesson/')) {
      document.title = ROUTE_TITLES[pathname] || 'Data Analytics Universe'
    }
  }, [pathname])
  return null
}

const PageLoader = () => (
  <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-[var(--text-muted)] animate-pulse">
    Loading studio...
  </div>
)

export const App: React.FC = () => {
  return (
    <ThemeProvider>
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
          <div className="min-h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] pb-14 md:pb-0">
            <Navbar />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none page-enter">
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/curriculum" element={<CurriculumPage />} />
                    <Route path="/lesson/:id" element={<LessonStudioPage />} />
                    <Route path="/studios" element={<StudiosPage />} />
                    <Route path="/workplace" element={<WorkplacePage />} />
                    <Route path="/stories" element={<StoriesPage />} />
                    <Route path="/assessments" element={<AssessmentsPage />} />
                    <Route path="/portfolio" element={<PortfolioPage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/reference" element={<ReferencePage />} />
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
                </Suspense>
              </ErrorBoundary>
            </main>
            <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/30 py-12 px-4 sm:px-6 text-xs text-[var(--text-muted)]">
              <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                <div className="space-y-2.5 lg:col-span-2">
                  <div className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    DAU / Data Analytics Universe
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] max-w-md leading-relaxed">
                    An original, evidence-grounded interactive learning platform taking analysts from measurement scales to SQL window functions, causal inference, and executive communication through BazaarPulse Commerce.
                  </p>
                  <div className="pt-1 flex flex-wrap items-center gap-3 text-[11px] font-mono-code text-[var(--text-muted)]">
                    <span>⌘K Search</span>
                    <span>·</span>
                    <span>f Focus Mode</span>
                    <span>·</span>
                    <span>60 Lessons · 6 Studios</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-primary)]">
                    Platform
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Link to="/curriculum" className="hover:text-[var(--text-primary)] transition-colors">12-Module Curriculum</Link>
                    <Link to="/studios" className="hover:text-[var(--text-primary)] transition-colors">Interactive Studios</Link>
                    <Link to="/workplace" className="hover:text-[var(--text-primary)] transition-colors">Virtual Workplace</Link>
                    <Link to="/assessments" className="hover:text-[var(--text-primary)] transition-colors">Practice & Mock Exams</Link>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-primary)]">
                    Resources
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Link to="/stories" className="hover:text-[var(--text-primary)] transition-colors">Comics & Analogies</Link>
                    <Link to="/portfolio" className="hover:text-[var(--text-primary)] transition-colors">Portfolio Briefs</Link>
                    <Link to="/reference" className="hover:text-[var(--text-primary)] transition-colors">Datasets & Sources</Link>
                    <Link to="/dashboard" className="hover:text-[var(--text-primary)] transition-colors">Mastery Progress</Link>
                  </div>
                </div>
              </div>
            </footer>
            <MobileBottomNav />
          </div>
            } />
          </Routes>
        </BrowserRouter>
      </ProgressProvider>
    </ThemeProvider>
  )
}

export default App
