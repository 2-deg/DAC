import { useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'

const orders = [{ id: 'A', customer: 101 }, { id: 'B', customer: 101 }] as const

export function NormalizationField() {
  const [normalized, setNormalized] = useState(false)
  const [moved, setMoved] = useState(false)
  const customers = [{ id: 101, name: 'Priya', city: moved ? 'Pune' : 'Bengaluru' }]
  const joined = orders.map(order => ({ ...order, city: customers.find(customer => customer.id === order.customer)?.city }))
  const flatRecords = orders.map(order => ({ ...order, city: moved && order.id === 'B' ? 'Pune' : 'Bengaluru' }))
  return <section id="normalization-lab" className="lesson-exhibit norm-field" aria-labelledby="norm-title" tabIndex={-1}>
    <header className="norm-heading">
      <div className="norm-eyebrow"><span aria-hidden="true"/> INTERACTIVE EXHIBIT <span className="norm-id">SQL / 017</span></div>
      <h2 id="norm-title">One customer. <em>Two orders.</em></h2>
      <p>Priya moves to Pune. Apply the change and switch models to see which records disagree.</p>
    </header>
    <div className="norm-deck">
      <div className="norm-controls">
        <div className="norm-switch" role="group" aria-label="Data model">
          <button type="button" className="signal-control" aria-pressed={!normalized} onClick={()=>setNormalized(false)}>Flat export</button>
          <button type="button" className="signal-control" aria-pressed={normalized} onClick={()=>setNormalized(true)}>Normalized records</button>
        </div>
        <div className="norm-actions"><button type="button" className="signal-control signal-control--primary" aria-disabled={moved} onClick={()=>{if(!moved)setMoved(true)}}>Apply move <ArrowRight aria-hidden="true"/></button><button type="button" className="signal-control norm-reset" aria-label="Reset address simulation" onClick={()=>setMoved(false)}><RotateCcw aria-hidden="true"/></button></div>
      </div>
      <div key={String(normalized)} className="norm-model">
        {normalized ? <div className="norm-schema" data-updated={moved}>
          <div className="norm-table">
            <table className="signal-data"><caption><code>customers</code><span>01 ROW</span></caption>
              <thead><tr><th scope="col"><abbr title="Primary key">PK</abbr> ID</th><th scope="col">Name</th><th scope="col">Current city</th></tr></thead>
              <tbody>{customers.map(customer=><tr key={customer.id}><th scope="row"><code>{customer.id}</code></th><td>{customer.name}</td><td className={moved?'norm-changed':''}>{customer.city}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="norm-connector" aria-hidden="true"><span>1</span><svg viewBox="0 0 50 36" fill="none"><path d="M0 18h25m0 0V8h25M25 18v10h25" stroke="currentColor" strokeWidth="1.5"/><circle cx="25" cy="18" r="3" fill="currentColor"/></svg><span>N</span></div>
          <div className="norm-table">
            <table className="signal-data"><caption><code>orders</code><span>02 ROWS</span></caption>
              <thead><tr><th scope="col"><abbr title="Primary key">PK</abbr> Order</th><th scope="col"><abbr title="Foreign key">FK</abbr> Customer</th></tr></thead>
              <tbody>{orders.map(order=><tr key={order.id}><th scope="row"><code>{order.id}</code></th><td><code>{order.customer}</code></td></tr>)}</tbody>
            </table>
          </div>
        </div> : <div className="norm-table">
          <table className="signal-data"><caption><code>orders_export</code><span>02 ROWS · DUPLICATED CITY</span></caption>
            <thead><tr><th scope="col">Order</th><th scope="col">Customer</th><th scope="col">Current city</th></tr></thead>
            <tbody>{flatRecords.map(order=><tr key={order.id}><th scope="row"><code>{order.id}</code></th><td>Priya</td><td className={moved?(order.id==='B'?'norm-changed':'norm-stale'):''}>{order.city}{moved && order.id==='A'&&<small> stale copy</small>}</td></tr>)}</tbody>
          </table>
        </div>}
      </div>
      <div className="norm-result" aria-live="polite">
        <span>{normalized ? 'JOIN RESULT' : 'READOUT'}</span>
        <p>{normalized ? <><strong>{joined.map(order => `${order.id}: ${order.city}`).join(' · ')}.</strong> {moved?'One customer row changed; both orders resolve the new city through customer 101. No order row changed.':'Both foreign keys reference customer 101. The city is read from the customer table.'}</> : moved ? <><strong>Update anomaly:</strong> Only order B changed. Order A still shows Bengaluru.</> : 'Both orders store their own copy of Bengaluru. Apply the move to update the latest row.'}</p>
      </div>
      <p className="norm-foot">Illustrative records. A current city is not a historical shipping address; keep the order-time address separately when required.</p>
    </div>
  </section>
}
