import React, { useState } from 'react'

const RAW_ROWS = [
  { order_id: 1001, city: 'Mumbai', status: 'Delivered', gross: 1650, disc: 0.1 },
  { order_id: 1002, city: 'Bengaluru', status: 'Delivered', gross: 800, disc: 0.0 },
  { order_id: 1003, city: 'Delhi-NCR', status: 'Cancelled', gross: 1800, disc: 0.15 },
  { order_id: 1004, city: 'Mumbai', status: 'Delivered', gross: 2400, disc: 0.05 },
  { order_id: 1005, city: 'Bengaluru', status: 'Delivered', gross: 1900, disc: 0.0 },
  { order_id: 1006, city: 'Pune', status: 'Delivered', gross: 1600, disc: 0.0 },
]

const STEPS = [
  {
    id: 0,
    label: '1. Raw DataFrame',
    pandas: `df = pd.read_csv("bazaarpulse_orders.csv")`,
    polars: `df = pl.scan_csv("bazaarpulse_orders.csv")`,
    explain: '6 raw order rows including 1 Cancelled order in Delhi-NCR.',
  },
  {
    id: 1,
    label: '2. Filter Delivered',
    pandas: `df = df.query("status == 'Delivered'")`,
    polars: `df = df.filter(pl.col("status") == "Delivered")`,
    explain: 'Drops Cancelled orders before computing revenue so cancelled GMV never inflates top-line KPIs.',
  },
  {
    id: 2,
    label: '3. Vectorized Assign',
    pandas: `df = df.assign(net_rev=lambda d: d["gross"] * (1 - d["disc"]))`,
    polars: `df = df.with_columns((pl.col("gross") * (1 - pl.col("disc"))).alias("net_rev"))`,
    explain: 'Vectorized NumPy/Arrow math runs ~28x faster than Python row loops (verified in bazaarpulse_analytics_demo.py).',
  },
  {
    id: 3,
    label: '4. GroupBy City & Sort',
    pandas: `df.groupby("city", as_index=False).agg(orders=("order_id", "count"), rev=("net_rev", "sum")).sort_values("rev", ascending=False)`,
    polars: `df.group_by("city").agg(pl.len().alias("orders"), pl.col("net_rev").sum().alias("rev")).sort("rev", descending=True).collect()`,
    explain: 'Aggregates to city grain (1 row per city) sorted by Net Revenue descending.',
  },
]

export const PythonStudio: React.FC = () => {
  const [step, setStep] = useState(0)
  const [dialect, setDialect] = useState<'pandas' | 'polars'>('pandas')

  const delivered = RAW_ROWS.filter((r) => r.status === 'Delivered')
  const withNet = delivered.map((r) => ({ ...r, net_rev: Number((r.gross * (1 - r.disc)).toFixed(2)) }))
  const grouped = Object.values(
    withNet.reduce<Record<string, { city: string; orders: number; rev: number }>>((acc, r) => {
      if (!acc[r.city]) acc[r.city] = { city: r.city, orders: 0, rev: 0 }
      acc[r.city].orders += 1
      acc[r.city].rev += r.net_rev
      return acc
    }, {})
  ).sort((a, b) => b.rev - a.rev)

  const currentRows: Record<string, string | number>[] =
    step === 0 ? RAW_ROWS : step === 1 ? delivered : step === 2 ? withNet : grouped
  const cols = Object.keys(currentRows[0] || {})

  return (
    <div className="space-y-5">
      {/* DataFrame Shape & Grain Transformation Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { idx: 0, shape: '6 rows × 5 cols', grain: 'Raw order export' },
          { idx: 1, shape: '5 rows × 5 cols', grain: '-1 Cancelled row' },
          { idx: 2, shape: '5 rows × 6 cols', grain: '+1 net_rev column' },
          { idx: 3, shape: '3 rows × 3 cols', grain: 'City-level grain' },
        ].map((m) => (
          <button
            key={m.idx}
            type="button"
            onClick={() => setStep(m.idx)}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              step === m.idx
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
              Step 0{m.idx + 1}
            </div>
            <div className="font-mono-code text-xs font-semibold text-[var(--text-primary)] mt-0.5">{m.shape}</div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">{m.grain}</div>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STEPS.map((s) => (
            <button
              key={s.id}
              onClick={() => setStep(s.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
                step === s.id
                  ? 'bg-violet-600 text-white'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-subtle)]">
          {(['pandas', 'polars'] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDialect(d)}
              className={`px-3 py-1 rounded-lg text-xs font-mono-code capitalize cursor-pointer ${
                dialect === d ? 'bg-[var(--bg-elevated)] text-violet-600 dark:text-violet-400 font-semibold' : 'text-[var(--text-muted)]'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-[var(--code-bg)] text-slate-100 p-4 font-mono-code text-xs overflow-x-auto border border-[var(--border-subtle)]">
        <div className="text-[11px] uppercase tracking-wider text-violet-400 mb-1.5">
          {dialect} method chain · Step {step + 1}
        </div>
        <code>{dialect === 'pandas' ? STEPS[step].pandas : STEPS[step].polars}</code>
      </div>

      <p className="text-sm text-[var(--text-secondary)]">{STEPS[step].explain}</p>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <table className="w-full text-xs text-left border-collapse font-mono-code">
          <thead className="bg-[var(--bg-secondary)] text-[var(--text-primary)]">
            <tr>
              {cols.map((c) => (
                <th key={c} className="px-4 py-2.5 border-b border-[var(--border-subtle)]">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {currentRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-[var(--bg-secondary)]/40">
                {cols.map((c) => (
                  <td key={c} className="px-4 py-2 text-[var(--text-secondary)]">
                    {String(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
