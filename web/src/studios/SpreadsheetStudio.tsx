import React, { useMemo, useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'

const CATALOG = [
  { sku: 'SKU-101', name: 'Cold-Pressed Almond Oil 1L', price: 600, category: 'Grocery' },
  { sku: 'SKU-102', name: 'Artisan Arabica Coffee 500g', price: 450, category: 'Beverages' },
  { sku: 'SKU-103', name: 'Organic Basmati Rice 5kg', price: 800, category: 'Grocery' },
  { sku: 'SKU-104', name: 'Stainless Insulated Flask', price: 950, category: 'Home' },
]

const INITIAL_ORDERS = [
  { id: 'BP-1001', date: '2026-10-01', city: 'Mumbai', sku: 'SKU-101', qty: 2, disc: 0.1, status: 'Delivered' },
  { id: 'BP-1002', date: '2026-10-02', city: 'Bengaluru', sku: 'SKU-102', qty: 1, disc: 0.0, status: 'Delivered' },
  { id: 'BP-1003', date: '2026-10-03', city: 'Mumbai', sku: 'SKU-103', qty: 4, disc: 0.05, status: 'Delivered' },
  { id: 'BP-1004', date: '2026-10-04', city: 'Delhi-NCR', sku: 'SKU-101', qty: 3, disc: 0.15, status: 'Cancelled' },
  { id: 'BP-1005', date: '2026-10-05', city: 'Bengaluru', sku: 'SKU-104', qty: 2, disc: 0.0, status: 'Delivered' },
  { id: 'BP-1006', date: '2026-10-06', city: 'Mumbai', sku: 'SKU-102', qty: 5, disc: 0.1, status: 'Delivered' },
  { id: 'BP-1007', date: '2026-10-07', city: 'Pune', sku: 'SKU-103', qty: 2, disc: 0.0, status: 'Delivered' },
  { id: 'BP-1008', date: '2026-10-08', city: 'Delhi-NCR', sku: 'SKU-104', qty: 1, disc: 0.2, status: 'Delivered' },
]

const CITIES = ['Mumbai', 'Bengaluru', 'Delhi-NCR', 'Pune']

export const SpreadsheetStudio: React.FC = () => {
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [sheet, setSheet] = useState<'Raw_Orders' | 'Product_Catalog' | 'KPI_Summary'>('Raw_Orders')
  const [selectedFormula, setSelectedFormula] = useState(
    '=INDEX(Product_Catalog!$C$2:$C$5, MATCH(D2, Product_Catalog!$A$2:$A$5, 0))'
  )

  const priceMap = useMemo(() => Object.fromEntries(CATALOG.map((c) => [c.sku, c.price])), [])

  const enrichedOrders = useMemo(
    () =>
      orders.map((o) => {
        const unitPrice = priceMap[o.sku] || 0
        const netRev = o.status === 'Delivered' ? o.qty * unitPrice * (1 - o.disc) : 0
        return { ...o, unitPrice, netRev }
      }),
    [orders, priceMap]
  )

  const kpiSummary = useMemo(() => {
    const rows = CITIES.map((city) => {
      const delivered = enrichedOrders.filter((o) => o.city === city && o.status === 'Delivered')
      const count = delivered.length
      const rev = delivered.reduce((a, b) => a + b.netRev, 0)
      return { city, count, rev, aov: count > 0 ? rev / count : 0 }
    })
    const totalCount = rows.reduce((a, b) => a + b.count, 0)
    const totalRev = rows.reduce((a, b) => a + b.rev, 0)
    return { rows, totalCount, totalRev, totalAov: totalCount > 0 ? totalRev / totalCount : 0 }
  }, [enrichedOrders])

  const updateOrder = (idx: number, field: 'qty' | 'status', value: number | string) => {
    setOrders((prev) => prev.map((o, i) => (i === idx ? { ...o, [field]: value } : o)))
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-subtle)]">
          {(['Raw_Orders', 'Product_Catalog', 'KPI_Summary'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSheet(s)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-mono-code font-semibold cursor-pointer transition-colors ${
                sheet === s ? 'bg-[var(--bg-elevated)] text-[var(--emerald)] shadow-xs' : 'text-[var(--text-muted)]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOrders(INITIAL_ORDERS)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Data
          </button>
          <a
            href="/assets/BazaarPulse_Excel_Practice.xlsx"
            download
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:opacity-90"
          >
            <Download className="w-3.5 h-3.5" /> Download .xlsx (31 Formulas)
          </a>
        </div>
      </div>

      {/* Live Reactive Workbook KPI Telemetry */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
          <div className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">Delivered Orders</div>
          <div className="font-mono-code text-lg font-bold text-[var(--text-primary)] mt-0.5">{kpiSummary.totalCount}</div>
        </div>
        <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
          <div className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">Net Revenue (SUMIFS)</div>
          <div className="font-mono-code text-lg font-bold text-[var(--emerald)] mt-0.5">₹{kpiSummary.totalRev.toLocaleString('en-IN')}</div>
        </div>
        <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
          <div className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">Blended AOV</div>
          <div className="font-mono-code text-lg font-bold text-[var(--accent)] mt-0.5">₹{Math.round(kpiSummary.totalAov).toLocaleString('en-IN')}</div>
        </div>
        <div className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
          <div className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">Cancelled Excluded</div>
          <div className="font-mono-code text-lg font-bold text-[var(--amber)] mt-0.5">
            {orders.filter((o) => o.status !== 'Delivered').length}
          </div>
        </div>
      </div>

      {/* Formula Bar */}
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] font-mono-code text-xs">
        <span className="font-bold text-[var(--emerald)]">fx</span>
        <span className="text-[var(--text-primary)] overflow-x-auto whitespace-nowrap">{selectedFormula}</span>
      </div>

      {sheet === 'Raw_Orders' && (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[var(--bg-secondary)] font-mono-code text-[var(--text-muted)]">
              <tr>
                <th className="px-3 py-2.5">Order_ID</th>
                <th className="px-3 py-2.5">City</th>
                <th className="px-3 py-2.5">SKU</th>
                <th className="px-3 py-2.5">Qty (Editable)</th>
                <th className="px-3 py-2.5">Discount</th>
                <th className="px-3 py-2.5">Status (Editable)</th>
                <th className="px-3 py-2.5 text-[var(--accent)]">Unit_Price (INDEX/MATCH)</th>
                <th className="px-3 py-2.5 text-[var(--emerald)]">Net_Revenue (IF)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {enrichedOrders.map((o, idx) => (
                <tr key={o.id} className="hover:bg-[var(--bg-secondary)]/40">
                  <td className="px-3 py-2 font-mono-code">{o.id}</td>
                  <td className="px-3 py-2">{o.city}</td>
                  <td className="px-3 py-2 font-mono-code">{o.sku}</td>
                  <td className="px-3 py-2">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={o.qty}
                      onChange={(e) => updateOrder(idx, 'qty', Math.max(1, Number(e.target.value)))}
                      className="w-16 px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-strong)] font-mono-code"
                    />
                  </td>
                  <td className="px-3 py-2 font-mono-code">{(o.disc * 100).toFixed(0)}%</td>
                  <td className="px-3 py-2">
                    <select
                      value={o.status}
                      onChange={(e) => updateOrder(idx, 'status', e.target.value)}
                      className="px-2 py-1 rounded bg-[var(--bg-secondary)] border border-[var(--border-strong)] text-xs"
                    >
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td
                    onClick={() =>
                      setSelectedFormula(
                        `=INDEX(Product_Catalog!$C$2:$C$5, MATCH(D${idx + 2}, Product_Catalog!$A$2:$A$5, 0))`
                      )
                    }
                    className="px-3 py-2 font-mono-code text-[var(--accent)] cursor-pointer hover:underline"
                  >
                    ₹{o.unitPrice}
                  </td>
                  <td
                    onClick={() =>
                      setSelectedFormula(`=IF(G${idx + 2}="Delivered", E${idx + 2}*H${idx + 2}*(1-F${idx + 2}), 0)`)
                    }
                    className="px-3 py-2 font-mono-code font-semibold text-[var(--emerald)] cursor-pointer hover:underline"
                  >
                    ₹{o.netRev.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sheet === 'Product_Catalog' && (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[var(--bg-secondary)] font-mono-code text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-2.5">SKU</th>
                <th className="px-4 py-2.5">Product_Name</th>
                <th className="px-4 py-2.5">Unit_Price_INR</th>
                <th className="px-4 py-2.5">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {CATALOG.map((c) => (
                <tr key={c.sku}>
                  <td className="px-4 py-2.5 font-mono-code font-semibold">{c.sku}</td>
                  <td className="px-4 py-2.5">{c.name}</td>
                  <td className="px-4 py-2.5 font-mono-code">₹{c.price}</td>
                  <td className="px-4 py-2.5">{c.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {sheet === 'KPI_Summary' && (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-[var(--bg-secondary)] font-mono-code text-[var(--text-muted)]">
              <tr>
                <th className="px-4 py-2.5">City</th>
                <th className="px-4 py-2.5">Delivered_Orders (COUNTIFS)</th>
                <th className="px-4 py-2.5">Net_Revenue_INR (SUMIFS)</th>
                <th className="px-4 py-2.5">Avg_Order_INR (IFERROR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {kpiSummary.rows.map((r, i) => (
                <tr key={r.city}>
                  <td className="px-4 py-2.5 font-semibold">{r.city}</td>
                  <td
                    onClick={() =>
                      setSelectedFormula(
                        `=COUNTIFS(Raw_Orders!$C$2:$C$9, A${i + 2}, Raw_Orders!$G$2:$G$9, "Delivered")`
                      )
                    }
                    className="px-4 py-2.5 font-mono-code cursor-pointer hover:text-[var(--accent)]"
                  >
                    {r.count}
                  </td>
                  <td
                    onClick={() =>
                      setSelectedFormula(
                        `=SUMIFS(Raw_Orders!$I$2:$I$9, Raw_Orders!$C$2:$C$9, A${i + 2}, Raw_Orders!$G$2:$G$9, "Delivered")`
                      )
                    }
                    className="px-4 py-2.5 font-mono-code font-semibold text-[var(--emerald)] cursor-pointer"
                  >
                    ₹{r.rev.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td
                    onClick={() => setSelectedFormula(`=IFERROR(C${i + 2}/B${i + 2}, 0)`)}
                    className="px-4 py-2.5 font-mono-code cursor-pointer"
                  >
                    ₹{r.aov.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
              <tr className="bg-[var(--bg-secondary)] font-bold">
                <td className="px-4 py-2.5">TOTAL</td>
                <td className="px-4 py-2.5 font-mono-code">{kpiSummary.totalCount}</td>
                <td className="px-4 py-2.5 font-mono-code text-[var(--emerald)]">
                  ₹{kpiSummary.totalRev.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
                <td className="px-4 py-2.5 font-mono-code">
                  ₹{kpiSummary.totalAov.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
