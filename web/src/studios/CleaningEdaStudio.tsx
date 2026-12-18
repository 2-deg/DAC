import React, { useMemo, useState } from 'react'
import {DuplicateLedger} from "../learning/QualityLedger"
import datasetPreviews from '../data/dataset_previews.json'
import cleaningLog from '../data/cleaning_decision_log.json'

const rowIndex = Symbol('sample row index')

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
    let rows: (RawRow & { [rowIndex]: number })[] = raw.map((r, i) => ({ ...r, [rowIndex]: i }))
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
        const v = parseFloat(r.order_value_inr || r.order_value || r.amount || '0')
        return isNaN(v) || v < 10000
      })
    }
    if (dropMissingRatings) {
      rows = rows.filter((r) => r.rating && r.rating.trim() !== '' && r.rating.toLowerCase() !== 'nan')
    }

    const vals = rows
      .map((r) => parseFloat(r.order_value_inr || r.order_value || r.amount || 'NaN'))
      .filter((n) => !isNaN(n) && n > 0)
      .sort((a, b) => a - b)
    const mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
    const median = vals.length ? (vals[Math.floor((vals.length - 1) / 2)] + vals[Math.floor(vals.length / 2)]) / 2 : 0
    const missingRatings = rows.filter((r) => !r.rating || r.rating.trim() === '' || r.rating.toLowerCase() === 'nan').length

    return { rows, mean, median, missingRatings }
  }, [raw, dedup, normalizeCity, flagOutliers, dropMissingRatings])

  const logEntries = Array.isArray(cleaningLog) ? cleaningLog : (cleaningLog as { decisions?: unknown[] }).decisions || []

  return (
    <div className="space-y-6">
      <details><summary>Transformation inspector: investigate transaction keys</summary><DuplicateLedger/></details>
      <div className="quality-bench"><div><small>INSPECTION / DATASET PREVIEW</small><h2>Keep a record of what disappears.</h2><fieldset><legend>Cleaning rules</legend>{[
        ['Remove duplicate IDs',dedup,setDedup],['Normalize city aliases',normalizeCity,setNormalizeCity],['Exclude values of ₹10,000 or more',flagOutliers,setFlagOutliers],['Exclude missing ratings',dropMissingRatings,setDropMissingRatings],
      ].map(([label, checked, set])=><label key={String(label)}><input type="checkbox" checked={Boolean(checked)} onChange={e=>(set as (value:boolean)=>void)(e.target.checked)}/>{String(label)}</label>)}</fieldset></div>
      <figure><figcaption>Sample retention <strong>{processed.rows.length} / {raw.length}</strong></figcaption><div className="quality-marks" aria-hidden="true">{raw.map((_,i)=><i key={i} data-retained={processed.rows.some(r=>r[rowIndex]===i)}/>)}</div><p>Filled = retained. Outlined = removed. Each mark is one preview row, not one row from the entire dataset.</p><p aria-live="polite">Mean ₹{processed.mean.toFixed(0)} · Median ₹{processed.median.toFixed(0)} · Missing ratings {processed.missingRatings}</p></figure></div>

      {dropMissingRatings && (
        <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
          <strong>Selection Bias Warning (L28):</strong> In BazaarPulse, missing ratings are correlated with late deliveries (&gt;32 min). Dropping rows without ratings overrepresents faster deliveries. These records alone cannot establish the direction of rating bias or distinguish MAR from MNAR.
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
