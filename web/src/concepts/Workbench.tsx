import { useState } from 'react'
import { Link } from 'react-router-dom'
import './workbench.css'

const inputs = [{name:'Mobile', orders:18, sessions:90}, {name:'Desktop',orders:24,sessions:80}, {name:'Tablet',orders:3,sessions:10}]
const layers = ['Dataset','SQL','Statistics','Decision']

export default function Workbench() {
  const [input,setInput] = useState(0)
  const [layer,setLayer] = useState(2)
  const [minimum,setMinimum] = useState(50)
  const data = inputs[input]
  const rate = data.orders / data.sessions
  const percent = Math.round(rate * 100)
  const enough = data.sessions >= minimum
  return <div className="bench">
    <nav aria-label="Workbench"><Link to="/concept">⌘ DAU / WORKBENCH</Link><Link to="/studios">Enter the studios ↗</Link></nav>
    <header className="bench-header"><span>EXPERIMENT 001 / SYNTHETIC DATA</span><h1>Build a signal<span>.</span></h1><p>Switch the cohort. Follow the result through the circuit.</p></header>
    <section className="bench-board" aria-label="Checkout analytics circuit">
      <div className="bench-sources" role="group" aria-label="Device cohort"><span>IN / SESSION STREAM</span>{inputs.map(({name},i)=><button key={name} type="button" aria-pressed={input===i} onClick={()=>setInput(i)}><span>{String(i+1).padStart(2,'0')}</span>{name}<b aria-hidden="true">●</b></button>)}</div>
      <div className="bench-circuit">
        <div className="bench-layers" role="group" aria-label="Inspect analytical stage">{layers.map((name,i)=><button key={name} type="button" aria-pressed={layer===i} onClick={()=>setLayer(i)}><span>{['▤','⟐','◒','↗'][i]}</span>{name}</button>)}</div>
        <div className="bench-instrument" aria-live="polite" aria-atomic="true"><div className="bench-readout" key={`${input}-${layer}`}>
          {layer===0 ? <><span>RAW COUNTS / {data.name}</span><strong>{data.sessions}</strong><p>sessions, of which {data.orders} became orders.</p></> : layer===1 ? <><span>QUERY SKETCH / NOT EXECUTED</span><pre>{`SELECT AVG(converted)\nFROM sessions\nWHERE device = '${data.name}';`}</pre><p>One row per session; converted is 0 or 1.</p></> : layer===2 ? <><span>OBSERVED CONVERSION / {data.name}</span><strong>{percent}%</strong><div className="bench-meter" aria-hidden="true"><i style={{width:`${percent}%`}}/></div><p>{data.orders} orders out of {data.sessions} sessions. Equal rates don’t imply equally strong evidence.</p></> : <><span>DECISION RULE / ILLUSTRATIVE</span><strong className="bench-verdict">{enough ? 'Review the cohort' : 'Collect more data'}</strong><p>{data.sessions} sessions against a minimum of {minimum}. Clearing this threshold does not establish causation or statistical significance.</p></>}
        </div></div>
      </div>
      <div className="bench-settings"><label htmlFor="bench-min">Minimum sample <output htmlFor="bench-min">{minimum}</output></label><input id="bench-min" type="range" min="10" max="100" step="5" value={minimum} onChange={e => {setMinimum(Number(e.target.value));setLayer(3)}}/><div><span>10</span><span>100 sessions</span></div><Link to="/studios?tab=sql">Open SQL lab ↗</Link></div>
    </section>
  </div>
}
