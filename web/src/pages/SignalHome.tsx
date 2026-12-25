import { useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { REQUIRE_AUTH_FOR_CONTENT } from '../config/access'
import './signal-home.css'

const fields = [
  ['Mathematics', 'Build the language of change, from ratios to vectors.', 'M01-C03-L03', '∑', 140, 105],
  ['Statistics', 'Reason about chance, evidence and uncertainty.', 'M02-C07-L07', 'σ', 390, 89],
  ['Spreadsheets', 'Turn everyday tables into auditable models.', 'M03-C13-L13', '▦', 83, 240],
  ['SQL', 'Ask precise questions of relational data.', 'M04-C17-L17', '⌘', 446, 223],
  ['Python', 'Transform datasets with reproducible code.', 'M05-C23-L23', '{ }', 128, 364],
  ['Data engineering', 'Build pipelines you can run, trust and repeat.', 'M11-C53-L53', '⎇', 391, 363],
  ['Visualization', 'Make the right pattern perceptible.', 'M07-C32-L32', '◩', 249, 424],
  ['Business intelligence', 'Translate metrics into decisions people can act on.', 'M08-C36-L36', '◇', 254, 46],
] as const

const labs = [
  { name:'Math & statistics', id:'math-stats', prompt:'What changes as you draw more samples?', snippet:['sample means', 'n = 30', 'spread narrows'], shape:'M30 195 C104 195 110 189 152 162 S192 46 240 40 S297 137 328 166 S380 195 450 195' },
  { name:'Spreadsheets', id:'spreadsheet', prompt:'How does a single input change the whole model?', snippet:['=SUMIFS(', '  revenue, region, "West"', ')'], shape:'M30 177 H117 V142 H202 V110 H285 V70 H368 V40 H450' },
  { name:'SQL', id:'sql', prompt:'What survives a join between two tables?', snippet:['SELECT city, COUNT(*)', 'FROM orders', 'GROUP BY city;'], shape:'M30 160 H128 L209 85 H280 L365 146 H450 M30 65 H128 L209 139 H280 L365 146' },
  { name:'Python', id:'python', prompt:'How do you turn raw rows into a repeatable analysis?', snippet:['orders.groupby("city")', '      .revenue', '      .sum()'], shape:'M30 181 L105 169 L172 115 L237 131 L315 61 L379 79 L450 39' },
  { name:'Cleaning & EDA', id:'cleaning-eda', prompt:'Which exceptions are errors, and which are signals?', snippet:['profile → inspect', 'validate → document', 'retain with context'], shape:'M30 168 L79 153 L141 163 L201 140 L234 35 L268 136 L315 127 L370 118 L450 104' },
  { name:'Visualization & BI', id:'viz-bi', prompt:'Does the chart answer the question or distort it?', snippet:['metric: conversion', 'grain: one session', 'compare: by cohort'], shape:'M30 188 Q66 160 105 158 T190 127 T275 100 T360 75 T450 38' },
] as const

export function SignalArrow({ direction = 'right' }: { direction?: 'right' | 'down' | 'diagonal' }) {
  const path = direction === 'down' ? 'M12 4v15m-6-6 6 6 6-6' : direction === 'diagonal' ? 'M5 19 19 5M8 5h11v11' : 'M4 12h15m-6-6 6 6-6 6'
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>
}

function SceneLabel({ index, children }: { index: string; children: string }) {
  return <p className="signal-kicker"><span>{index}</span>{children}</p>
}

export default function SignalHome() {
  const { loading: authLoading, session } = useAuth()
  // Learning CTAs: signed-out visitors go to /login first (with a validated
  // ?next= round-trip back to their target and the content-gate message on
  // the login page); signed-in visitors — and the brief auth-loading window,
  // where RequireContent decides without flashing — go straight through.
  const needsSignIn = REQUIRE_AUTH_FOR_CONTENT && !authLoading && !session
  const contentLink = (target: string) =>
    needsSignIn ? `/login?next=${encodeURIComponent(target)}` : target
  const [field, chooseField] = useState(0)
  const [lab, chooseLab] = useState(0)
  const [rate, chooseRate] = useState(false)
  const current = fields[field]
  const laboratory = labs[lab]
  function point(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--shift-x', `${(event.clientX / rect.width - .5) * 24}px`)
    event.currentTarget.style.setProperty('--shift-y', `${((event.clientY - rect.top) / rect.height - .5) * 18}px`)
  }
  return <div className="signal-home">
    <section className="signal-hero" aria-labelledby="signal-title" onPointerMove={point} onPointerLeave={e=>{e.currentTarget.style.removeProperty('--shift-x');e.currentTarget.style.removeProperty('--shift-y')}}>
      <div className="signal-cosmos" aria-hidden="true"><img src="/v3/signal-sculpture.jpg" width="1568" height="784" alt="" fetchPriority="high"/><svg viewBox="0 0 550 460" className="signal-orbit" fill="none"><ellipse cx="277" cy="228" rx="242" ry="141" transform="rotate(-31 277 228)"/><path d="M277 3v22m0 408v24M6 228h22m494 0h22"/><circle cx="277" cy="228" r="187" strokeDasharray="2 9"/></svg></div>
      <div className="signal-wrapper signal-hero-inner">
        <div className="signal-hero-copy">
          <SceneLabel index="01">THE INTERACTIVE LEARNING UNIVERSE</SceneLabel>
          <h1 id="signal-title">Find the<br/><em>signal.</em></h1>
          <p>Learn data analytics by doing it. Connect mathematics, statistics, spreadsheets, SQL, Python, data engineering, visualization, and business intelligence.</p>
          <div className="signal-actions"><Link className="signal-cta" to={contentLink('/curriculum')}>Explore the curriculum <SignalArrow direction="diagonal"/></Link><a className="signal-text-link" href="#connections">See how it connects <SignalArrow direction="down"/></a></div>{needsSignIn && <p className="signal-auth-note" role="note">🔒 Lessons and laboratories require sign-in — you’ll be returned here after signing in.</p>}
        </div>
        <div className="signal-coordinate" aria-hidden="true"><span>✦</span><i/> <div>FIG. 01<br/><strong>SIGNAL FIELD</strong></div></div>
      </div>
      <div className="signal-wrapper signal-hero-footer"><div><span>60</span> INTERACTIVE LESSONS</div><div><span>06</span> LABORATORIES</div><div><span>12</span> CONNECTED MODULES</div><a aria-label="Scroll to knowledge system" href="#connections"><SignalArrow direction="down"/></a></div>
    </section>

    <section className="signal-knowledge" id="connections" aria-labelledby="signal-connections">
      <div className="signal-wrapper signal-knowledge-grid">
        <div className="signal-knowledge-copy"><SceneLabel index="02">THE KNOWLEDGE SYSTEM</SceneLabel>
          <h2 id="signal-connections">Not a checklist.<br/>A <em>constellation.</em></h2>
          <p>Skills don’t live in isolation. Select a discipline to see where it takes you, or map the full route from fundamentals to advanced practice.</p>
          <div className="signal-fields" role="group" aria-label="Choose a discipline">{fields.map(([name], i)=><button key={name} type="button" aria-pressed={i===field} onClick={()=>chooseField(i)}>{name}</button>)}</div>
          <div className="signal-field-detail" aria-live="polite"><p><strong>{current[0]}.</strong> {current[1]}</p><Link className="signal-text-link" to={contentLink(`/lesson/${current[2]}`)}>Open sample lesson <SignalArrow direction="diagonal"/></Link></div>
        </div>
        <div className="signal-network" aria-hidden="true"><svg viewBox="0 0 520 470">
          <defs><radialGradient id="signal-node"><stop stopColor="#f0edff"/><stop offset="1" stopColor="#b2a5f7"/></radialGradient></defs>
          <circle cx="260" cy="240" r="199" className="signal-net-ring"/><circle cx="260" cy="240" r="155" className="signal-net-ring"/><circle cx="260" cy="240" r="104" className="signal-net-ring"/>
          <path d="M0 240h520M260 0v470" className="signal-net-cross"/>
          {fields.map(([name,,,, x, y], i)=><line key={name} className={i===field?'signal-net-active':''} x1="260" y1="240" x2={x} y2={y}/>)}
          <circle cx="260" cy="240" r="51" fill="#262051"/><circle cx="260" cy="240" r="41" fill="none" stroke="#a396ff" strokeDasharray="1 5"/><text x="260" y="250" className="signal-net-core">DAU</text>
          {fields.map(([name,,,glyph,x,y], i)=><g key={name} className={i===field?'signal-net-selected':''}><circle cx={x} cy={y} r="25" fill="url(#signal-node)"/><text x={x} y={y+7}>{glyph}</text></g>)}
        </svg><span>DISCIPLINES / 08</span></div>
      </div>
    </section>

    <section className="signal-laboratories" id="laboratories" aria-labelledby="signal-labs">
      <div className="signal-wrapper"><SceneLabel index="03">THE INTERACTIVE LABORATORIES</SceneLabel>
        <div className="signal-scene-heading"><h2 id="signal-labs">Get your hands<br/>on <em>the data.</em></h2><p>Change the inputs, examine the output, and find out why it changed. Six working environments, not six videos about tools.</p></div>
        <div className="signal-lab-instrument"><div className="signal-lab-selector" role="group" aria-label="Choose a laboratory">{labs.map(({name},i)=><button key={name} type="button" aria-pressed={i===lab} onClick={()=>chooseLab(i)}><span>0{i+1}</span>{name}<SignalArrow/></button>)}</div>
          <div className="signal-lab-stage" aria-live="polite"><div className="signal-instrument-head"><span><i/> ILLUSTRATIVE LAB PREVIEW</span><span>0{lab+1} / 06</span></div>
            <div className="signal-lab-graph" aria-hidden="true"><svg viewBox="0 0 480 220" preserveAspectRatio="none"><defs><linearGradient id="signal-trace"><stop stopColor="#5c7eff"/><stop offset="1" stopColor="#b9f2ff"/></linearGradient></defs><path key={laboratory.id} d={laboratory.shape} pathLength="1" fill="none" stroke="url(#signal-trace)" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg><code>{laboratory.snippet.join('\n')}</code></div>
            <div className="signal-lab-description"><p>{laboratory.prompt}</p><Link className="signal-text-link" to={contentLink(`/studios?tab=${laboratory.id}`)}>Open {laboratory.name} lab <SignalArrow direction="diagonal"/></Link></div>
          </div>
        </div>
      </div>
    </section>

    <section className="signal-case" aria-labelledby="signal-case-title"><div className="signal-wrapper signal-case-grid">
      <div><SceneLabel index="04">THE VIRTUAL WORKPLACE</SceneLabel><h2 id="signal-case-title">Real decisions.<br/><em>Messy data.</em></h2><p>A stakeholder asks which checkout performs better. Before you answer, decide what “better” means. Then take on a case in the virtual analyst workplace.</p><Link className="signal-cta" to={contentLink('/workplace')}>Enter the workplace <SignalArrow direction="diagonal"/></Link></div>
      <figure className="signal-comparison"><figcaption><span>DECISION SIMULATOR</span><strong>Which checkout leads?</strong></figcaption>
        <div className="signal-metric" role="group" aria-label="Comparison metric"><button type="button" aria-pressed={!rate} onClick={()=>chooseRate(false)}>Completed orders</button><button type="button" aria-pressed={rate} onClick={()=>chooseRate(true)}>Conversion rate</button></div>
        <div className="signal-bars" aria-label="Illustrative checkout comparison">{([['A',120,200],['B',90,100]] as const).map(([key,done,total])=><div key={key}><span>Checkout {key}</span><div className="signal-bar-track"><i style={{width:`${rate ? done/total*100 : done/150*100}%`}}/></div><strong>{rate ? `${done/total*100}%` : done}</strong></div>)}</div>
        <p aria-live="polite">{rate ? 'B converts better: 90 of 100 sessions vs. 120 of 200 for A.' : 'A records 30 more orders, but also has twice as many sessions.'}</p><small>Illustrative counts, not production data.</small>
      </figure>
    </div></section>
    <section className="signal-end"><div className="signal-wrapper"><SceneLabel index="05">THE NEXT MOVE</SceneLabel><h2>Start with<br/><em>one question.</em></h2><Link className="signal-cta" to={contentLink('/curriculum')}>Find your starting point <SignalArrow direction="diagonal"/></Link><Link className="signal-text-link" to={contentLink('/portfolio')}>See portfolio projects <SignalArrow/></Link></div></section>
  </div>
}
