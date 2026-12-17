import { useState } from 'react'
import { Link } from 'react-router-dom'
import './universe.css'

const cohorts = [{name:'Mobile',sessions:120,starts:75,orders:30},{name:'Desktop',sessions:80,starts:60,orders:24}]
const chapters = ['Discover','Understand','Experiment']
const stages = ['Raw events','Session rows','Evidence','Decision']

export default function UnifiedUniverse({ landing = false }: { landing?: boolean }) {
  const [stage,setStage] = useState(0)
  const [checkout,setCheckout] = useState(false)
  const [cohort,setCohort] = useState(0)
  const [threshold,setThreshold] = useState(50)
  const d = cohorts[cohort]
  const denominator = checkout ? d.starts : d.sessions
  const rate = Math.round(d.orders / denominator * 100)
  return <div className="uni">
    {!landing && <nav aria-label="Universe chapters"><Link to="/concept">◉ DAU <span>/ FIELD LAB</span></Link><div>{chapters.map((chapter,i)=><a key={chapter} href={`#uni-${i}`}>{chapter}</a>)}</div></nav>}
    <section className="uni-discovery" id="uni-0">
      <div className="uni-lead"><small>01 / DISCOVERY · CHECKOUT SIGNALS</small><h1>From noise<br/> to <em>evidence.</em></h1><p>One checkout question, three ways to investigate it.</p>{landing && <Link className="uni-entry" to="/curriculum">Explore the knowledge atlas ↗</Link>}</div>
      <figure className="uni-atlas"><svg viewBox="0 0 680 360" role="img" aria-label={`Illustrative event diagram: ${stages[stage]}`}>
        <defs><pattern id="uni-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#355349" strokeWidth=".65"/></pattern></defs>
        <rect width="680" height="360" fill="url(#uni-grid)"/>{[70,125,170].map(r=><circle key={r} cx="340" cy="180" r={r} fill="none" stroke="#5a7569" strokeDasharray="3 7"/>)}
        <path d={landing ? "M45 180H635M340 10V350M122 250Q225 38 340 180T561 106" : "M45 180H635M340 10V350"} fill="none" stroke="#5a7569"/>
        {Array.from({length:60},(_,i)=>{const angle=i*2.39996;const points=[[340+Math.cos(angle)*(42+i*4),180+Math.sin(angle)*(20+i*2)],[148+i%10*42,90+Math.floor(i/10)*35],[173+Math.floor(i/10)*63+(i%2)*11,280-i%10*(10+Math.floor(i/10)*2)],[340+Math.cos(angle)*(43+i*1.6),180+Math.sin(angle)*(43+i*1.6)]];const [x,y]=points[stage];return <circle key={i} className="uni-point" style={{transform:`translate(${x}px,${y}px)`}} r={i%9===0?4:2.4} fill={i%9===0?'#ffdb8a':'#b9f4c9'}/>})}
        {landing && [122,340,561].map((x,i)=><circle key={x} cx={x} cy={[250,180,106][i]} r="6" fill="#ffdb8a" stroke="#12231d" strokeWidth="2"/>)}
        {stage===3&&<path d="m325 180 12 12 24-28" fill="none" stroke="#ffe9b8" strokeWidth="4"/>}
      </svg><figcaption>FIG. 01 / ILLUSTRATIVE EVENT MAP</figcaption></figure>
      <div className="uni-stages" role="group" aria-label="Inspect pipeline stage">{stages.map((name,i)=><button key={name} type="button" aria-pressed={stage===i} onClick={()=>setStage(i)}><small>0{i+1}</small>{name}</button>)}</div>
      <div className="uni-inspect" aria-live="polite"><strong>{['A click is not a session','One row per session','The denominator changes the result','Evidence guides the next test'][stage]}</strong><p>{['Example event: session S17 · checkout_started. The same session can emit several events.',`${d.sessions} ${d.name.toLowerCase()} sessions, ${d.starts} checkout starts, ${d.orders} orders. Count each session once.`,`${d.orders} orders ÷ ${denominator} ${checkout?'checkout starts':'sessions'} = ${rate}%.`, 'Compare like-for-like cohorts before testing a checkout change. The observed rate alone does not establish cause.'][stage]}</p><a href="#uni-1">Open the case file ↓</a></div>
    </section>
    <section className="uni-ledger" id="uni-1"><header><small>02 / UNDERSTANDING · CASE FILE</small><h2>Who counts?</h2><p>For {d.name.toLowerCase()}, {d.orders} orders came from {d.sessions} sessions. Only {d.starts} reached checkout. Which question are you answering?</p><Link to="/lesson/M01-C03-L03">Read the denominator lesson ↗</Link></header><div className="uni-exhibit"><svg viewBox="0 0 500 100" aria-hidden="true"><path d="M10 50h480" stroke="currentColor" strokeDasharray="4 5"/>{[80,250,420].map((x,i)=><g key={x}><circle cx={x} cy="50" r={36-i*5} fill={i===1?'#ebbd64':'#f8edda'} stroke="currentColor"/><text x={x} y="56" textAnchor="middle" fill="currentColor" fontFamily="monospace" fontSize="16">{[d.sessions,d.starts,d.orders][i]}</text></g>)}</svg><label><input type="checkbox" checked={checkout} onChange={e=>setCheckout(e.target.checked)}/> Count only checkout starts</label><div aria-live="polite"><strong>{rate}%</strong><span> {checkout?'checkout completion':'session-to-order conversion'}</span></div><a href="#uni-2">Test another cohort ↓</a></div></section>
    <section className="uni-work" id="uni-2"><header><small>03 / EXPERIMENTATION · CHECKOUT BENCH</small><h2>Put the metric<br/>to work.</h2><p>The denominator you chose in the case file travels with you. Switch devices and compare the amount of evidence behind each rate.</p><Link to="/studios">Explore the full studios ↗</Link></header><div className="uni-instrument"><div className="uni-switch" role="group" aria-label="Device cohort">{cohorts.map(({name},i)=><button key={name} type="button" aria-pressed={cohort===i} onClick={()=>setCohort(i)}>{name}</button>)}</div><div className="uni-result" aria-live="polite"><small>{d.name} · {d.orders} / {denominator}</small><strong>{rate}%</strong><p>{denominator>=threshold?'Meets the review threshold.':'Collect more observations.'} A row-count threshold is not a significance test.</p></div><label htmlFor="uni-threshold">Minimum observations <output>{threshold}</output></label><input id="uni-threshold" type="range" min="20" max="140" step="5" value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/><small>CALCULATED LOCALLY FROM SYNTHETIC COUNTS</small></div></section>
    {landing && <section className="uni-outbound" aria-labelledby="uni-continue"><small>FIELD GUIDE / NEXT DESTINATIONS</small><h2 id="uni-continue">Take the next step.</h2><ol>{[['/curriculum','Map your route','Find the lessons that match what you want to do.'],['/workplace','Take a real brief','Investigate a stakeholder question in BazaarPulse Commerce.'],['/assessments','Test your reasoning','Put your analytical choices under pressure.']].map(([to,title,copy],i)=><li key={to}><Link to={to}><small>0{i+1}</small><strong>{title}</strong><span>{copy}</span><b aria-hidden="true">↗</b></Link></li>)}</ol></section>}
  </div>
}
