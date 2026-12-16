import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  FileSpreadsheet,
  FlaskConical,
  Sigma,
  Sparkles,
} from 'lucide-react'

const MESSY_ROWS = [
  { id: 'BP-1001', city: 'mumbai ', amount: '₹600', status: 'Delivered', flag: 'Whitespace' },
  { id: 'BP-1001', city: 'Mumbai', amount: '₹600', status: 'Delivered', flag: 'Duplicate!' },
  { id: 'BP-1004', city: 'DELHI', amount: '₹1,800', status: 'Cancelled', flag: 'Excluded' },
  { id: 'BP-1099', city: 'BLR', amount: '₹48,500', status: 'Delivered', flag: 'B2B Whale' },
]

const CLEAN_ROWS = [
  { id: 'BP-1001', city: 'Mumbai', amount: '₹600', status: 'Delivered', flag: 'B2C Verified' },
  { id: 'BP-1002', city: 'Bengaluru', amount: '₹450', status: 'Delivered', flag: 'B2C Verified' },
  { id: 'BP-1003', city: 'Mumbai', amount: '₹530', status: 'Delivered', flag: 'B2C Verified' },
  { id: 'BP-1099', city: 'Bengaluru', amount: '₹48,500', status: 'Delivered', flag: 'Segmented B2B' },
]

const INDUSTRIES = [
  'E-Commerce', 'Streaming & Media', 'Ride-Hailing', 'Banking & FinTech',
  'Healthcare Ops', 'Retail & Supply Chain', 'SaaS & Retention', 'Food Delivery',
  'Marketing Attribution', 'Telecom', 'Manufacturing SPC', 'Public Sector',
]

export const LandingPage: React.FC = () => {
  const [cleanMode, setCleanMode] = useState(false)
  const [outlierVal, setOutlierVal] = useState(550)

  const base = [420, 480, 510, 530, 560, 610, outlierVal]
  const mean = base.reduce((a, b) => a + b, 0) / base.length
  const sorted = [...base].sort((a, b) => a - b)
  const median = sorted[Math.floor(sorted.length / 2)]

  return (
    <div className="overflow-x-hidden">
      {/* SECTION 1: Architectural Hero with Ambient Spotlight & Interactive Chaos → Clarity */}
      <section className="relative hero-spotlight border-b border-[var(--border-subtle)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/80 backdrop-blur-md text-xs font-medium text-[var(--text-secondary)] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              60 Visual Lessons · Live Browser SQLite · 6 Interactive Studios
            </div>
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.75rem] leading-[1.06] text-[var(--text-primary)]">
              Master data analytics by{' '}
              <span className="bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 bg-clip-text text-transparent">
                investigating real data.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
              No passive walls of text. Query a real SQLite database in your browser, debug messy e-commerce pipelines, run statistical simulations, and solve stakeholder tickets at BazaarPulse Commerce.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/lesson/M01-C01-L01"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:opacity-95 transition-all shadow-md shadow-indigo-500/20 hover:-translate-y-0.5"
              >
                Start Lesson 1 <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/studios"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-semibold hover:bg-[var(--bg-secondary)] transition-all hover:-translate-y-0.5"
              >
                Open Interactive Studios
              </Link>
            </div>
          </div>

          {/* Interactive Chaos -> Clarity Widget in Sleek Window Chrome */}
          <div className="lg:col-span-6">
            <div className="premium-card rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                  </div>
                  <span className="font-mono-code text-xs font-semibold text-[var(--text-primary)]">
                    bazaarpulse_orders.{cleanMode ? 'clean' : 'raw'}
                  </span>
                </div>
                <button
                  onClick={() => setCleanMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    cleanMode ? 'bg-emerald-600 text-white' : 'bg-[var(--accent)] text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {cleanMode ? 'Clarity Mode' : 'Run Cleaning Pipeline →'}
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left font-mono-code">
                  <thead className="text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                    <tr>
                      <th className="px-4 py-2.5">order_id</th>
                      <th className="px-4 py-2.5">city</th>
                      <th className="px-4 py-2.5">amount</th>
                      <th className="px-4 py-2.5">audit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {(cleanMode ? CLEAN_ROWS : MESSY_ROWS).map((r, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2.5 text-[var(--text-primary)]">{r.id}</td>
                        <td className="px-4 py-2.5 text-[var(--text-secondary)]">{r.city}</td>
                        <td className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">{r.amount}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              cleanMode
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {r.flag}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 bg-[var(--bg-secondary)] border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-muted)]">
                  {cleanMode ? 'B2C Median: ₹530 · Zero Duplicates' : 'Reported Mean: ₹12,875 (Distorted by 24×!)'}
                </span>
                <Link to="/studios?tab=cleaning-eda" className="text-[var(--accent)] font-semibold hover:underline">
                  Try Full Lab →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Learn Through Experimentation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20 grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
            Interactive Intuition
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
            Drag a slider. See the math respond immediately.
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Drag the 7th order value up to ₹25,000. Watch the Arithmetic Mean skyrocket while the Median stays anchored to the typical customer. Every statistical concept in the platform is backed by live experiments.
          </p>
          <Link to="/studios?tab=math-stats" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline">
            Explore 7 Live Math & Stats Experiments <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-5">
          <div>
            <label className="flex justify-between text-xs font-medium text-[var(--text-secondary)] mb-2">
              <span>7th Order Value (Drag to inject an outlier)</span>
              <span className="font-mono-code font-bold text-[var(--accent)]">₹{outlierVal.toLocaleString('en-IN')}</span>
            </label>
            <input
              type="range"
              min={300}
              max={25000}
              step={100}
              value={outlierVal}
              onChange={(e) => setOutlierVal(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
              <div className="text-xs text-[var(--text-muted)]">Mean Order Value</div>
              <div className={`font-mono-code text-2xl sm:text-3xl font-bold mt-1 ${outlierVal > 3000 ? 'text-rose-500' : 'text-[var(--text-primary)]'}`}>
                ₹{Math.round(mean).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[var(--bg-secondary)]">
              <div className="text-xs text-[var(--text-muted)]">Median Order Value</div>
              <div className="font-mono-code text-2xl sm:text-3xl font-bold mt-1 text-[var(--emerald)]">
                ₹{median.toLocaleString('en-IN')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Asymmetric Bento Grid of 6 Studios */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
              Hands-On Workspaces
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)] mt-1">
              Six specialized analytical studios
            </h2>
          </div>
          <Link to="/studios" className="text-sm font-semibold text-[var(--accent)] hover:underline">
            Launch All Studios →
          </Link>
        </div>

        <div className="grid md:grid-cols-12 gap-4">
          <Link to="/studios?tab=sql" className="md:col-span-7 group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)] transition-all space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                <Database className="w-4 h-4" /> SQL Laboratory (Live SQLite-Wasm)
              </span>
              <span className="text-[11px] font-mono-code text-[var(--text-muted)]">In-browser engine</span>
            </div>
            <h3 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
              Write real SQL on BazaarPulse relational tables
            </h3>
            <pre className="p-3.5 rounded-xl bg-[var(--code-bg)] text-slate-200 font-mono-code text-xs overflow-x-auto">
              <code>{`SELECT city, SUM(net_rev) OVER (PARTITION BY city ORDER BY order_date) AS running_ltv\nFROM orders WHERE status = 'Delivered';`}</code>
            </pre>
          </Link>

          <Link to="/studios?tab=spreadsheet" className="md:col-span-5 group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)] transition-all space-y-4">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <FileSpreadsheet className="w-4 h-4" /> Spreadsheet Studio
            </span>
            <h3 className="text-xl font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
              Live SUMIFS, INDEX/MATCH & downloadable .xlsx
            </h3>
            <div className="p-3 rounded-xl bg-[var(--bg-secondary)] font-mono-code text-xs text-[var(--emerald)]">
              fx =INDEX(Catalog!$C$2:$C$5, MATCH(D2, Catalog!$A$2:$A$5, 0))
            </div>
          </Link>

          <Link to="/studios?tab=math-stats" className="md:col-span-4 group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)] transition-all space-y-3">
            <Sigma className="w-5 h-5 text-[var(--accent)]" />
            <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">Math & Statistics Lab</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              7 live experiments: CLT, Bayes, A/B p-Values, OLS Regression, Simpson's Paradox, 95% CI Coverage & Time-Series.
            </p>
          </Link>

          <Link to="/studios?tab=python" className="md:col-span-4 group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)] transition-all space-y-3">
            <Code2 className="w-5 h-5 text-violet-500" />
            <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">Python & Pandas Studio</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Step-by-step visual DataFrame transformations comparing Pandas & Polars side-by-side.
            </p>
          </Link>

          <Link to="/studios?tab=viz-bi" className="md:col-span-4 group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 hover:border-[var(--accent)] transition-all space-y-3">
            <BarChart3 className="w-5 h-5 text-cyan-500" />
            <h3 className="text-lg font-bold text-[var(--text-primary)] group-hover:text-[var(--accent)]">Visualization & Power BI</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Chart Honesty Y-axis toggle, Star Schema relationships, and live DAX Filter Context slicers.
            </p>
          </Link>
        </div>
      </section>

      {/* SECTION 4: Inside BazaarPulse Workplace */}
      <section className="border-y border-[var(--border-subtle)] bg-[var(--bg-secondary)] py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-[var(--emerald)]">
              <Briefcase className="w-3.5 h-3.5" /> Virtual Analyst Workplace
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[var(--text-primary)]">
              Learn inside a realistic e-commerce company
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Join BazaarPulse Commerce alongside Mira, Arjun, Kabir, Tara, and Dr. Rao. Investigate declining SLAs, audit A/B test Sample Ratio Mismatch, and present executive recommendations backed by 7 verified datasets.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/workplace" className="px-4 py-2.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-primary)] text-xs font-semibold hover:opacity-90">
                Open Stakeholder Tickets
              </Link>
              <Link to="/stories" className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)]">
                Read Visual Comics
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between text-xs border-b border-[var(--border-subtle)] pb-3">
              <span className="font-semibold text-[var(--text-primary)]">#analytics-triage · Tara Kapoor (VP Growth)</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold">High Priority</span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              “Team — our Q3 delivery ratings look flat at 4.6★, yet customer support tickets doubled in Pune. Can someone audit <code className="font-mono-code text-xs">bazaarpulse_orders_raw.csv</code> before tomorrow's exec review?”
            </p>
            <div className="flex items-center gap-2 text-xs text-[var(--emerald)] font-medium">
              <CheckCircle2 className="w-4 h-4" /> Includes raw CSV, MNAR diagnostic guide & verified reference solution
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: 12 Industries */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-editorial text-2xl sm:text-3xl text-[var(--text-primary)]">
            Applied across 12 real-world industries
          </h2>
          <Link to="/workplace" className="text-xs font-semibold text-[var(--accent)] hover:underline">
            Browse 12 Case Studies →
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {INDUSTRIES.map((ind) => (
            <Link
              key={ind}
              to="/workplace"
              className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
            >
              {ind}
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 6: Final CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
        <div className="rounded-3xl bg-[var(--text-primary)] text-[var(--bg-primary)] p-8 sm:p-12 text-center space-y-5">
          <h2 className="font-editorial text-3xl sm:text-4xl">Ready to think like a senior analyst?</h2>
          <p className="text-sm opacity-80 max-w-xl mx-auto">
            60 structured lessons · 6 interactive studios · 66 verified MCQs · 24 revision flashcards · 6 portfolio capstones — 100% free and local-first.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to="/curriculum" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold hover:opacity-90">
              <BookOpen className="w-4 h-4" /> Browse Full Curriculum
            </Link>
            <Link to="/assessments" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20">
              <FlaskConical className="w-4 h-4" /> Take Diagnostic & MCQs
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
