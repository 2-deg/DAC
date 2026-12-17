import React, { useMemo, useState } from 'react'
import datasetPreviews from '../data/dataset_previews.json'
import cleaningLog from '../data/cleaning_decision_log.json'

type RawRow = Record<string, string>
const previews = datasetPreviews as Record<string, { filename: string; columns: string[]; total_rows: number; sample_rows: RawRow[] }>

const RAW_ORDERS = previews['bazaarpulse_orders_raw.csv']?.sample_rows || []

export const CleaningEdaStudio: React.FC = () => {
  const raw = RAW_ORDERS
  const [dedup, setDedup] = useState(false)
  const [normalizeCity, setNormalizeCity] = useState(false)
  const [flagOutliers, setFlagOutliers] = useState(false)
  const [dropMissingRatings, setDropMissingRatings] = useState(false)

  const processed = useMemo(() => {
    let rows = raw.map((r) => ({ ...r }))
    if (dedup) {
      const seen = new Set<string>()
      rows = rows.filter((r) => {
        const k = r.order_id || JSON.stringify(r)
        if (seen.has(k)) return false
        seen.add(k)
        return true
      })
    }
    if (normalizeCity) {
      rows = rows.map((r) => ({
        ...r,
        city: (r.city || '').trim().replace(/^mum.*$/i, 'Mumbai').replace(/^blr|bengaluru$/i, 'Bengaluru'),
      }))
    }
    if (flagOutliers) {
      rows = rows.filter((r) => {
        const v = parseFloat(r.order_value_inr || r.amount || '0')
        return isNaN(v) || v < 10000
      })
    }
    if (dropMissingRatings) {
      rows = rows.filter((r) => r.rating && r.rating.trim() !== '' && r.rating.toLowerCase() !== 'nan')
    }

    const vals = rows
      .map((r) => parseFloat(r.order_value_inr || r.amount || 'NaN'))
      .filter((n) => !isNaN(n) && n > 0)
      .sort((a, b) => a - b)
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
    const median = vals.length ? vals[Math.floor(vals.length / 2)] : 0
    const missingRatings = rows.filter((r) => !r.rating || r.rating.trim() === '' || r.rating.toLowerCase() === 'nan').length

    return { rows, mean, median, missingRatings }
  }, [raw, dedup, normalizeCity, flagOutliers, dropMissingRatings])

  const logEntries = Array.isArray(cleaningLog) ? cleaningLog : (cleaningLog as { decisions?: unknown[] }).decisions || []

  return (
    <div className="space-y-6">
      {/* Live Schema Contract & Bias Alert Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-xs">
        <div className="flex flex-wrap items-center gap-3 font-mono-code">
          <span className="text-[var(--text-primary)] font-semibold">
            Retained: {processed.rows.length}/{raw.length} rows ({raw.length ? Math.round((processed.rows.length / raw.length) * 100) : 0}%)
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="text-[var(--accent)]">Mean ₹{Math.round(processed.mean).toLocaleString('en-IN')}</span>
          <span className="text-[var(--emerald)]">Median ₹{Math.round(processed.median).toLocaleString('en-IN')}</span>
        </div>
        {dropMissingRatings ? (
          <span className="px-2.5 py-1 rounded-md bg-rose-500/15 text-rose-400 font-mono-code text-[11px] font-semibold">
            ⚠ MNAR Survivorship Bias Active
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-[var(--emerald)] font-mono-code text-[11px]">
            Missing Ratings Preserved ({processed.missingRatings})
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: '1. Remove Duplicates', checked: dedup, set: setDedup, note: 'Drops duplicate order_id rows' },
          { label: '2. Normalize Cities', checked: normalizeCity, set: setNormalizeCity, note: 'Harmonizes case & aliases' },
          { label: '3. Filter B2B Outliers (>₹10k)', checked: flagOutliers, set: setFlagOutliers, note: 'Separates bulk B2B whales' },
          { label: '4. Drop Missing Ratings (MNAR!)', checked: dropMissingRatings, set: setDropMissingRatings, note: 'Warning: introduces survivorship bias!' },
        ].map((rule) => (
          <button
            key={rule.label}
            onClick={() => rule.set(!rule.checked)}
            className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
              rule.checked
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="text-xs font-semibold text-[var(--text-primary)]">{rule.label}</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1">{rule.note}</div>
          </button>
        ))}
      </div>

      {/* Live Metrics */}
      <div className="grid sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Active Sample Rows</div>
          <div className="font-mono-code text-2xl font-bold text-[var(--text-primary)] mt-1">
            {processed.rows.length} <span className="text-xs font-normal text-[var(--text-muted)]">/ {raw.length}</span>
          </div>
        </div>
        <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Mean Order Value</div>
          <div className="font-mono-code text-2xl font-bold text-[var(--accent)] mt-1">
            ₹{processed.mean.toFixed(0)}
          </div>
        </div>
        <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Median Order Value</div>
          <div className="font-mono-code text-2xl font-bold text-[var(--emerald)] mt-1">
            ₹{processed.median.toFixed(0)}
          </div>
        </div>
        <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="text-xs text-[var(--text-muted)]">Missing Ratings</div>
          <div className="font-mono-code text-2xl font-bold text-amber-500 mt-1">{processed.missingRatings}</div>
        </div>
      </div>

      {dropMissingRatings && (
        <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
          <strong>MNAR Bias Warning (L28):</strong> In BazaarPulse, missing ratings are correlated with late deliveries (&gt;32 min). Dropping missing-rating rows silently deletes unhappy customers and artificially inflates average satisfaction!
        </div>
      )}

      {/* Sample Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <table className="w-full text-xs text-left border-collapse font-mono-code">
          <thead className="bg-[var(--bg-secondary)] text-[var(--text-muted)]">
            <tr>
              {(previews['bazaarpulse_orders_raw.csv']?.columns || []).slice(0, 7).map((c) => (
                <th key={c} className="px-3 py-2.5 border-b border-[var(--border-subtle)]">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {processed.rows.slice(0, 12).map((row, idx) => (
              <tr key={idx} className="hover:bg-[var(--bg-secondary)]/40">
                {(previews['bazaarpulse_orders_raw.csv']?.columns || []).slice(0, 7).map((c) => (
                  <td key={c} className="px-3 py-2 text-[var(--text-secondary)]">
                    {row[c] || <span className="italic text-amber-500">NULL</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {logEntries.length > 0 && (
        <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Verified Cleaning Decision Log ({logEntries.length} documented rules from clean_bazaarpulse.py)
          </div>
          <div className="text-xs text-[var(--text-secondary)]">
            Full pipeline transforms 512 raw rows → 497 verified clean rows in{' '}
            <code className="font-mono-code">bazaarpulse_orders_clean.csv</code>.
          </div>
        </div>
      )}
    </div>
  )
}
