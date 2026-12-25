import React, { useEffect, useRef, useState } from 'react'
import initSqlJs, { type Database } from 'sql.js'
import { Database as DbIcon, Play, Table2 } from 'lucide-react'
import sqlBundle from '../data/sql_bundle.json'

interface QueryResult {
  columns: string[]
  values: (string | number | null | Uint8Array)[][]
}

export const SqlLabStudio: React.FC = () => {
  const dbRef = useRef<Database | null>(null)
  const [ready, setReady] = useState(false)
  const [query, setQuery] = useState(
    sqlBundle.templates[0]?.sql || 'SELECT * FROM orders LIMIT 10;'
  )
  const [results, setResults] = useState<QueryResult[]>([])
  const [execMs, setExecMs] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tables, setTables] = useState<string[]>([])
  const [joinType, setJoinType] = useState<'INNER' | 'LEFT' | 'LEFT ANTI' | 'FULL OUTER'>('LEFT')
  const [activeMission, setActiveMission] = useState<number>(0)
  const [gradeStatus, setGradeStatus] = useState<{ pass: boolean; msg: string } | null>(null)

  /** Human-readable labels for the bundled query templates. The bundle's titles
 *  were regenerated to proper "Qn: Name" form; this map also normalizes any
 *  legacy raw values (e.g. "=== q1_null_trap_count ===") if they ever return. */
const QUERY_TITLE_BY_KEY: Record<string, string> = {
  q1_null_trap_count: 'Q1: NULL Trap Count',
  q2_anti_join_no_orders: 'Q2: Anti-Join, No Orders',
  q3_recursive_category_tree: 'Q3: Recursive Category Tree',
  q4_window_running_total_and_lag: 'Q4: Window Running Total & LAG',
  q5_cohort_retention: 'Q5: Cohort Retention',
  q6_conversion_funnel: 'Q6: Conversion Funnel',
  q7_explain_query_plan: 'Q7: EXPLAIN QUERY PLAN',
}

function readableTemplateTitle(tpl: { id: string; title: string; query_key?: string }): string {
  if (tpl.title && !tpl.title.includes('===')) return tpl.title
  const raw = /q\d_[a-z_]+/.exec(tpl.title ?? '')?.[0] ?? tpl.query_key ?? ''
  return QUERY_TITLE_BY_KEY[raw] ?? tpl.id
}

const MISSIONS = [
    {
      id: 'SQL-01',
      title: 'Find Inactive Customers (Left Anti-Join)',
      prompt: 'Return customer_id and full_name of customers who have NEVER placed an order.',
      expectedSql:
        'SELECT c.customer_id, c.full_name FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL ORDER BY c.customer_id;',
      hint: 'Use LEFT JOIN orders ON customer_id and filter WHERE o.order_id IS NULL.',
    },
    {
      id: 'SQL-02',
      title: 'NULL-Safe Non-WELCOME10 Count',
      prompt: "Return a single column & row with the count of orders that did NOT use coupon_code = 'WELCOME10' (including NULL coupons).",
      expectedSql:
        "SELECT COUNT(*) AS non_welcome_orders FROM orders WHERE COALESCE(coupon_code, '') != 'WELCOME10';",
      hint: "Remember SQL Three-Valued Logic! Wrap coupon_code in COALESCE(coupon_code, '') != 'WELCOME10'.",
    },
    {
      id: 'SQL-03',
      title: 'Delivered Order Count by City',
      prompt: "Return city and delivered_count for all Delivered orders, ordered by delivered_count DESC, city ASC.",
      expectedSql:
        "SELECT c.city, COUNT(*) AS delivered_count FROM orders o JOIN customers c ON o.customer_id = c.customer_id WHERE o.status = 'Delivered' GROUP BY c.city ORDER BY delivered_count DESC, c.city ASC;",
      hint: "Join orders with customers on customer_id, filter status = 'Delivered', and GROUP BY c.city.",
    },
  ]

  const checkMission = () => {
    if (!dbRef.current) return
    const m = MISSIONS[activeMission]
    try {
      const userRes = dbRef.current.exec(query)
      const expRes = dbRef.current.exec(m.expectedSql)
      setResults(userRes)
      setError(null)
      const userRows = JSON.stringify(userRes[0]?.values || [])
      const expRows = JSON.stringify(expRes[0]?.values || [])
      if (userRows === expRows) {
        setGradeStatus({ pass: true, msg: `PASS! Exact match (${expRes[0]?.values.length || 0} row(s) verified).` })
      } else {
        setGradeStatus({
          pass: false,
          msg: `Not quite yet — expected ${expRes[0]?.values.length || 0} row(s). Hint: ${m.hint}`,
        })
      }
    } catch (e) {
      setGradeStatus({ pass: false, msg: `SQL Error: ${e instanceof Error ? e.message : String(e)}` })
    }
  }

  const sampleCust = [
    { cid: 1, name: 'Aarav', city: 'Mumbai' },
    { cid: 2, name: 'Diya', city: 'Bengaluru' },
    { cid: 5, name: 'Rohan (No Orders)', city: 'Pune' },
  ]
  const sampleOrd = [
    { oid: 1001, cid: 1, rev: 1485 },
    { oid: 1002, cid: 2, rev: 800 },
    { oid: 1099, cid: 99, rev: 450 },
  ]
  const joinPreview = (() => {
    const out: { cid: string; name: string; oid: string; rev: string }[] = []
    if (joinType === 'INNER') {
      sampleCust.forEach((c) => sampleOrd.filter((o) => o.cid === c.cid).forEach((o) => out.push({ cid: String(c.cid), name: c.name, oid: String(o.oid), rev: `₹${o.rev}` })))
    } else if (joinType === 'LEFT') {
      sampleCust.forEach((c) => {
        const ms = sampleOrd.filter((o) => o.cid === c.cid)
        if (ms.length) ms.forEach((o) => out.push({ cid: String(c.cid), name: c.name, oid: String(o.oid), rev: `₹${o.rev}` }))
        else out.push({ cid: String(c.cid), name: c.name, oid: 'NULL', rev: 'NULL' })
      })
    } else if (joinType === 'LEFT ANTI') {
      sampleCust.filter((c) => !sampleOrd.some((o) => o.cid === c.cid)).forEach((c) => out.push({ cid: String(c.cid), name: c.name, oid: 'NULL', rev: 'NULL' }))
    } else {
      sampleCust.forEach((c) => {
        const ms = sampleOrd.filter((o) => o.cid === c.cid)
        if (ms.length) ms.forEach((o) => out.push({ cid: String(c.cid), name: c.name, oid: String(o.oid), rev: `₹${o.rev}` }))
        else out.push({ cid: String(c.cid), name: c.name, oid: 'NULL', rev: 'NULL' })
      })
      sampleOrd.filter((o) => !sampleCust.some((c) => c.cid === o.cid)).forEach((o) => out.push({ cid: String(o.cid), name: 'NULL', oid: String(o.oid), rev: `₹${o.rev}` }))
    }
    return out
  })()

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const SQL = await initSqlJs({
          locateFile: () => '/sql-wasm.wasm',
        })
        if (!active) return
        const db = new SQL.Database()
        db.run(sqlBundle.schema_sql)
        dbRef.current = db
        const tblRes = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;")
        if (tblRes[0]) {
          setTables(tblRes[0].values.map((r) => String(r[0])))
        }
        setReady(true)
        // Run initial query
        const initRes = db.exec(sqlBundle.templates[0]?.sql || 'SELECT * FROM orders;')
        setResults(initRes)
      } catch (e) {
        setError(String(e))
      }
    })()
    return () => {
      active = false
      dbRef.current?.close()
    }
  }, [])

  const runQuery = (sqlText?: string) => {
    const q = sqlText ?? query
    if (!dbRef.current) return
    setError(null)
    try {
      const t0 = performance.now()
      const res = dbRef.current.exec(q)
      setExecMs(Number((performance.now() - t0).toFixed(2)))
      setResults(res)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setResults([])
      setExecMs(null)
    }
  }

  const runExplainPlan = () => {
    const cleaned = query.trim().replace(/^EXPLAIN\s+QUERY\s+PLAN\s+/i, '')
    runQuery(`EXPLAIN QUERY PLAN ${cleaned}`)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className={`w-2.5 h-2.5 rounded-full ${ready ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
          <span className="font-mono-code text-[var(--text-secondary)]">
            {ready ? 'SQLite-Wasm Ready · bazaarpulse.db' : 'Loading SQLite-Wasm engine...'}
          </span>
          {execMs !== null && (
            <span className="font-mono-code text-[11px] px-2 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--accent)]">
              {execMs} ms · {results[0]?.values.length ?? 0} rows
            </span>
          )}
          <button
            type="button"
            onClick={runExplainPlan}
            disabled={!ready}
            className="font-mono-code text-[11px] px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer disabled:opacity-40"
          >
            EXPLAIN QUERY PLAN
          </button>
        </div>
      </div>
      <section className="relation-map" aria-label="Database relations">
        <header><small>SCHEMA / BAZAARPULSE</small><h2>Follow the keys.</h2><p>Select a table to execute a row preview. Lines show declared foreign-key relationships.</p></header>
        <div className="relation-nodes">{['customers','orders','order_items','products','category_hierarchy'].filter(t=>tables.includes(t)).map(t=><button key={t} type="button" onClick={()=>{const q=`SELECT * FROM ${t} LIMIT 20;`;setQuery(q);runQuery(q)}}>{t}</button>)}</div>
        <div className="relation-extra">{tables.filter(t=>!['customers','orders','order_items','products','category_hierarchy'].includes(t)).map(t=><button key={t} type="button" onClick={()=>{const q=`SELECT * FROM ${t} LIMIT 20;`;setQuery(q);runQuery(q)}}><Table2 size={14}/> {t}</button>)}</div>
      </section>

      {/* Verified Analytical Templates */}
      <div className="space-y-1.5">
        <div className="text-xs font-semibold text-[var(--text-muted)]">
          Verified BazaarPulse Analytical Templates (from analytical_queries.sql):
        </div>
        <div className="flex flex-wrap gap-2">
          {sqlBundle.templates.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => {
                setQuery(tpl.sql)
                runQuery(tpl.sql)
              }}
              className="px-3 py-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer transition-colors"
            >
              <span className="font-mono-code font-semibold mr-1.5">{tpl.id}</span>
              {readableTemplateTitle(tpl)}
            </button>
          ))}
        </div>
      </div>

      {/* Auto-Graded SQL Practice Missions */}
      <div className="p-4 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Auto-Graded SQL Missions (Live SQLite Verification)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {MISSIONS.map((m, idx) => (
              <button
                key={m.id}
                onClick={() => {
                  setActiveMission(idx)
                  setGradeStatus(null)
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                  activeMission === idx ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {m.id}
              </button>
            ))}
          </div>
        </div>
        <div className="text-xs text-[var(--text-primary)]">
          <strong>{MISSIONS[activeMission].title}:</strong> {MISSIONS[activeMission].prompt}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            disabled={!ready}
            onClick={checkMission}
            className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
          >
            Check My Solution
          </button>
          <button
            onClick={() => {
              setQuery(MISSIONS[activeMission].expectedSql)
              setGradeStatus(null)
            }}
            className="px-3 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
          >
            Load Reference Solution
          </button>
          {gradeStatus && (
            <span
              className={`text-xs font-semibold ${
                gradeStatus.pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {gradeStatus.msg}
            </span>
          )}
        </div>
      </div>

      {/* SQL Editor */}
      <div className="rounded-2xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--code-bg)]">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
          <span className="inline-flex items-center gap-2 text-xs font-mono-code text-slate-300">
            <DbIcon className="w-3.5 h-3.5 text-amber-400" /> SQL Query Editor
          </span>
          <button
            disabled={!ready}
            onClick={() => runQuery()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" /> Run Query
          </button>
        </div>
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          rows={8}
          spellCheck={false}
          className="w-full p-4 bg-transparent text-slate-100 font-mono-code text-xs leading-relaxed outline-none resize-y"
        />
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 font-mono-code text-xs">
          SQL Error: {error}
        </div>
      )}

      {results.map((res, idx) => (
        <div key={idx} className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <div className="px-4 py-2 bg-[var(--bg-secondary)] border-b border-[var(--border-subtle)] text-xs text-[var(--text-muted)] font-mono-code">
            Returned {res.values.length} row(s)
          </div>
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[var(--bg-secondary)]/50 font-mono-code text-[var(--text-primary)]">
              <tr>
                {res.columns.map((c) => (
                  <th key={c} className="px-3.5 py-2.5 border-b border-[var(--border-subtle)]">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] font-mono-code">
              {res.values.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[var(--bg-secondary)]/40">
                  {row.map((val, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2 text-[var(--text-secondary)]">
                      {val === null ? <span className="italic text-amber-500">NULL</span> : String(val)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}

      {/* Visual SQL Join Simulator */}
      <div className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Visual SQL Join Simulator (customers × orders)
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              Click a join type to inspect matched rows vs. unmatched NULL rows.
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['INNER', 'LEFT', 'LEFT ANTI', 'FULL OUTER'] as const).map((jt) => (
              <button
                key={jt}
                onClick={() => setJoinType(jt)}
                className={`px-3 py-1 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                  joinType === jt ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                {jt}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <table className="w-full text-xs text-left font-mono-code">
            <thead className="bg-[var(--bg-secondary)]/60 text-[var(--text-muted)]">
              <tr>
                <th className="px-3 py-2">customer_id</th>
                <th className="px-3 py-2">customer_name</th>
                <th className="px-3 py-2">order_id</th>
                <th className="px-3 py-2">net_rev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {joinPreview.map((r, i) => (
                <tr key={i}>
                  <td className="px-3 py-2">{r.cid}</td>
                  <td className="px-3 py-2">{r.name === 'NULL' ? <span className="text-amber-500 italic">NULL</span> : r.name}</td>
                  <td className="px-3 py-2">{r.oid === 'NULL' ? <span className="text-amber-500 italic">NULL</span> : r.oid}</td>
                  <td className="px-3 py-2">{r.rev === 'NULL' ? <span className="text-amber-500 italic">NULL</span> : r.rev}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
