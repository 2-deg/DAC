import React, { useState } from 'react'
import { CheckCircle2, RotateCcw, Sparkles, ArrowRight, AlertCircle } from 'lucide-react'

type ScaleType = 'Nominal' | 'Ordinal' | 'Interval' | 'Ratio'

interface ScaleExample {
  name: string
  sample: string
  answer: ScaleType
  ordered: boolean
  equalIntervals: boolean
  trueZero: boolean
  allowedMath: string
  why: string
}

const SCALE_EXAMPLES: ScaleExample[] = [
  {
    name: 'Order ID',
    sample: 'BP-4091, BP-4092',
    answer: 'Nominal',
    ordered: false,
    equalIntervals: false,
    trueZero: false,
    allowedMath: 'Count, Mode, Distinct Count',
    why: 'IDs are pure labels — BP-4092 is not "greater than" BP-4091 mathematically.',
  },
  {
    name: 'Customer Rating',
    sample: '1★, 2★, 3★, 4★, 5★',
    answer: 'Ordinal',
    ordered: true,
    equalIntervals: false,
    trueZero: false,
    allowedMath: 'Median, Percentiles, Rank Correlation',
    why: '5★ > 4★ > 3★ is ordered, but the gap between 1★ and 2★ is not guaranteed equal to 4★ and 5★.',
  },
  {
    name: 'Warehouse Temp (°C)',
    sample: '0°C, 15°C, 30°C',
    answer: 'Interval',
    ordered: true,
    equalIntervals: true,
    trueZero: false,
    allowedMath: 'Mean, Std Dev, Differences (+ / −)',
    why: 'Equal 1°C intervals, but 0°C is arbitrary (water freezing), so 30°C is NOT "twice as hot" as 15°C.',
  },
  {
    name: 'Order Revenue (₹)',
    sample: '₹0, ₹1,200, ₹2,400',
    answer: 'Ratio',
    ordered: true,
    equalIntervals: true,
    trueZero: true,
    allowedMath: 'All arithmetic, Ratios (2×), Geometric Mean',
    why: '₹0 means true absence of revenue, so ₹2,400 is genuinely twice ₹1,200.',
  },
  {
    name: 'Delivery Tier',
    sample: 'Standard, Express, Prime',
    answer: 'Ordinal',
    ordered: true,
    equalIntervals: false,
    trueZero: false,
    allowedMath: 'Mode, Median, Ordered Counts',
    why: 'Tiers have a clear speed ranking, without equal numeric spacing between tiers.',
  },
  {
    name: 'Calendar Year',
    sample: '2024, 2025, 2026',
    answer: 'Interval',
    ordered: true,
    equalIntervals: true,
    trueZero: false,
    allowedMath: 'Differences (2026 − 2024 = 2 yrs)',
    why: 'Year 0 is an arbitrary historical epoch, not the absence of time.',
  },
]

export const MeasurementScaleDecisionTree: React.FC = () => {
  const [exIdx, setExIdx] = useState(0)
  const [step, setStep] = useState<1 | 2 | 3 | 'done'>(1)
  const [path, setPath] = useState<string[]>([])
  const [result, setResult] = useState<ScaleType | null>(null)
  const [wrongMsg, setWrongMsg] = useState<string | null>(null)

  const ex = SCALE_EXAMPLES[exIdx]

  const reset = (nextIdx = exIdx) => {
    setExIdx(nextIdx)
    setStep(1)
    setPath([])
    setResult(null)
    setWrongMsg(null)
  }

  const answerStep = (yes: boolean) => {
    setWrongMsg(null)
    if (step === 1) {
      if (yes !== ex.ordered) {
        setWrongMsg(
          ex.ordered
            ? `Think again: can "${ex.name}" (${ex.sample}) be ranked from low to high?`
            : `Think again: "${ex.name}" (${ex.sample}) is just a label — does ranking make sense?`
        )
        return
      }
      if (!yes) {
        setPath(['Ordered? → No', 'Nominal'])
        setResult('Nominal')
        setStep('done')
      } else {
        setPath(['Ordered? → Yes'])
        setStep(2)
      }
    } else if (step === 2) {
      if (yes !== ex.equalIntervals) {
        setWrongMsg(
          ex.equalIntervals
            ? `Check the spacing: is every 1-unit jump in "${ex.name}" the exact same size?`
            : `Check the spacing: is the gap between adjacent values in "${ex.name}" strictly equal?`
        )
        return
      }
      if (!yes) {
        setPath((p) => [...p, 'Equal intervals? → No', 'Ordinal'])
        setResult('Ordinal')
        setStep('done')
      } else {
        setPath((p) => [...p, 'Equal intervals? → Yes'])
        setStep(3)
      }
    } else if (step === 3) {
      if (yes !== ex.trueZero) {
        setWrongMsg(
          ex.trueZero
            ? `Does 0 in "${ex.name}" mean complete absence of the quantity?`
            : `Is 0 in "${ex.name}" an arbitrary reference point rather than true absence?`
        )
        return
      }
      const finalScale: ScaleType = yes ? 'Ratio' : 'Interval'
      setPath((p) => [...p, `True zero? → ${yes ? 'Yes' : 'No'}`, finalScale])
      setResult(finalScale)
      setStep('done')
    }
  }

  return (
    <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> Interactive Decision Tree · Classify a Variable
        </div>
        <button
          type="button"
          onClick={() => reset(exIdx)}
          className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Variable Selector Pills */}
      <div className="flex flex-wrap gap-1.5">
        {SCALE_EXAMPLES.map((item, i) => (
          <button
            key={item.name}
            type="button"
            onClick={() => reset(i)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              i === exIdx
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>

      {/* Active Variable Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
        <div>
          <div className="text-sm font-semibold text-[var(--text-primary)]">{ex.name}</div>
          <div className="text-xs font-mono-code text-[var(--text-muted)]">Sample: {ex.sample}</div>
        </div>
        {path.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 text-[11px] font-mono-code">
            {path.map((node, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ArrowRight className="w-3 h-3 text-[var(--text-muted)]" />}
                <span className="px-2 py-0.5 rounded bg-[var(--accent)]/12 text-[var(--accent)] font-semibold">
                  {node}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      {/* Decision Step */}
      {step !== 'done' ? (
        <div className="space-y-3">
          <div className="text-sm font-medium text-[var(--text-primary)]">
            {step === 1 && 'Step 1 of 3: Can these values be meaningfully ordered (ranked from low to high)?'}
            {step === 2 && 'Step 2 of 3: Are the intervals between adjacent values strictly equal?'}
            {step === 3 && 'Step 3 of 3: Does 0 represent a true, absolute absence of the quantity?'}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => answerStep(true)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => answerStep(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              No
            </button>
          </div>
          {wrongMsg && (
            <div className="flex items-start gap-2 text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 rounded-xl p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{wrongMsg}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" /> Classified as {result} Scale
            </div>
            <button
              type="button"
              onClick={() => reset((exIdx + 1) % SCALE_EXAMPLES.length)}
              className="text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
            >
              Try Next Variable →
            </button>
          </div>
          <p className="text-xs text-[var(--text-primary)] leading-relaxed">{ex.why}</p>
          <div className="text-[11px] font-mono-code text-[var(--text-secondary)]">
            Permissible Math: <strong className="text-[var(--text-primary)]">{ex.allowedMath}</strong>
          </div>
        </div>
      )}
    </div>
  )
}

const SQL_STEPS = [
  { clause: '1. FROM / JOIN', desc: 'Loads source tables and matches join keys before any filtering.' },
  { clause: '2. WHERE', desc: 'Filters individual rows (cannot reference aggregate aliases yet!).' },
  { clause: '3. GROUP BY', desc: 'Buckets surviving rows into groups by dimension columns.' },
  { clause: '4. HAVING', desc: 'Filters aggregated groups (e.g. HAVING COUNT(*) > 5).' },
  { clause: '5. SELECT', desc: 'Computes final expressions, window functions, and column aliases.' },
  { clause: '6. ORDER BY / LIMIT', desc: 'Sorts the final result set and returns the top N rows.' },
]

export const ModuleInteractiveExplorer: React.FC<{ moduleId: string; lessonId: string }> = ({
  moduleId,
  lessonId,
}) => {
  const [outlier, setOutlier] = useState(false)
  const [sqlStep, setSqlStep] = useState(0)
  const [cac, setCac] = useState(800)
  const [ltv, setLtv] = useState(2800)
  const [refMode, setRefMode] = useState<'A1' | '$A$1' | 'A$1' | '$A1'>('$A$1')
  const [rowScale, setRowScale] = useState<'10k' | '100k' | '1M'>('100k')
  const [missType, setMissType] = useState<'MCAR' | 'MAR' | 'MNAR'>('MAR')
  const [chartGoal, setChartGoal] = useState<'Comparison' | 'Trend' | 'Distribution' | 'Relationship'>('Comparison')
  const [biRegion, setBiRegion] = useState<'All' | 'West' | 'South'>('All')
  const [simpsonSplit, setSimpsonSplit] = useState(false)
  const [pipeMode, setPipeMode] = useState<'ETL' | 'ELT'>('ELT')
  const [aiChecks, setAiChecks] = useState<boolean[]>([true, false, false])

  if (lessonId === 'M01-C01-L01' || lessonId.endsWith('-L01')) {
    return <MeasurementScaleDecisionTree />
  }

  if (moduleId === 'M03') {
    const map: Record<typeof refMode, { right: string; down: string; note: string }> = {
      A1: { right: 'B1', down: 'A2', note: 'Fully relative — both column and row shift when dragged.' },
      $A$1: { right: '$A$1', down: '$A$1', note: 'Fully locked — ideal for tax rates, FX rates, or lookup tables.' },
      A$1: { right: 'B$1', down: 'A$1', note: 'Row locked — column shifts right, row stays pinned to row 1.' },
      $A1: { right: '$A1', down: '$A2', note: 'Column locked — row shifts down, column stays pinned to col A.' },
    }
    const cur = map[refMode]
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · Spreadsheet Cell Reference Locks
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['A1', '$A$1', 'A$1', '$A1'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setRefMode(m)}
              className={`px-3 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                refMode === m ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              ={m}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            Dragged 1 col right → <strong className="font-mono-code text-[var(--accent)]">={cur.right}</strong>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            Dragged 1 row down → <strong className="font-mono-code text-[var(--accent)]">={cur.down}</strong>
          </div>
        </div>
        <div className="text-xs text-[var(--text-secondary)]">{cur.note}</div>
      </div>
    )
  }

  if (moduleId === 'M05') {
    const timings = {
      '10k': { loop: '12 ms', vec: '0.2 ms', speedup: '60×' },
      '100k': { loop: '140 ms', vec: '1.8 ms', speedup: '78×' },
      '1M': { loop: '1,650 ms', vec: '18 ms', speedup: '92×' },
    }[rowScale]
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
            Interactive Explorer · Python Loop vs. NumPy Vectorization
          </span>
          <div className="flex gap-1">
            {(['10k', '100k', '1M'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRowScale(s)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                  rowScale === s ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                {s} rows
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <div className="text-[var(--text-muted)]">Python for-loop</div>
            <div className="text-base font-bold text-amber-600 dark:text-amber-400">{timings.loop}</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <div className="text-[var(--text-muted)]">NumPy Vectorized</div>
            <div className="text-base font-bold text-emerald-600 dark:text-emerald-400">{timings.vec}</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <div className="text-[var(--text-muted)]">Speedup</div>
            <div className="text-base font-bold text-[var(--accent)]">{timings.speedup}</div>
          </div>
        </div>
      </div>
    )
  }

  if (moduleId === 'M06') {
    const info = {
      MCAR: { title: 'Missing Completely At Random', ex: 'Random 1% sensor packet drop unrelated to any variable.', fix: 'Safe to drop rows or impute with median/mean.' },
      MAR: { title: 'Missing At Random', ex: 'Mobile app v2.1 omitted city_code, while web captured 100%.', fix: 'Impute conditioned on observed covariates (e.g. device_type) — never blindly drop!' },
      MNAR: { title: 'Missing Not At Random', ex: 'High-income customers skip the optional income survey field.', fix: 'Missingness carries signal! Add an is_missing flag and document bias.' },
    }[missType]
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · Missingness Mechanism Classifier
        </div>
        <div className="flex gap-1.5">
          {(['MCAR', 'MAR', 'MNAR'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMissType(m)}
              className={`px-3 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                missType === m ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs space-y-1">
          <div className="font-semibold text-[var(--text-primary)]">{info.title}</div>
          <div className="text-[var(--text-secondary)]">Example: {info.ex}</div>
          <div className="text-emerald-600 dark:text-emerald-400 font-medium">Action: {info.fix}</div>
        </div>
      </div>
    )
  }

  if (moduleId === 'M07') {
    const rec = {
      Comparison: { chart: 'Horizontal Bar Chart', trap: 'Avoid 3D pie charts or truncated Y-axes on bars.' },
      Trend: { chart: 'Line Chart (time on X-axis)', trap: 'Avoid connecting missing time gaps without dashed lines.' },
      Distribution: { chart: 'Histogram / Boxplot / Violin', trap: 'Avoid hiding bimodal shapes behind a single mean.' },
      Relationship: { chart: 'Scatter Plot (+ trendline)', trap: 'Avoid implying causation from visual correlation.' },
    }[chartGoal]
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · Chart Selection Helper
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['Comparison', 'Trend', 'Distribution', 'Relationship'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setChartGoal(g)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                chartGoal === g ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs space-y-1">
          <div>Best Chart: <strong className="text-[var(--accent)]">{rec.chart}</strong></div>
          <div className="text-amber-600 dark:text-amber-400">Watch Out: {rec.trap}</div>
        </div>
      </div>
    )
  }

  if (moduleId === 'M08') {
    const rev = { All: '₹18.4L (1,240 orders)', West: '₹11.2L (740 orders)', South: '₹7.2L (500 orders)' }[biRegion]
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · Star Schema Single-Direction Filter Flow
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)]">dim_region slicer:</span>
          {(['All', 'West', 'South'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setBiRegion(r)}
              className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                biRegion === r ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-mono-code">
          dim_region[Region = &quot;{biRegion}&quot;] ──(1:Many)──▶ fact_orders → SUM(Revenue) = <strong className="text-[var(--accent)]">{rev}</strong>
        </div>
      </div>
    )
  }

  if (moduleId === 'M10') {
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
            Interactive Explorer · Simpson&apos;s Paradox Flip
          </span>
          <button
            type="button"
            onClick={() => setSimpsonSplit((s) => !s)}
            className="px-3 py-1 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white cursor-pointer"
          >
            {simpsonSplit ? 'Aggregate Combined' : 'Split by Device (Confounder)'}
          </button>
        </div>
        {!simpsonSplit ? (
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs">
            Combined View: Variant B (<strong className="text-amber-600 dark:text-amber-400">4.1%</strong>) looks WORSE than Control A (<strong>4.8%</strong>).
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-emerald-500/30">
              Mobile Users: Variant B (<strong className="text-emerald-600 dark:text-emerald-400">3.5%</strong>) beats Control A (3.0%)!
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-emerald-500/30">
              Desktop Users: Variant B (<strong className="text-emerald-600 dark:text-emerald-400">8.2%</strong>) beats Control A (7.5%)!
            </div>
          </div>
        )}
      </div>
    )
  }

  if (moduleId === 'M11') {
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
            Interactive Explorer · ETL vs. ELT Pipeline Flow
          </span>
          <div className="flex gap-1">
            {(['ETL', 'ELT'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPipeMode(m)}
                className={`px-3 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                  pipeMode === m ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs font-mono-code">
          {pipeMode === 'ETL'
            ? 'Source → Extract → Transform (External Server) → Load Clean Tables into Warehouse'
            : 'Source → Extract → Load Raw Data into Cloud Warehouse → Transform with SQL / dbt'}
        </div>
      </div>
    )
  }

  if (moduleId === 'M12') {
    const labels = [
      'Verify every AI-generated SQL query against actual schema & row counts',
      'Strip PII (email, phone, Aadhaar) before pasting into external LLMs',
      'Isolate untrusted user text to prevent prompt-injection hijacking',
    ]
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · Safe AI Analyst Guardrails ({aiChecks.filter(Boolean).length}/3)
        </div>
        {labels.map((lbl, i) => (
          <label key={lbl} className="flex items-start gap-2.5 text-xs text-[var(--text-primary)] cursor-pointer">
            <input
              type="checkbox"
              checked={aiChecks[i]}
              onChange={() => setAiChecks((prev) => prev.map((v, idx) => (idx === i ? !v : v)))}
              className="mt-0.5 accent-[var(--accent)]"
            />
            <span>{lbl}</span>
          </label>
        ))}
      </div>
    )
  }

  if (moduleId === 'M02') {
    const values = outlier ? [420, 480, 510, 540, 590, 9500] : [420, 480, 510, 540, 590, 620]
    const mean = Math.round(values.reduce((a, b) => a + b, 0) / values.length)
    const median = Math.round((values[2] + values[3]) / 2)
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
            Interactive Explorer · Mean vs. Median Sensitivity
          </span>
          <button
            type="button"
            onClick={() => setOutlier((o) => !o)}
            className="px-3 py-1 rounded-lg text-xs font-semibold bg-[var(--accent)] text-white cursor-pointer"
          >
            {outlier ? 'Remove ₹9,500 Whale Order' : 'Inject ₹9,500 Whale Order'}
          </button>
        </div>
        <div className="text-xs font-mono-code text-[var(--text-muted)]">
          Orders (₹): [{values.join(', ')}]
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <div className="text-[11px] text-[var(--text-muted)]">Mean (Average)</div>
            <div className="text-xl font-bold text-[var(--accent)]">₹{mean.toLocaleString()}</div>
          </div>
          <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
            <div className="text-[11px] text-[var(--text-muted)]">Median (50th pct)</div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">₹{median.toLocaleString()}</div>
          </div>
        </div>
      </div>
    )
  }

  if (moduleId === 'M04') {
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · SQL Logical Execution Order
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SQL_STEPS.map((s, i) => (
            <button
              key={s.clause}
              type="button"
              onClick={() => setSqlStep(i)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                sqlStep === i
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
              }`}
            >
              {s.clause}
            </button>
          ))}
        </div>
        <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]">
          <strong>{SQL_STEPS[sqlStep].clause}:</strong> {SQL_STEPS[sqlStep].desc}
        </div>
      </div>
    )
  }

  if (moduleId === 'M09') {
    const ratio = +(ltv / Math.max(1, cac)).toFixed(2)
    return (
      <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          Interactive Explorer · LTV : CAC Unit Economics
        </div>
        <div className="grid sm:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-[var(--text-secondary)]">Customer LTV: ₹{ltv}</span>
            <input
              type="range"
              min={500}
              max={6000}
              step={100}
              value={ltv}
              onChange={(e) => setLtv(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[var(--text-secondary)]">Acquisition Cost (CAC): ₹{cac}</span>
            <input
              type="range"
              min={200}
              max={3000}
              step={50}
              value={cac}
              onChange={(e) => setCac(Number(e.target.value))}
              className="w-full accent-[var(--accent)]"
            />
          </label>
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs">
          <span>
            LTV : CAC Ratio = <strong className="text-sm text-[var(--accent)]">{ratio}×</strong>
          </span>
          <span
            className={`font-semibold ${
              ratio >= 3 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {ratio >= 3 ? 'Healthy (≥ 3× target)' : 'Watch Margin (< 3×)'}
          </span>
        </div>
      </div>
    )
  }

  return null
}
