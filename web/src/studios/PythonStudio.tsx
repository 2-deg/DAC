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
      <section className="frame-flow" aria-label="DataFrame pipeline">
        <header><small>NOTEBOOK / ORDER TRANSFORMATIONS</small><h2>Change the grain.</h2>
          <p className="guided-pipeline-note" role="note">
            <strong>Guided Pipeline Explorer</strong> — step through real pandas/polars
            transformations on sample data. Code is pre-computed and visualized; this is not a
            live in-browser Python execution engine.
          </p>
        </header>
        <ol>{STEPS.map(s=><li key={s.id}><button type="button" aria-pressed={step===s.id} onClick={()=>setStep(s.id)}>{s.label}</button></li>)}</ol>
        <figure aria-label={`${currentRows.length} rows and ${cols.length} columns`}>
          <svg viewBox="0 0 360 96" aria-hidden="true">{currentRows.flatMap((_,r)=>cols.map((c,i)=><rect key={`${r}-${c}`} x={12+i*49} y={8+r*14} width="42" height="10" rx="2" fill={c==='net_rev'||c==='rev'?'#efca81':'#b8e9c4'}/>))}</svg>
          <figcaption aria-live="polite">{currentRows.length} rows × {cols.length} columns · {step===3?'one row per city':'one row per order'}</figcaption>
        </figure>
      </section>
      <div className="flex flex-wrap items-center justify-end gap-3">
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
