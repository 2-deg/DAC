import { useState } from 'react'
import { Link } from 'react-router-dom'
import './ledger.css'

export default function DecisionLedger() {
  const [eligible, setEligible] = useState(false)
  const total = eligible ? 75 : 120
  return <div className="ledger">
    <nav aria-label="Decision Ledger"><Link to="/concept">← Editions</Link><span>THE DAU FIELD JOURNAL</span><Link to="/curriculum">Read the curriculum ↗</Link></nav>
    <header className="ledger-hero">
      <div className="ledger-heading"><span>VOL. 01 / INQUIRY</span><h1>The story<br/>in the <em>numbers.</em></h1><p>An analyst’s field journal. This issue: the denominator that changed the checkout story.</p><a href="#ledger-exhibit">Open the case file ↓</a></div>
      <figure><svg viewBox="0 0 490 405" role="img" aria-label="A cutaway of a paper receipt feeding into three sorting rollers">
        <defs><pattern id="ledger-stripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v9" stroke="#1d2019" strokeWidth="2"/></pattern></defs>
        <rect x="0" y="0" width="490" height="405" fill="#e4ae46"/><circle cx="248" cy="203" r="155" fill="none" stroke="#735723" strokeDasharray="4 5"/>
        <path d="M75 72h173v114l-13 11-12-11-12 11-12-11-12 11-12-11-12 11-12-11-12 11-12-11-12 11-13-11V72Z" fill="#fff8e9" stroke="#1d2019" strokeWidth="2" transform="rotate(-12 160 130)"/>
        <g stroke="#1d2019" strokeWidth="3" transform="rotate(-12 160 130)"><path d="M96 97h95m-95 23h132m-132 23h68m-68 23h122"/></g>
        <path d="M36 270h417l-43 62H78z" fill="url(#ledger-stripe)" stroke="#1d2019" strokeWidth="2"/>
        {[128,244,360].map((x,i)=><g key={x}><circle cx={x} cy="257" r="47" fill={i===1?'#983526':'#fae7b2'} stroke="#1d2019" strokeWidth="3"/><circle cx={x} cy="257" r="31" fill="none" stroke={i===1?'#fff8e9':'#1d2019'} strokeDasharray="3 4"/><text x={x} y="263" textAnchor="middle" fontFamily="monospace" fontSize="15" fill={i===1?'#fff8e9':'#1d2019'}>0{i+1}</text></g>)}
        <path d="M303 107h87v67h-87z" fill="#983526" stroke="#1d2019" strokeWidth="2" transform="rotate(10 346 140)"/><path d="m323 149 15-19 14 12 19-26" fill="none" stroke="#fff8e9" strokeWidth="3"/>
        <text x="38" y="373" fill="#1d2019" fontFamily="monospace" fontSize="12" letterSpacing="2">RAW → SORT → INTERPRET</text>
      </svg><figcaption>Plate I. The anatomy of a denominator.</figcaption></figure>
    </header>
    <section id="ledger-exhibit" className="ledger-exhibit"><header><span>EXHIBIT 01 / ILLUSTRATIVE DATA</span><h2>Who counts?</h2><p>Thirty orders went through. Should sessions that never saw the checkout be counted when judging checkout completion?</p></header><div className="ledger-math"><label><input type="checkbox" checked={eligible} onChange={e => setEligible(e.target.checked)}/> Count only checkout starts</label><div className="ledger-result" aria-live="polite"><strong>{30 / total * 100}%</strong><span>30 orders / {total} {eligible ? 'checkout starts' : 'all sessions'}</span></div><p>{eligible ? 'This measures checkout completion. Use it to investigate friction after checkout starts.' : 'This measures session-to-order conversion. Use it to investigate the whole shopping journey.'}</p><Link to="/lesson/L03_C03">Study denominator traps ↗</Link></div></section>
  </div>
}
