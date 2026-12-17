import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Database,
  FileSpreadsheet,
  FlaskConical,
  GitBranch,
  LayoutList,
  LineChart,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react'
import curriculum from '../data/curriculum.json'
import { useProgress } from '../context/ProgressContext'
import { DataPipelineHero } from '../components/DataPipelineHero'

const ROLES = [
  'Senior Data Analyst',
  'BI & Semantic Architect',
  'Experimentation Lead',
  'Analytics Engineer',
]

const MODULE_DEPS: Record<string, string[]> = {
  M01: [],
  M02: ['M01'],
  M03: ['M01'],
  M04: ['M01'],
  M05: ['M01', 'M04'],
  M06: ['M02', 'M05'],
  M07: ['M06'],
  M08: ['M03', 'M04', 'M07'],
  M09: ['M04', 'M08'],
  M10: ['M02', 'M05', 'M09'],
  M11: ['M05', 'M08'],
  M12: ['M08', 'M09', 'M11'],
}

const LAYERS = [
  { name: '01 · Foundations', ids: ['M01', 'M02', 'M03'] },
  { name: '02 · Core Languages', ids: ['M04', 'M05', 'M06'] },
  { name: '03 · Visuals & BI', ids: ['M07', 'M08', 'M09'] },
  { name: '04 · Causal & Systems', ids: ['M10', 'M11', 'M12'] },
]

const PATHWAYS = [
  {
    title: 'Full-Stack Data Analyst',
    bullets: [
      'Measurement scales & probability to causal inference',
      'SQLite-Wasm, Excel dynamic arrays & Pandas pipelines',
      '6 portfolio-ready BazaarPulse case briefs',
    ],
    meta: '12 modules · 60 lessons · Free',
    to: '/curriculum',
  },
  {
    title: 'SQL & Semantic BI',
    bullets: [
      '3-valued NULL logic, CTEs, window functions & query plans',
      'Star schemas, DAX filter context & Tableau LODs',
      'Live browser SQLite-Wasm database with auto-graded missions',
    ],
    meta: 'Modules M04, M08, M09 · 16 lessons',
    to: '/studios?tab=sql',
  },
  {
    title: 'Statistics & Experimentation',
    bullets: [
      'Bayes theorem, CLT, power analysis & multiple comparisons',
      'A/B testing at scale: SRM detection, peeking & CUPED',
      'Difference-in-Differences & Simpson’s Paradox labs',
    ],
    meta: 'Modules M02, M10 · 11 lessons',
    to: '/studios?tab=math-stats',
  },
  {
    title: 'Cleaning, Python & Engineering',
    bullets: [
      'MCAR/MAR/MNAR missingness, deduplication & schema drift',
      'NumPy vectorization, Pandas method chaining & Polars',
      'ETL vs ELT, dbt pipelines, governance & safe AI workflows',
    ],
    meta: 'Modules M05, M06, M11, M12 · 19 lessons',
    to: '/studios?tab=cleaning-eda',
  },
]

const STUDIOS = [
  {
    id: 'sql',
    name: 'SQLite-Wasm Laboratory',
    desc: 'Execute real SQL against BazaarPulse Commerce tables, inspect joins, and complete auto-graded missions.',
    tag: 'Live Wasm Engine',
    icon: Database,
    to: '/studios?tab=sql',
  },
  {
    id: 'math-stats',
    name: 'Math & Statistics Lab',
    desc: '7 live experiments: CLT simulator, Bayes base-rate calculator, p-hacking & SRM detector.',
    tag: '7 Experiments',
    icon: FlaskConical,
    to: '/studios?tab=math-stats',
  },
  {
    id: 'spreadsheet',
    name: 'Spreadsheet Studio',
    desc: 'Interactive SUMIFS, XLOOKUP, dynamic arrays, and downloadable 3-sheet BazaarPulse Excel workbook.',
    tag: 'Excel + Sheets',
    icon: FileSpreadsheet,
    to: '/studios?tab=spreadsheet',
  },
  {
    id: 'python',
    name: 'Python & Pandas Studio',
    desc: 'Vectorization, method chaining, groupby reshaping, and SQL-vs-Python tool selection patterns.',
    tag: 'NumPy · Pandas',
    icon: Terminal,
    to: '/studios?tab=python',
  },
  {
    id: 'cleaning-eda',
    name: 'Data Cleaning & EDA Lab',
    desc: 'Toggle deduplication, city harmonization, and outlier flags on messy 512-row order data.',
    tag: 'Before / After',
    icon: Wand2,
    to: '/studios?tab=cleaning-eda',
  },
  {
    id: 'viz-bi',
    name: 'Visualization & BI Studio',
    desc: 'Chart honesty lab, truncated-axis distortion inspector, and Power BI star-schema filter context.',
    tag: 'DAX · Charts',
    icon: LineChart,
    to: '/studios?tab=viz-bi',
  },
]

export const LandingPage: React.FC = () => {
  const { state } = useProgress()
  const [roleIdx, setRoleIdx] = useState(0)
  const [selectedModId, setSelectedModId] = useState('M04')
  const [mapMode, setMapMode] = useState<'map' | 'list'>('map')

  useEffect(() => {
    const t = window.setInterval(() => {
      setRoleIdx((i) => (i + 1) % ROLES.length)
    }, 3200)
    return () => window.clearInterval(t)
  }, [])

  const selectedMod =
    curriculum.modules.find((m) => m.module_id === selectedModId) || curriculum.modules[0]
  const selectedLessons = curriculum.lessons.filter((l) => l.module_id === selectedModId)
  const activePrereqs = new Set(MODULE_DEPS[selectedModId] || [])
  const completedSet = new Set(state.completedLessons)
  const totalPct = Math.round((state.completedLessons.length / curriculum.lessons.length) * 100)

  return (
    <div className="overflow-x-clip">
      {/* 1. HERO — Restrained, Authoritative Editorial Architecture */}
      <section className="border-b border-[var(--border-subtle)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 sm:pt-20 sm:pb-20 space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="font-mono-code text-[11px] uppercase tracking-wider text-[var(--text-primary)] font-semibold">
              Live
            </span>
            <span>12 modules · 60 lessons · 6 interactive browser studios</span>
          </div>

          <div className="max-w-3xl space-y-5">
            <h1 className="font-editorial text-4xl sm:text-6xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.08]">
              Everything a{' '}
              <span className="text-[var(--accent)] transition-opacity duration-300">
                {ROLES[roleIdx]}
              </span>{' '}
              knows. Mapped.
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Learn what it takes to operate at a senior analytical level — sequenced lessons in
              statistics, SQL, Excel, Python, BI semantic models, and causal inference, paired with
              live browser laboratories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/lesson/M01-C01-L01"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-primary)] text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Start learning free <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#knowledge-map"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              Explore knowledge map
            </a>
          </div>

          {/* Quiet Technical Proof Strip */}
          <div className="pt-6 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            {[
              { k: '60 Lessons', v: '43,000+ words · AST math & tables' },
              { k: '6 Live Studios', v: 'SQLite-Wasm, Stats, Excel, BI' },
              { k: '7 Verified CSVs', v: 'SHA-256 BazaarPulse datasets' },
              { k: '66 MCQs + 24 Cards', v: 'Timed mock exam & weak-topic drill' },
            ].map((stat) => (
              <div key={stat.k} className="space-y-0.5">
                <div className="font-mono-code font-semibold text-[var(--text-primary)]">{stat.k}</div>
                <div className="text-[var(--text-muted)]">{stat.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE KNOWLEDGE ECOSYSTEM MAP */}
      {/* Interactive Raw Data -> Executive Decision Pipeline */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-10 space-y-8">
        <DataPipelineHero />

        {/* Asymmetric BazaarPulse Commerce Universe Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-[var(--border-subtle)]">
          <div className="lg:col-span-5 space-y-3">
            <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--accent)]">
              One Cohesive Business Universe
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Built around BazaarPulse Commerce.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              No disconnected toy iris datasets. Every SQL join, Python cleaning contract, A/B test, and executive memo runs on the same realistic Indian e-commerce &amp; SaaS dataset ecosystem.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                to="/workplace"
                className="text-xs font-mono-code px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors"
              >
                Open Virtual Workplace →
              </Link>
              <Link
                to="/reference"
                className="text-xs font-mono-code px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                Inspect 7 CSVs + SQLite DB
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { name: 'Mira Nair', role: 'Junior Analyst', note: 'Surfaces real learner traps' },
              { name: 'Arjun Mehta', role: 'Principal Mentor', note: 'Guards denominators & rigor' },
              { name: 'Tara Kapoor', role: 'VP of Growth', note: 'Urgent executive briefs' },
              { name: 'Dev Sharma', role: 'Data Engineer', note: 'Schemas, pipelines & SLAs' },
            ].map((c) => (
              <div
                key={c.name}
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-1"
              >
                <div className="text-xs font-semibold text-[var(--text-primary)]">{c.name}</div>
                <div className="text-[11px] font-mono-code text-[var(--accent)]">{c.role}</div>
                <div className="text-[11px] text-[var(--text-muted)] leading-snug pt-0.5">{c.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="knowledge-map" className="border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
                Learning Universe
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                Interactive 12-Module Knowledge Map
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-xl">
                Select any module node to highlight its prerequisites and inspect its chapters.
              </p>
              <div className="flex items-center gap-3 pt-1 max-w-xs">
                <div className="flex-1 h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent)] transition-all duration-300"
                    style={{ width: `${totalPct}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono-code text-[var(--text-muted)] shrink-0">
                  {state.completedLessons.length}/{curriculum.lessons.length} ({totalPct}%)
                </span>
              </div>
            </div>
            <div className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 text-xs">
              <button
                type="button"
                onClick={() => setMapMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                  mapMode === 'map'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" /> Map
              </button>
              <button
                type="button"
                onClick={() => setMapMode('list')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
                  mapMode === 'list'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" /> List
              </button>
            </div>
          </div>

          {mapMode === 'map' ? (
            <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
              {/* Layered DAG Nodes */}
              <div className="space-y-4">
                {LAYERS.map((layer) => (
                  <div key={layer.name} className="space-y-2">
                    <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
                      {layer.name}
                    </div>
                    <div className="grid sm:grid-cols-3 gap-2.5">
                      {layer.ids.map((id) => {
                        const mod = curriculum.modules.find((m) => m.module_id === id)
                        if (!mod) return null
                        const isSelected = selectedModId === id
                        const isPrereq = activePrereqs.has(id)
                        const modLessons = curriculum.lessons.filter((l) => l.module_id === id)
                        const doneCount = modLessons.filter((l) => completedSet.has(l.lesson_id)).length
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setSelectedModId(id)}
                            className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[var(--accent)] bg-[var(--bg-elevated)] ring-1 ring-[var(--accent)]'
                                : isPrereq
                                  ? 'border-emerald-500/50 bg-emerald-500/5'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code">
                              <span className={isSelected ? 'text-[var(--accent)] font-bold' : 'text-[var(--text-muted)]'}>
                                {id}
                              </span>
                              {isPrereq && (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">
                                  Prereq
                                </span>
                              )}
                              {!isPrereq && (
                                <span className="text-[10px] text-[var(--text-muted)]">
                                  {doneCount}/{modLessons.length}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-semibold text-[var(--text-primary)] mt-1 leading-snug">
                              {mod.title}
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Selected Module Inspector Panel */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono-code">
                    <span className="text-[var(--accent)] font-semibold">{selectedMod.module_id}</span>
                    <span className="text-[var(--text-muted)]">{selectedLessons.length} lessons</span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold text-[var(--text-primary)]">
                    {selectedMod.title}
                  </h3>
                  {activePrereqs.size > 0 && (
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Prerequisites:{' '}
                      <span className="font-mono-code text-emerald-600 dark:text-emerald-400">
                        {Array.from(activePrereqs).join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {selectedLessons.map((l) => (
                    <li key={l.lesson_id}>
                      <Link
                        to={`/lesson/${l.lesson_id}`}
                        className="flex items-center justify-between gap-2 py-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors"
                      >
                        <span className="truncate">{l.title}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                      </Link>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/lesson/${selectedLessons[0]?.lesson_id || 'M01-C01-L01'}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:opacity-90"
                >
                  Open {selectedMod.module_id} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] divide-y divide-[var(--border-subtle)]">
              {curriculum.modules.map((mod) => {
                const modLessons = curriculum.lessons.filter((l) => l.module_id === mod.module_id)
                return (
                  <Link
                    key={mod.module_id}
                    to={`/lesson/${modLessons[0]?.lesson_id || 'M01-C01-L01'}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-secondary)]/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono-code text-xs text-[var(--accent)] font-semibold w-9">
                        {mod.module_id}
                      </span>
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {mod.title}
                      </span>
                    </div>
                    <span className="text-xs font-mono-code text-[var(--text-muted)]">
                      {modLessons.length} lessons →
                    </span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. PICK YOUR PATH — Fanout-Inspired Structured Pathways */}
      <section className="border-b border-[var(--border-subtle)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
          <div className="space-y-1.5">
            <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
              Pick your path
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
              Choose where to start
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {PATHWAYS.map((p) => (
              <Link
                key={p.title}
                to={p.to}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)] transition-colors flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <h3 className="font-editorial text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {p.title}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
                    {p.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <span className="text-[var(--accent)] mt-1">·</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs">
                  <span className="font-mono-code text-[var(--text-muted)]">{p.meta}</span>
                  <span className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] inline-flex items-center gap-1">
                    Open <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. INTERACTIVE LABORATORIES — Editorial Hairline Grid */}
      <section>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
                Hands-On Execution
              </div>
              <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
                6 Live Browser Studios
              </h2>
            </div>
            <Link
              to="/studios"
              className="text-xs font-semibold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              Open all studios <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {STUDIOS.map((s) => {
              const Icon = s.icon
              return (
                <Link
                  key={s.id}
                  to={s.to}
                  className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 hover:border-[var(--accent)] transition-colors space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-4 h-4 text-[var(--accent)]" />
                    <span className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
                      {s.tag}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
                      {s.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{s.desc}</p>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Quiet Footer CTA */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[var(--accent)] shrink-0" />
              <div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">
                  Ready to inspect real BazaarPulse Commerce cases & assessments?
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  66 MCQs, 15-minute timed mock exam, 12 industry case studies, and 6 portfolio briefs.
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/assessments"
                className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)]"
              >
                Assessments
              </Link>
              <Link
                to="/workplace"
                className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:opacity-90"
              >
                Virtual Workplace
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
