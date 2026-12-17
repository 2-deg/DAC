import { useState } from 'react'
import { Link } from 'react-router-dom'
import './atlas.css'

const stages = [
  ['Capture', 'Start with the noise', 'Events arrive out of order. Keep the raw record before interpreting what happened.'],
  ['Structure', 'Give each row a meaning', 'Deduplicate events and group them by session so repeated taps don’t inflate the denominator.'],
  ['Interpret', 'Look beyond the average', 'Compare checkout rates by device. Small groups carry more uncertainty.'],
  ['Decide', 'Make the smallest useful bet', 'Test a simpler mobile checkout before funding a full redesign.'],
]
const dots = Array.from({ length: 96 }, (_, i) => i)
function position(i: number, phase: number) {
  const theta = i * 2.39996
  if (phase === 0) return [360 + Math.cos(theta) * (35 + i * 2.8), 220 + Math.sin(theta) * (22 + i * 1.83)]
  if (phase === 1) return [160 + (i % 12) * 36, 103 + Math.floor(i / 12) * 32]
  if (phase === 2) return [142 + Math.floor(i / 12) * 59 + (i % 3) * 8, 335 - (i % 12) * (7 + Math.floor(i / 12) * 1.4)]
  return [360 + Math.cos(theta) * (30 + i * 1.2), 220 + Math.sin(theta) * (30 + i * 1.2)]
}
export default function SignalAtlas() {
  const [phase, setPhase] = useState(0)
  return <div className="atlas" id="atlas-top">
    <nav aria-label="Signal Atlas"><Link to="/concept">◉ &nbsp; DAU / ATLAS</Link><a href="#atlas-field">Field notes ↓</a><Link to="/curriculum">Curriculum ↗</Link></nav>
    <section className="atlas-hero" aria-labelledby="atlas-title">
      <div className="atlas-copy"><small>DATA ANALYTICS UNIVERSE / 01</small><h1 id="atlas-title">Find the<br/><em>signal.</em></h1><p>Follow a checkout event from a noisy clickstream to a decision worth testing.</p></div>
      <figure className="atlas-scope">
        <svg viewBox="0 0 720 440" role="img" aria-label={`Illustrative particle field: ${stages[phase][0]}`}>
          <defs><pattern id="atlas-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#253b37" strokeWidth=".6"/></pattern></defs>
          <rect width="720" height="440" fill="url(#atlas-grid)"/>
          {[75,140,205].map(r => <circle key={r} cx="360" cy="220" r={r} fill="none" stroke="#426257" strokeDasharray={r === 140 ? '3 6' : undefined}/>)}
          <path d="M0 220H720M360 0V440" stroke="#426257" strokeWidth=".8"/>
          {dots.filter(i => i % 5 === 0).map(i => {const [x,y] = position(i, phase); const [u,v] = position(i+1,phase); return <line key={i} x1={x} y1={y} x2={u} y2={v} stroke="#6baa85" opacity=".42"/>})}
          {dots.map(i => { const [x,y] = position(i,phase); return <circle className="atlas-dot" key={i} style={{transform:`translate(${x}px,${y}px)`}} r={i % 9 === 0 ? 4 : 2} fill={i % 9 === 0 ? '#ffe69d' : '#aef5c0'}/> })}
          {phase === 3 && <path d="m344 220 10 10 23-24" stroke="#f4ffec" strokeWidth="4" fill="none"/>}
        </svg><figcaption>FIG. 01 / SYNTHETIC EVENT STREAM <span>0{phase+1} / 04</span></figcaption>
      </figure>
      <div className="atlas-dial" aria-label="Pipeline stages">{stages.map(([name], i) => <button key={name} type="button" onClick={() => setPhase(i)} aria-pressed={phase === i}><span>0{i+1}</span>{name}</button>)}</div>
      <div className="atlas-status" aria-live="polite"><strong>{stages[phase][1]}</strong><p>{stages[phase][2]}</p></div>
    </section>
    <section id="atlas-field" className="atlas-field"><small>FIELD NOTES / THE HUMAN STEP</small><h2>A chart is not a decision.</h2><p>The next step depends on the cost of being wrong. Compare alternatives, choose a reversible test, and decide in advance what would change your mind.</p><Link to="/lesson/L01_C01">Start with the first lesson ↗</Link></section>
  </div>
}
