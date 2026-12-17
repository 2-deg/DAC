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

const STUDIO_THEMES: Record<string, { border: string; badge: string; bgClass: string; subtitle: string }> = {
  'math-stats': {
    border: 'border-indigo-500/30',
    badge: 'Scientific Graph Lab',
    bgClass: 'bg-dot-grid',
    subtitle: 'Interactive probability, inference, regression & time-series workbench',
  },
  spreadsheet: {
    border: 'border-emerald-500/30',
    badge: 'Excel / Sheets Grid',
    bgClass: '',
    subtitle: 'Live formula evaluator with INDEX/MATCH, SUMIFS & downloadable .xlsx',
  },
  sql: {
    border: 'border-amber-500/30',
    badge: 'SQLite-Wasm Engine',
    bgClass: '',
    subtitle: 'In-browser relational database with auto-graded missions & visual joins',
  },
  python: {
    border: 'border-violet-500/30',
    badge: 'Analytics Notebook',
    bgClass: '',
    subtitle: 'Step-by-step Pandas & Polars DataFrame transformation visualizer',
  },
  'cleaning-eda': {
    border: 'border-rose-500/30',
    badge: 'Data Quality Audit Lab',
    bgClass: '',
    subtitle: 'Interactive cleaning rules & MNAR bias diagnostics on 512 raw orders',
  },
  'viz-bi': {
    border: 'border-cyan-500/30',
    badge: 'Executive BI & Viz Lab',
    bgClass: '',
    subtitle: 'Chart honesty baseline toggle, Power BI Star Schema & DAX filter context',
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
          className={`rounded-xl border-2 ${STUDIO_THEMES[activeTab]?.border || 'border-[var(--border-subtle)]'} bg-[var(--bg-elevated)] ${STUDIO_THEMES[activeTab]?.bgClass || ''} p-5 sm:p-7 space-y-5`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-subtle)]">
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              {STUDIO_THEMES[activeTab]?.badge}
            </span>
            <span className="text-xs text-[var(--text-muted)]">{STUDIO_THEMES[activeTab]?.subtitle}</span>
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
