import React, { useId, useState } from 'react'
import { AlertTriangle, Calculator, Check, CheckCircle2, Copy, Eye, EyeOff, Lightbulb, MessageSquare, Sparkles } from 'lucide-react'
import { RichMarkdown } from './RichMarkdown'

const CHARACTERS = [
  { name: 'Mira', role: 'Junior Analyst', color: '#0284C7' },
  { name: 'Arjun', role: 'Senior Analyst', color: '#059669' },
  { name: 'Kabir', role: 'Analytics Lead', color: '#059669' },
  { name: 'Tara', role: 'VP of Growth', color: '#D97706' },
  { name: 'Rao', role: 'Statistician', color: '#7C3AED' },
  { name: 'Dev', role: 'Data Engineer', color: '#E11D48' },
]

const CharacterAvatar: React.FC<{ name: string; color: string }> = ({ name, color }) => (
  <div className="flex flex-col items-center gap-1 shrink-0">
    <svg viewBox="0 0 48 48" className="w-11 h-11" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill={color} fillOpacity="0.14" stroke={color} strokeWidth="2" />
      <circle cx="24" cy="17" r="6" fill="none" stroke={color} strokeWidth="2.2" />
      <path d="M13 36 C15 27, 33 27, 35 36" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
    </svg>
    <span className="text-[10px] font-semibold text-[var(--text-muted)]">{name}</span>
  </div>
)

export const StorySceneCard: React.FC<{ heading: string; body: string }> = ({ heading, body }) => {
  const present = CHARACTERS.filter((c) => body.includes(c.name)).slice(0, 3)
  const quoteMatch = body.match(/\*?"([^"]{15,})"\*?/)

  return (
    <section className="case-scene border-y border-[var(--border-strong)] bg-[var(--bg-secondary)] px-3 py-5 sm:px-6 sm:py-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          <MessageSquare className="w-4 h-4" />
          BazaarPulse Workplace Scene
        </div>
        {present.length > 0 && (
          <div className="flex items-center gap-2.5">
            {present.map((c) => (
              <CharacterAvatar key={c.name} name={c.name} color={c.color} />
            ))}
          </div>
        )}
      </div>

      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">{heading}</h2>

      <RichMarkdown content={body} />

      {quoteMatch && present.length > 0 && (
        <div className="mt-3 flex items-start gap-3 p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-xs">
          <CharacterAvatar name={present[present.length - 1].name} color={present[present.length - 1].color} />
          <div className="text-sm italic text-[var(--text-primary)] leading-relaxed pt-1">
            “{quoteMatch[1]}”
          </div>
        </div>
      )}
    </section>
  )
}

export const L01ScalesInspector: React.FC = () => {
  const [selected, setSelected] = useState<'pin' | 'rating' | 'temp' | 'revenue'>('pin')

  const columns = {
    pin: {
      col: 'pin_code',
      sample: '560001, 400001, 110001',
      scale: 'Nominal (Category Label)',
      meanValid: false,
      result: 'df.mean() = 412,834.6 → MEANINGLESS!',
      why: 'PIN codes are geographic labels stored as digits. Averaging Mumbai (400001) and Bengaluru (560001) does not produce a city in between. Store as string/VARCHAR and use COUNT / MODE.',
    },
    rating: {
      col: 'rating (1–5 stars)',
      sample: '2, 4, 5, 4, 1',
      scale: 'Ordinal (Ranked Order)',
      meanValid: false,
      result: '"4 stars is 2x better than 2 stars" → INVALID!',
      why: 'Ordinal scales have rank order, but the psychological gap between 1★→2★ is not guaranteed equal to 4★→5★. Prefer Median, % 5-Star, or Net Top-Box over ratio claims.',
    },
    temp: {
      col: 'delivery_temp_c',
      sample: '4.5°C, 9.0°C, 0.0°C',
      scale: 'Interval (Equal Steps, Arbitrary Zero)',
      meanValid: true,
      result: 'Mean = 4.5°C is valid, but "9°C is 2x hotter than 4.5°C" is INVALID!',
      why: '0°C is the freezing point of water, not zero thermal energy. Differences (+4.5°C) and Means are valid, but ratios require Kelvin (Ratio scale).',
    },
    revenue: {
      col: 'order_value_inr',
      sample: '₹420, ₹840, ₹1,680',
      scale: 'Ratio (True Zero)',
      meanValid: true,
      result: '₹840 is truly 2× ₹420 → ALL OPERATIONS VALID!',
      why: '₹0 means complete absence of revenue. Addition, subtraction, mean, median, and multiplication/ratios are all mathematically valid.',
    },
  }

  const cur = columns[selected]

  return (
    <div className="rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
        <Sparkles className="w-4 h-4" /> Interactive Investigation: Debug Mira's df.mean()
      </div>
      <p className="text-sm text-[var(--text-secondary)]">
        Click each column from Mira's BazaarPulse export to test whether <code className="font-mono-code text-xs px-1.5 py-0.5 rounded bg-[var(--bg-secondary)]">df.mean()</code> and ratio claims are mathematically valid:
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(columns) as Array<keyof typeof columns>).map((k) => (
          <button
            key={k}
            onClick={() => setSelected(k)}
            className={`px-3 py-2.5 rounded-xl text-xs font-mono-code font-semibold border transition-all cursor-pointer ${
              selected === k
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]'
            }`}
          >
            {columns[k].col}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-xl bg-[var(--bg-secondary)] space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[var(--text-primary)]">Scale: {cur.scale}</span>
          <span className="font-mono-code text-xs text-[var(--text-muted)]">Sample: {cur.sample}</span>
        </div>
        <div className={`text-sm font-semibold ${cur.meanValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {cur.result}
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{cur.why}</p>
      </div>
    </div>
  )
}

export const AnalogyCard: React.FC<{ heading: string; body: string }> = ({ heading, body }) => (
  <section className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.05] p-5 sm:p-7 space-y-3">
    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
      <Lightbulb className="w-4 h-4" /> Visual Intuition & Analogy
    </div>
    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">{heading}</h2>
    <RichMarkdown content={body} />
  </section>
)

export const MisconceptionCard: React.FC<{ heading: string; body: string }> = ({ heading, body }) => (
  <section className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.05] p-5 sm:p-7 space-y-3">
    <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
      <AlertTriangle className="w-4 h-4" /> Common Traps & Misconception Audit
    </div>
    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">{heading}</h2>
    <RichMarkdown content={body} />
  </section>
)

export const PracticeChallengeCard: React.FC<{ heading: string; body: string; solutions?: string }> = ({ heading, body, solutions }) => {
  const attemptId = useId()
  const [attempt, setAttempt] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [showSolution, setShowSolution] = useState(false)

  // Separate question prompt from inline answer/solution blocks when present
  const splitIdx = body.search(/(?:^|\n)\s*(?:\*\*Solution|\*\*Answer|###\s*Solution|###\s*Answer)/i)
  const questionPart = solutions !== undefined ? body : splitIdx > 0 ? body.slice(0, splitIdx).trim() : body
  const solutionPart = solutions ?? (splitIdx > 0 ? body.slice(splitIdx).trim() : '')

  return (
    <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.03] p-5 sm:p-6 space-y-4">
      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4" /> Try It Yourself
      </div>
      <h2 className="text-[20px] sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">{heading}</h2>

      {/* Always show the question first */}
      <RichMarkdown content={questionPart} />

      {/* Independent Attempt Area */}
      <div className="space-y-2 pt-1">
        <label htmlFor={attemptId} className="block text-xs font-medium text-[var(--text-secondary)]">
          Draft your answer or reasoning before checking:
        </label>
        <textarea
          id={attemptId}
          value={attempt}
          onChange={(e) => setAttempt(e.target.value)}
          rows={2}
          placeholder="Type your calculation, SQL logic, or explanation here..."
          className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Separate Controls: Hint, Reveal Solution, Reset */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowHint((h) => !h)}
          className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500 cursor-pointer"
        >
          {showHint ? 'Hide Hint' : 'Show Hint'}
        </button>
        {solutionPart && (
          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
          >
            {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showSolution ? 'Hide Solution' : 'Reveal Solution'}
          </button>
        )}
        {(attempt || showHint || showSolution) && (
          <button
            type="button"
            onClick={() => {
              setAttempt('')
              setShowHint(false)
              setShowSolution(false)
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-[var(--text-primary)]">
          <strong>Hint:</strong> Check the definitions, denominators, and edge cases covered in <em>Understand the Concept</em> and <em>Spot the Mistake</em> above before finalizing your answer.
        </div>
      )}

      {showSolution && solutionPart && (
        <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-emerald-500/30 space-y-2">
          <div className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">
            Worked Solution
          </div>
          <RichMarkdown content={solutionPart} />
        </div>
      )}
    </section>
  )
}

export const L18NullLogicLab: React.FC = () => {
  const [safeMode, setSafeMode] = useState(false)
  const orders = [
    { id: 1001, coupon: 'WELCOME10' },
    { id: 1002, coupon: null },
    { id: 1003, coupon: 'WELCOME10' },
    { id: 1004, coupon: 'SAVE5' },
    { id: 1005, coupon: null },
    { id: 1006, coupon: 'WELCOME10' },
    { id: 1007, coupon: null },
    { id: 1008, coupon: null },
  ]
  const matched = orders.filter((o) =>
    safeMode ? (o.coupon ?? '') !== 'WELCOME10' : o.coupon !== null && o.coupon !== 'WELCOME10'
  )

  return (
    <div className="rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Interactive SQL NULL Trap Simulator (L18)
        </span>
        <button
          onClick={() => setSafeMode((s) => !s)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
            safeMode ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
          }`}
        >
          {safeMode ? 'NULL-Safe: COALESCE(coupon, "") != "WELCOME10"' : 'Naive Bug: WHERE coupon != "WELCOME10"'}
        </button>
      </div>
      <p className="text-xs text-[var(--text-secondary)]">
        Question: <em>How many of BazaarPulse's 8 orders did NOT use WELCOME10?</em> True answer: <strong>5 orders</strong>. Your query returns:{' '}
        <strong className={matched.length === 5 ? 'text-emerald-500' : 'text-rose-500'}>{matched.length} order(s)</strong>.
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono-code text-xs">
        {orders.map((o) => {
          const kept = matched.some((m) => m.id === o.id)
          return (
            <div
              key={o.id}
              className={`p-2.5 rounded-xl border ${
                kept
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-[var(--text-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)] opacity-50'
              }`}
            >
              <div>#{o.id}</div>
              <div className="text-[11px]">{o.coupon ?? <span className="text-amber-500 italic">NULL</span>}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export const L49SrmDetectorLab: React.FC = () => {
  const [nControl, setNControl] = useState(10450)
  const [nTreat, setNTreat] = useState(9550)
  const total = nControl + nTreat || 1
  const expected = total / 2
  const chi2 = ((nControl - expected) ** 2) / expected + ((nTreat - expected) ** 2) / expected
  const srmDetected = chi2 > 10.83 // p < 0.001

  return (
    <div className="rounded-2xl border-2 border-[var(--accent)]/40 bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-4">
      <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
        Interactive Sample Ratio Mismatch (SRM) Detector — 50/50 Split
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
            <span>Control Users</span>
            <span className="font-mono-code font-bold text-[var(--text-primary)]">{nControl.toLocaleString()}</span>
          </label>
          <input type="range" min={8000} max={12000} step={50} value={nControl} onChange={(e) => setNControl(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
            <span>Treatment Users</span>
            <span className="font-mono-code font-bold text-[var(--text-primary)]">{nTreat.toLocaleString()}</span>
          </label>
          <input type="range" min={8000} max={12000} step={50} value={nTreat} onChange={(e) => setNTreat(Number(e.target.value))} className="w-full" />
        </div>
      </div>
      <div
        className={`p-3.5 rounded-xl border text-xs font-medium ${
          srmDetected
            ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400'
            : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
        }`}
      >
        χ² = <strong className="font-mono-code">{chi2.toFixed(2)}</strong> —{' '}
        {srmDetected
          ? 'SRM ALERT (p < 0.001)! Halt experiment readout and debug randomization/telemetry before trusting lift.'
          : 'Healthy 50/50 split (no SRM detected). Safe to proceed with hypothesis test.'}
      </div>
    </div>
  )
}

export const WorkedExampleCard: React.FC<{ heading: string; body: string }> = ({ heading, body }) => {
  const blocks = body.split(/\n\n+/).filter((b) => b.trim().length > 0)
  const [stepCount, setStepCount] = useState(1)
  const showAll = stepCount >= blocks.length

  return (
    <section className="rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.04] p-5 sm:p-7 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          <Calculator className="w-4 h-4" /> Step-by-Step Worked Example
        </div>
        {blocks.length > 1 && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono-code text-[var(--text-muted)]">
              Step {Math.min(stepCount, blocks.length)} / {blocks.length}
            </span>
            <button
              onClick={() => setStepCount(showAll ? 1 : blocks.length)}
              className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {showAll ? 'Reset Steps' : 'Show All'}
            </button>
          </div>
        )}
      </div>
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">{heading}</h2>
      <div className="space-y-2">
        {blocks.slice(0, stepCount).map((blk, i) => (
          <div key={i} className="pl-3.5 border-l-2 border-indigo-500/40">
            <RichMarkdown content={blk} />
          </div>
        ))}
      </div>
      {!showAll && (
        <button
          onClick={() => setStepCount((c) => Math.min(blocks.length, c + 1))}
          className="px-4 py-2 rounded-xl bg-[var(--accent)] text-white text-xs font-semibold hover:opacity-90 cursor-pointer"
        >
          Reveal Next Step ({stepCount + 1}/{blocks.length}) →
        </button>
      )}
    </section>
  )
}

export const RevisionSummaryCard: React.FC<{ heading: string; body: string }> = ({ heading, body }) => {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(body)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }
  return (
    <section className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-secondary)] p-5 sm:p-7 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
          Key Takeaways & Revision Cheat-Sheet
        </span>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy Summary'}
        </button>
      </div>
      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">{heading}</h2>
      <RichMarkdown content={body} />
    </section>
  )
}
