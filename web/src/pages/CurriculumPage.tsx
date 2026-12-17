import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, CheckCircle2, Circle, GitBranch, Search } from 'lucide-react'
import curriculum from '../data/curriculum.json'
import { useProgress } from '../context/ProgressContext'

export const CurriculumPage: React.FC = () => {
  const { state } = useProgress()
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState<string>('All')
  const [selectedModule, setSelectedModule] = useState<string>('All')
  const [viewMode, setViewMode] = useState<'grid' | 'tree'>('grid')

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase()
    return curriculum.lessons.filter((l) => {
      if (difficulty !== 'All' && l.difficulty !== difficulty) return false
      if (selectedModule !== 'All' && l.module_id !== selectedModule) return false
      if (q && !l.title.toLowerCase().includes(q) && !l.lesson_id.toLowerCase().includes(q)) return false
      return true
    })
  }, [search, difficulty, selectedModule])

  const groupedByModule = useMemo(() => {
    return curriculum.modules
      .map((m) => ({
        ...m,
        lessons: filteredLessons.filter((l) => l.module_id === m.module_id),
      }))
      .filter((m) => m.lessons.length > 0)
  }, [filteredLessons])

  const completedCount = state.completedLessons.length
  const pct = Math.round((completedCount / curriculum.lessons.length) * 100)
  const resumeLesson = state.lastVisitedLesson
    ? curriculum.lessons.find((l) => l.lesson_id === state.lastVisitedLesson)
    : null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {resumeLesson && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/8">
          <div className="min-w-0">
            <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
              Continue Where You Left Off
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {resumeLesson.title}
            </div>
          </div>
          <Link
            to={`/lesson/${resumeLesson.lesson_id}`}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 shrink-0"
          >
            Resume Lesson →
          </Link>
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
            Complete 12-Module Roadmap
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            Curriculum & Learning Studio
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
            60 canonical lessons progressing from data measurement scales and statistics to SQL window functions, Python pipelines, BI semantic models, causal inference, and executive communication.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] w-full sm:w-auto sm:min-w-[220px]">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Your Progress</span>
            <span className="font-mono-code font-semibold text-[var(--accent)]">{pct}%</span>
          </div>
          <div className="mt-2 h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
            <div className="h-full bg-[var(--accent)] transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)]">
            {completedCount} of {curriculum.lessons.length} lessons completed
          </div>
        </div>
      </div>

      {/* Fanout-Style Curriculum Structure Jump-Index Grid */}
      <section className="space-y-2.5">
        <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
          Curriculum Structure · Jump to Module
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {curriculum.modules.map((m, i) => {
            const count = curriculum.lessons.filter((l) => l.module_id === m.module_id).length
            return (
              <a
                key={m.module_id}
                href={`#mod-${m.module_id}`}
                onClick={() => {
                  setSelectedModule('All')
                  setDifficulty('All')
                  setSearch('')
                }}
                className="group p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] transition-colors space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-code">
                  <span className="text-[var(--accent)] font-semibold">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[var(--text-muted)]">{count} lessons</span>
                </div>
                <div className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors line-clamp-1">
                  {m.title}
                </div>
              </a>
            )
          })}
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <div className="relative flex-1 min-w-0 w-full sm:min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter lessons by title or ID (e.g. L21, SQL, Bayes)..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className="px-3 py-2 rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none"
        >
          <option value="All">All 12 Modules</option>
          {curriculum.modules.map((m) => (
            <option key={m.module_id} value={m.module_id}>
              {m.module_id}: {m.title}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-subtle)]">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                difficulty === d
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-subtle)]">
          {(['grid', 'tree'] as const).map((vm) => (
            <button
              key={vm}
              onClick={() => setViewMode(vm)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                viewMode === vm
                  ? 'bg-[var(--bg-elevated)] text-[var(--accent)] shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {vm === 'grid' ? 'Grid View' : 'Skill Tree'}
            </button>
          ))}
        </div>
      </div>

      {/* Modules & Lessons */}
      {viewMode === 'tree' ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Completed</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[var(--accent)]" /> Unlocked & Ready</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[var(--border-strong)]" /> Prerequisites Pending</span>
          </div>
          {groupedByModule.map((mod) => (
            <div key={mod.module_id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-4">
              <div className="font-editorial text-lg text-[var(--text-primary)]">
                <span className="font-mono-code text-xs text-[var(--accent)] mr-2">{mod.module_id}</span>
                {mod.title}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {mod.lessons.map((lesson, idx) => {
                  const done = state.completedLessons.includes(lesson.lesson_id)
                  const unlocked = lesson.prerequisites.every((p) => state.completedLessons.includes(p))
                  const badgeCls = done
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : unlocked
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                  return (
                    <React.Fragment key={lesson.lesson_id}>
                      {idx > 0 && <span className="text-[var(--border-strong)] text-xs">→</span>}
                      <Link
                        to={`/lesson/${lesson.lesson_id}`}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-transform hover:scale-[1.02] ${badgeCls}`}
                      >
                        <div className="font-mono-code text-[10px] opacity-80">{lesson.chapter_id}</div>
                        <div className="font-semibold max-w-[190px] truncate">{lesson.title}</div>
                      </Link>
                    </React.Fragment>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="space-y-8">
        {groupedByModule.map((mod) => (
          <section key={mod.module_id} id={`mod-${mod.module_id}`} className="scroll-mt-20 space-y-3">
            <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
              <h2 className="font-editorial text-2xl sm:text-3xl text-[var(--text-primary)]">
                <span className="font-mono-code text-sm text-[var(--accent)] mr-2.5">{mod.module_id}</span>
                {mod.title}
              </h2>
              <span className="text-xs text-[var(--text-muted)]">{mod.lessons.length} lessons</span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {mod.lessons.map((lesson) => {
                const done = state.completedLessons.includes(lesson.lesson_id)
                const bookmarked = state.bookmarkedLessons.includes(lesson.lesson_id)
                return (
                  <Link
                    key={lesson.lesson_id}
                    to={`/lesson/${lesson.lesson_id}`}
                    className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 hover:border-[var(--accent)] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">
                          {lesson.lesson_id} · {lesson.chapter_id}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {bookmarked && <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />}
                          {done ? (
                            <CheckCircle2 className="w-4 h-4 text-[var(--emerald)]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[var(--border-strong)]" />
                          )}
                        </div>
                      </div>
                      <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                        {lesson.title}
                      </h3>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span>{lesson.difficulty}</span>
                      <span className="inline-flex items-center gap-1">
                        {lesson.prerequisites.length > 0 && (
                          <>
                            <GitBranch className="w-3 h-3" />
                            {lesson.prerequisites.join(', ')}
                          </>
                        )}
                      </span>
                      <span>~{lesson.estimated_minutes} min</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>
      )}
    </div>
  )
}
