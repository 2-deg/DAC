import React, { useState } from 'react'

const STAGES = [
  {
    id: 'raw',
    step: '01',
    label: 'Raw Event Stream',
    metric: '12,480 rows · 14% nulls',
    snippet: '{"order_id":"BP-9041","city":"BLR ","amt":"₹1,299","ts":"2026-03-14"}',
    detail: 'Messy e-commerce exports with trailing whitespace, currency strings, and duplicate webhook retries.',
  },
  {
    id: 'sql',
    step: '02',
    label: 'SQL & Modeling',
    metric: 'Deduplicated · Star Schema',
    snippet: 'SUM(net_rev) OVER (PARTITION BY cohort_month ORDER BY day_n)',
    detail: 'Window functions, CTEs, and grain-safe joins enforce single-source-of-truth metric definitions.',
  },
  {
    id: 'stats',
    step: '03',
    label: 'Statistical Inference',
    metric: 'p = 0.008 · +3.4% Lift',
    snippet: 'SRM χ² = 0.41 (pass) · CUPED variance reduction: -28%',
    detail: 'Verify Sample Ratio Mismatch, check confidence intervals, and isolate causal lift from seasonality.',
  },
  {
    id: 'decision',
    step: '04',
    label: 'Executive Decision',
    metric: 'Ship to 100% · +₹1.8Cr ARR',
    snippet: 'Decision Memo → Tara Kapoor (VP Growth): Roll out 1-tap UPI checkout.',
    detail: 'Translate statistical rigor into a crisp, defensible business recommendation with guardrail metrics.',
  },
]

export const DataPipelineHero: React.FC = () => {
  const [active, setActive] = useState(0)
  const stage = STAGES[active]

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
          <span className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
            Interactive Pipeline · Raw Data → Business Decision
          </span>
        </div>
        <span className="text-[11px] font-mono-code text-[var(--text-muted)]">
          Click any stage to inspect
        </span>
      </div>

      {/* 4-Stage Interactive Pipeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {STAGES.map((s, idx) => {
          const isCurrent = idx === active
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(idx)}
              className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                isCurrent
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-mono-code mb-1.5">
                <span className={isCurrent ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'}>
                  {s.step}
                </span>
                {idx < STAGES.length - 1 && (
                  <span className="hidden lg:inline text-[var(--text-muted)]">→</span>
                )}
              </div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">{s.label}</div>
              <div className="text-[11px] font-mono-code text-[var(--text-muted)] mt-1">{s.metric}</div>
            </button>
          )
        })}
      </div>

      {/* Live Inspection Console */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code">
          <span className="text-[var(--accent)] font-semibold">
            STAGE {stage.step} · {stage.label.toUpperCase()}
          </span>
          <span className="text-[var(--text-muted)]">{stage.metric}</span>
        </div>
        <pre className="text-xs font-mono-code text-[var(--text-primary)] overflow-x-auto whitespace-pre-wrap break-words bg-[var(--bg-secondary)]/60 p-2.5 rounded-md border border-[var(--border-subtle)]">
          {stage.snippet}
        </pre>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{stage.detail}</p>
      </div>
    </div>
  )
}
