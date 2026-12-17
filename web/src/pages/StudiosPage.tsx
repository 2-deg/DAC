import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BarChart3, Code2, Database, FileSpreadsheet, FlaskConical, Maximize2, Minimize2, Sigma } from 'lucide-react'
import { MathStatsStudio } from '../studios/MathStatsStudio'
import { SpreadsheetStudio } from '../studios/SpreadsheetStudio'
import { SqlLabStudio } from '../studios/SqlLabStudio'
import { PythonStudio } from '../studios/PythonStudio'
import { CleaningEdaStudio } from '../studios/CleaningEdaStudio'
import { VizBiStudio } from '../studios/VizBiStudio'
import { useProgress } from '../context/ProgressContext'

const STUDIO_THEMES: Record<string, { border: string; badge: string; bgClass: string; subtitle: string; engine: string; dataset: string }> = {
  'math-stats': {
    border: 'border-indigo-500/30',
    badge: 'Scientific Graph Lab',
    bgClass: 'bg-dot-grid',
    subtitle: 'Interactive probability, inference, regression & time-series workbench',
    engine: 'Client-side Statistical Engine',
    dataset: 'bazaarpulse_ab_test_checkout.csv',
  },
  spreadsheet: {
    border: 'border-emerald-500/30',
    badge: 'Excel / Sheets Grid',
    bgClass: '',
    subtitle: 'Live formula evaluator with INDEX/MATCH, SUMIFS & downloadable .xlsx',
    engine: 'Reactive Formula Evaluator',
    dataset: 'BazaarPulse_Excel_Practice.xlsx',
  },
  sql: {
    border: 'border-amber-500/30',
    badge: 'SQLite-Wasm Engine',
    bgClass: '',
    subtitle: 'In-browser relational database with auto-graded missions & visual joins',
    engine: 'SQLite 3 (WebAssembly)',
    dataset: 'sql/bazaarpulse.db (Live)',
  },
  python: {
    border: 'border-violet-500/30',
    badge: 'Analytics Notebook',
    bgClass: '',
    subtitle: 'Step-by-step Pandas & Polars DataFrame transformation visualizer',
    engine: 'DataFrame Pipeline Inspector',
    dataset: 'bazaarpulse_orders_clean.csv',
  },
  'cleaning-eda': {
    border: 'border-rose-500/30',
    badge: 'Data Quality Audit Lab',
    bgClass: '',
    subtitle: 'Interactive cleaning rules & MNAR bias diagnostics on 512 raw orders',
    engine: 'Schema Contract & Audit Engine',
    dataset: 'bazaarpulse_orders_raw.csv (512 rows)',
  },
  'viz-bi': {
    border: 'border-cyan-500/30',
    badge: 'Executive BI & Viz Lab',
    bgClass: '',
    subtitle: 'Chart honesty baseline toggle, Power BI Star Schema & DAX filter context',
    engine: 'Semantic Model & Chart Critique',
    dataset: 'bazaarpulse_saas_pass_cohorts.csv',
  },
}

const TABS = [
  { id: 'math-stats', label: 'Math & Stats', icon: Sigma },
  { id: 'spreadsheet', label: 'Spreadsheet', icon: FileSpreadsheet },
  { id: 'sql', label: 'SQL (Live Wasm)', icon: Database },
  { id: 'python', label: 'Python & Pandas', icon: Code2 },
  { id: 'cleaning-eda', label: 'Cleaning & EDA', icon: FlaskConical },
  { id: 'viz-bi', label: 'Viz & Power BI', icon: BarChart3 },
]

export const StudiosPage: React.FC = () => {
  const [params, setParams] = useSearchParams()
  const activeTab = params.get('tab') || 'math-stats'
  const [fullscreen, setFullscreen] = useState(false)
  const { markStudioVisited } = useProgress()

  useEffect(() => {
    markStudioVisited(activeTab)
  }, [activeTab, markStudioVisited])

  return (
    <div className={fullscreen ? 'fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-primary)] p-6' : 'max-w-7xl mx-auto px-4 sm:px-6 py-10'}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
              Interactive Laboratories
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
              Data Analytics Studios
            </h1>
          </div>
          <button
            onClick={() => setFullscreen((f) => !f)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            {fullscreen ? 'Exit Focus Mode' : 'Immersive Focus Mode'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-4">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setParams({ tab: t.id })}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)] shadow-xs'
                    : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            )
          })}
        </div>

        <div
          className={`rounded-xl border ${STUDIO_THEMES[activeTab]?.border || 'border-[var(--border-subtle)]'} bg-[var(--bg-elevated)] ${STUDIO_THEMES[activeTab]?.bgClass || ''} p-5 sm:p-7 space-y-5`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
                  {STUDIO_THEMES[activeTab]?.badge}
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">{STUDIO_THEMES[activeTab]?.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-code">
              <span className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                {STUDIO_THEMES[activeTab]?.engine}
              </span>
              <span className="px-2.5 py-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-muted)]">
                {STUDIO_THEMES[activeTab]?.dataset}
              </span>
            </div>
          </div>
          {activeTab === 'math-stats' && <MathStatsStudio />}
          {activeTab === 'spreadsheet' && <SpreadsheetStudio />}
          {activeTab === 'sql' && <SqlLabStudio />}
          {activeTab === 'python' && <PythonStudio />}
          {activeTab === 'cleaning-eda' && <CleaningEdaStudio />}
          {activeTab === 'viz-bi' && <VizBiStudio />}
        </div>
      </div>
    </div>
  )
}
