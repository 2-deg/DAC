import React, { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const HUB_SLA = [
  { city: 'Mumbai', onTime: 92.4 },
  { city: 'Bengaluru', onTime: 91.8 },
  { city: 'Delhi-NCR', onTime: 90.9 },
  { city: 'Hyderabad', onTime: 90.2 },
  { city: 'Pune', onTime: 89.6 },
]

const BI_FACTS = [
  { city: 'Mumbai', category: 'Grocery', revenue: 4260, orders: 2, onTime: 1 },
  { city: 'Mumbai', category: 'Beverages', revenue: 1885, orders: 1, onTime: 1 },
  { city: 'Bengaluru', category: 'Beverages', revenue: 450, orders: 1, onTime: 1 },
  { city: 'Bengaluru', category: 'Home', revenue: 1900, orders: 1, onTime: 1 },
  { city: 'Delhi-NCR', category: 'Home', revenue: 760, orders: 1, onTime: 1 },
  { city: 'Pune', category: 'Grocery', revenue: 1600, orders: 1, onTime: 0 },
]

export const VizBiStudio: React.FC = () => {
  const [subTab, setSubTab] = useState<'honesty' | 'bi' | 'gallery'>('honesty')
  const [truncateY, setTruncateY] = useState(true)
  const [cityFilter, setCityFilter] = useState<string>('All')
  const [catFilter, setCatFilter] = useState<string>('All')

  const biFiltered = useMemo(
    () => BI_FACTS.filter((f) => (cityFilter === 'All' || f.city === cityFilter) && (catFilter === 'All' || f.category === catFilter)),
    [cityFilter, catFilter]
  )
  const totalRev = biFiltered.reduce((a, b) => a + b.revenue, 0)
  const totalOrders = biFiltered.reduce((a, b) => a + b.orders, 0)
  const aov = totalOrders ? totalRev / totalOrders : 0
  const onTimePct = biFiltered.length ? (biFiltered.reduce((a, b) => a + b.onTime, 0) / biFiltered.length) * 100 : 0

  const distortionFactor = truncateY ? ((92.4 - 88) / (89.6 - 88)).toFixed(1) : '1.0'
  const daxExpr = `CALCULATE(SUM(FactOrders[Revenue])${cityFilter !== 'All' ? `, DimCity[City] = "${cityFilter}"` : ''}${catFilter !== 'All' ? `, DimProduct[Category] = "${catFilter}"` : ''})`

  return (
    <div className="space-y-6">
      {/* Live Workbench Telemetry */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-xs font-mono-code">
        {subTab === 'honesty' ? (
          <>
            <span className="text-[var(--text-secondary)]">
              Visual Distortion Index:{' '}
              <strong className={truncateY ? 'text-rose-400' : 'text-[var(--emerald)]'}>{distortionFactor}×</strong>
            </span>
            <span className="text-[var(--text-muted)]">
              {truncateY ? 'Y-axis truncated at 88% (misleading)' : 'Zero-baseline 0–100% (honest)'}
            </span>
          </>
        ) : (
          <span className="text-[var(--accent)] break-all">{daxExpr}</span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'honesty', label: '1. Chart Honesty Lab (Truncated Axis)' },
          { id: 'bi', label: '2. Power BI / DAX Slicer Simulator' },
          { id: 'gallery', label: '3. Verified Research Charts (Fig 1 & 2)' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              subTab === t.id ? 'bg-cyan-600 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'honesty' && (
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4 space-y-4 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <h3 className="font-semibold text-[var(--text-primary)]">Visual Distortion Toggle</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Mumbai is at <strong>92.4%</strong> on-time delivery and Pune is at <strong>89.6%</strong> — only a <strong>2.8 percentage-point</strong> difference. Toggle the Y-axis baseline to see how truncating a bar chart exaggerates a minor gap into a visual catastrophe.
            </p>
            <button
              onClick={() => setTruncateY((v) => !v)}
              className={`w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer ${
                truncateY ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
              }`}
            >
              {truncateY ? 'Mode: MISLEADING (Y starts at 88.5%) — Click to Fix' : 'Mode: HONEST (Y starts at 0%) — Click to Truncate'}
            </button>
          </div>
          <div className="lg:col-span-8 p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HUB_SLA}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                <XAxis dataKey="city" tick={{ fontSize: 12, fill: 'var(--text-muted)' }} />
                <YAxis domain={truncateY ? [88.5, 93] : [0, 100]} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }} />
                <ReferenceLine y={90} stroke="#0284c7" strokeDasharray="4 4" label={{ value: '90% SLA', fill: '#0284c7', fontSize: 11 }} />
                <Bar dataKey="onTime" fill={truncateY ? '#e11d48' : '#0284c7'} radius={[6, 6, 0, 0]} name="On-Time %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {subTab === 'bi' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3 p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <span className="text-xs font-semibold text-[var(--text-muted)]">Filter Context Slicers:</span>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
            >
              {['All', 'Mumbai', 'Bengaluru', 'Delhi-NCR', 'Pune'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              value={catFilter}
              onChange={(e) => setCatFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs"
            >
              {['All', 'Grocery', 'Beverages', 'Home'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <div className="text-xs font-mono-code text-[var(--text-muted)]">Measure: [Net Revenue]</div>
              <div className="font-editorial text-4xl text-[var(--text-primary)] mt-1">₹{totalRev.toLocaleString('en-IN')}</div>
              <div className="text-[11px] font-mono-code text-[var(--accent)] mt-2">SUM(Fact_Orders[Net_Revenue])</div>
            </div>
            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <div className="text-xs font-mono-code text-[var(--text-muted)]">Measure: [AOV]</div>
              <div className="font-editorial text-4xl text-[var(--text-primary)] mt-1">₹{aov.toFixed(0)}</div>
              <div className="text-[11px] font-mono-code text-[var(--accent)] mt-2">DIVIDE([Net Revenue], [Delivered Orders])</div>
            </div>
            <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <div className="text-xs font-mono-code text-[var(--text-muted)]">Measure: [On-Time SLA %]</div>
              <div className="font-editorial text-4xl text-[var(--emerald)] mt-1">{onTimePct.toFixed(1)}%</div>
              <div className="text-[11px] font-mono-code text-[var(--accent)] mt-2">Recomputed dynamically per filter context</div>
            </div>
          </div>
        </div>
      )}

      {subTab === 'gallery' && (
        <div className="grid md:grid-cols-2 gap-6">
          <figure className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
            <img src="/assets/fig1_before_after_truncated_axis.png" alt="Before and after truncated axis comparison" className="w-full rounded-lg" />
            <figcaption className="text-xs text-[var(--text-muted)]">
              <strong>Figure 1 (L35):</strong> Before vs. After truncated Y-axis honesty transformation.
            </figcaption>
          </figure>
          <figure className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
            <img src="/assets/fig2_b2c_order_distribution.png" alt="BazaarPulse B2C right-skewed order value distribution" className="w-full rounded-lg" />
            <figcaption className="text-xs text-[var(--text-muted)]">
              <strong>Figure 2 (L33):</strong> Right-skewed B2C Order Values showing Mean (₹594) exceeding Median (₹531).
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  )
}
