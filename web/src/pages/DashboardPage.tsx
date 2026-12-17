import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bookmark, Download, RotateCcw, Upload } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import curriculum from '../data/curriculum.json'
import { useProgress } from '../context/ProgressContext'
import { ConceptFlashcardStrip } from '../components/ConceptFlashcardStrip'

export const DashboardPage: React.FC = () => {
  const { state, exportProgress, importProgress, resetProgress } = useProgress()
  const [importMsg, setImportMsg] = useState<string | null>(null)

  const totalLessons = curriculum.lessons.length
  const completedLessons = state.completedLessons.length
  const answeredMcqs = Object.keys(state.mcqAnswers).length
  const correctMcqs = Object.values(state.mcqAnswers).filter((a) => a.correct).length

  // Recommend next lessons whose prerequisites are satisfied and not yet completed
  const recommended = useMemo(() => {
    const doneSet = new Set(state.completedLessons)
    return curriculum.lessons
      .filter((l) => !doneSet.has(l.lesson_id) && l.prerequisites.every((p) => doneSet.has(p)))
      .slice(0, 4)
  }, [state.completedLessons])

  const moduleChartData = useMemo(() => {
    const doneSet = new Set(state.completedLessons)
    return curriculum.modules.map((m) => {
      const modLessons = curriculum.lessons.filter((l) => l.module_id === m.module_id)
      const done = modLessons.filter((l) => doneSet.has(l.lesson_id)).length
      return {
        module: m.module_id,
        pct: modLessons.length ? Math.round((done / modLessons.length) * 100) : 0,
      }
    })
  }, [state.completedLessons])

  const handleExport = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'dau-progress.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    file.text().then((txt) => {
      const ok = importProgress(txt)
      setImportMsg(ok ? 'Progress imported successfully!' : 'Invalid JSON file.')
    })
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
            Personalized Learning Dashboard
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            Your Real Analytical Progress
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Stored locally in your browser — zero fabricated stats. Export or import anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Import JSON
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={resetProgress}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      {importMsg && (
        <div className="p-3 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-medium">{importMsg}</div>
      )}

      {/* Real Activity KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Lessons Completed</div>
          <div className="font-editorial text-4xl text-[var(--text-primary)] mt-1">
            {completedLessons} <span className="text-lg text-[var(--text-muted)]">/ {totalLessons}</span>
          </div>
        </div>
        <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">MCQ Accuracy</div>
          <div className="font-editorial text-4xl text-[var(--emerald)] mt-1">
            {answeredMcqs > 0 ? `${Math.round((correctMcqs / answeredMcqs) * 100)}%` : '0%'}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">{correctMcqs} / {answeredMcqs} answered</div>
        </div>
        <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Studios Explored</div>
          <div className="font-editorial text-4xl text-[var(--accent)] mt-1">
            {state.visitedStudios.length} <span className="text-lg text-[var(--text-muted)]">/ 6</span>
          </div>
        </div>
        <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Projects & Tickets</div>
          <div className="font-editorial text-4xl text-amber-500 mt-1">
            {state.completedMilestones.length + state.completedTickets.length}{' '}
            <span className="text-lg text-[var(--text-muted)]">/ 9</span>
          </div>
        </div>
      </div>

      {/* Module Mastery Chart (Real Progress Across M01-M12) */}
      <div className="p-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-xl text-[var(--text-primary)]">Module Completion Map (M01–M12)</h2>
            <p className="text-xs text-[var(--text-muted)]">Updates live as you complete lessons across each module.</p>
          </div>
        </div>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={moduleChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
              <XAxis dataKey="module" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} unit="%" />
              <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
              <Bar dataKey="pct" fill="#4f46e5" radius={[6, 6, 0, 0]} name="Completed %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recommended Next Lessons (DAG-aware) */}
      <div className="space-y-3">
        <h2 className="font-editorial text-2xl text-[var(--text-primary)]">
          Recommended Next Lessons (Prerequisites Ready)
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {recommended.map((l) => (
            <Link
              key={l.lesson_id}
              to={`/lesson/${l.lesson_id}`}
              className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] transition-all flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-mono-code text-xs text-[var(--accent)]">{l.lesson_id} · {l.module_id}</div>
                <div className="font-semibold text-sm text-[var(--text-primary)] mt-0.5">{l.title}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Bookmarks */}
      {state.bookmarkedLessons.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-editorial text-2xl text-[var(--text-primary)] inline-flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-amber-500" /> Bookmarked Lessons
          </h2>
          <div className="flex flex-wrap gap-2">
            {state.bookmarkedLessons.map((id) => (
              <Link
                key={id}
                to={`/lesson/${id}`}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono-code text-xs hover:border-[var(--accent)]"
              >
                {id}
              </Link>
            ))}
          </div>
        </div>
      )}

      <ConceptFlashcardStrip />
    </div>
  )
}
