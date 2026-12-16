import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Database, FlaskConical, Search, X } from 'lucide-react'
import curriculum from '../data/curriculum.json'
import datasets from '../data/dataset_catalog.json'

interface Props {
  open: boolean
  onClose: () => void
}

const STUDIO_ITEMS = [
  { id: 'math-stats', title: 'Mathematics & Statistics Laboratory', subtitle: 'Mean/Median, CLT, Bayes, Hypothesis Testing, Regression', path: '/studios?tab=math-stats' },
  { id: 'spreadsheet', title: 'Spreadsheet Studio (Excel & Sheets)', subtitle: 'Live SUMIFS, INDEX/MATCH, XLOOKUP, BazaarPulse Workbook', path: '/studios?tab=spreadsheet' },
  { id: 'sql', title: 'SQL Laboratory (Live SQLite-Wasm)', subtitle: 'Run real SQL on BazaarPulse DB, ER Diagrams, Window Functions', path: '/studios?tab=sql' },
  { id: 'python', title: 'Python Analytics Studio', subtitle: 'NumPy, Pandas, Polars Visual DataFrame Transformations', path: '/studios?tab=python' },
  { id: 'cleaning-eda', title: 'Data Cleaning & EDA Studio', subtitle: 'Interactive 512-row Messy Orders Pipeline, MNAR, Outliers', path: '/studios?tab=cleaning-eda' },
  { id: 'viz-bi', title: 'Data Visualization & BI Studio', subtitle: 'Chart Honesty Lab, Power BI Star Schema, DAX & Slicers', path: '/studios?tab=viz-bi' },
]

export const CommandSearch: React.FC<Props> = ({ open, onClose }) => {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (open) onClose()
      } else if (e.key === 'Escape' && open) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    const lessons = curriculum.lessons
      .filter((l) => !q || l.title.toLowerCase().includes(q) || l.lesson_id.toLowerCase().includes(q) || l.module_id.toLowerCase().includes(q))
      .slice(0, 8)
    const studios = STUDIO_ITEMS.filter((s) => !q || s.title.toLowerCase().includes(q) || s.subtitle.toLowerCase().includes(q))
    const ds = (datasets as Array<{ dataset_id: string; name: string; file: string }>)
      .filter((d) => !q || d.name.toLowerCase().includes(q) || d.dataset_id.toLowerCase().includes(q))
      .slice(0, 4)
    return { lessons, studios, ds }
  }, [query])

  if (!open) return null

  const go = (path: string) => {
    navigate(path)
    onClose()
    setQuery('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div
        className="w-full max-w-2xl rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <Search className="w-5 h-5 text-[var(--text-muted)]" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 60 lessons, 6 interactive studios, datasets, or concepts..."
            className="flex-1 bg-transparent text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none text-sm"
          />
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-[var(--bg-secondary)] text-[var(--text-muted)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {results.studios.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Interactive Studios
              </div>
              {results.studios.map((s) => (
                <button
                  key={s.id}
                  onClick={() => go(s.path)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[var(--bg-secondary)] text-left transition-colors"
                >
                  <FlaskConical className="w-4 h-4 text-[var(--accent)] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">{s.title}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate">{s.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {results.lessons.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Lessons ({curriculum.lessons.length} total)
              </div>
              {results.lessons.map((l) => (
                <button
                  key={l.lesson_id}
                  onClick={() => go(`/lesson/${l.lesson_id}`)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[var(--bg-secondary)] text-left transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-[var(--emerald)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">
                      <span className="font-mono-code text-xs text-[var(--text-muted)] mr-2">{l.lesson_id}</span>
                      {l.title}
                    </div>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)]">
                    {l.difficulty}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.ds.length > 0 && (
            <div>
              <div className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Datasets
              </div>
              {results.ds.map((d) => (
                <button
                  key={d.dataset_id}
                  onClick={() => go('/reference?tab=datasets')}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-[var(--bg-secondary)] text-left transition-colors"
                >
                  <Database className="w-4 h-4 text-[var(--amber)] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)] truncate">{d.name}</div>
                    <div className="text-xs text-[var(--text-muted)] font-mono-code">{d.dataset_id} · {d.file}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
