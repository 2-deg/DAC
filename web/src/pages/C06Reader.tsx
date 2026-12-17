import {lazy,useState} from 'react'
import {SceneChoices,SceneReadout} from '../learning/VisualPrimitives'
import {deliveryTimes,describe} from '../learning/descriptive'
import SignalLesson,{SceneDisclosure,type ReaderDesign} from './SignalLesson'
import type {LessonRecord} from './LessonStudioPage'
import './delivery-stats.css'
const Legacy=lazy(()=>import('../components/VisualConceptExplorers').then(m=>({default:m.ModuleInteractiveExplorer})))
const fixed=(x:number)=>x.toFixed(2)
const x=(minutes:number)=>24+280*minutes/120
function Dispatch(){
 const [times,setTimes]=useState<number[]>([...deliveryTimes]),[trip,setTrip]=useState(9)
 const s=describe(times),bins=Array.from({length:6},(_,i)=>times.filter(t=>Math.min(5,Math.floor(t/20))===i).length)
 const change=(value:number)=>setTimes(old=>old.map((t,i)=>i===trip?value:t))
 const stack=new Map<number,number>();const points=times.map((t,i)=>{const level=stack.get(t)??0;stack.set(t,level+1);return <circle key={i} cx={x(t)} cy={80-level*6} r={i===trip?4:2.6} className={i===trip?'delivery-picked':'delivery-point'}/>})
 const rows=[['Mean',fixed(s.mean),'min'],['Median · P50',fixed(s.median),'min'],['Mode',s.modes.join(', ')||'None',s.modes.length?'min':''],['Sample variance',fixed(s.variance),'min²'],['Sample SD',fixed(s.sd),'min'],['Q1',fixed(s.q1),'min'],['Q3',fixed(s.q3),'min'],['IQR',fixed(s.iqr),'min'],['P90',fixed(s.p90),'min'],['P99',fixed(s.p99),'min']]
 return <section id="dispatch-sample" className="dispatch-sample" tabIndex={-1} aria-labelledby="dispatch-title"><header><small>BAZAARPULSE / DISPATCH SAMPLE</small><h2 id="dispatch-title">Move one delivery. Watch the summaries.</h2><p>Every numbered button is one of the ten authored trips. Edits are simulations, not discarded records.</p></header>
 <SceneChoices label="Select a delivery" choices={times.map((t,i)=>({value:i,label:`${i+1} · ${t} min`}))} value={trip} change={setTrip}/>
 <div className="dispatch-edit"><label>Trip {trip+1}: {times[trip]} minutes<input type="range" min="1" max="120" value={times[trip]} onChange={e=>change(+e.target.value)}/></label><button type="button" className="signal-control" onClick={()=>setTimes([...deliveryTimes])}>Reset sample</button></div>
 <div className="dispatch-board"><svg viewBox="0 0 324 124" role="img" aria-label={`Box plot from Q1 ${fixed(s.q1)} to Q3 ${fixed(s.q3)}. Median ${fixed(s.median)}. Whiskers ${s.whiskers.join(' to ')} minutes. ${times.filter(t=>t<s.low||t>s.high).length} flagged trips.`}>
 <path className="dispatch-axis" d="M24 95H304"/><path className="dispatch-sla" d={`M${x(25)} 14V95`}/><text x={x(25)+4} y="15">25 min SLA</text>
 <path className="dispatch-axis" d={`M${x(s.whiskers[0])} 35v16m0-8H${x(s.whiskers[1])}m0-8v16`}/><rect className="dispatch-box" x={x(s.q1)} y="32" width={Math.max(1,x(s.q3)-x(s.q1))} height="22"/><path className="dispatch-axis" d={`M${x(s.median)} 32v22`}/><path className="dispatch-mean" d={`M${x(s.mean)} 57l4 4-4 4-4-4Z`}/>{points}
 {[0,30,60,90,120].map(v=><text key={v} x={x(v)} y="113" textAnchor="middle">{v}</text>)}</svg>
 <p>Box: middle 50% · Diamond: mean · Dots: trips</p></div>
 <div className="dispatch-bins" aria-label="Histogram of delivery times">{bins.map((n,i)=><div key={i}><strong>{n}</strong><i aria-hidden="true" style={{height:`${n*4}px`}}/><span>{20*i}–{i===5?120:20*i+19}</span></div>)}</div>
 <dl className="dispatch-stats">{rows.map(([name,value,unit])=><div key={name}><dt>{name}</dt><dd>{value} {unit}</dd></div>)}</dl>
 <SceneReadout label="SLA CHECK">{times.filter(t=>t<25).length} of 10 trips took under 25 minutes. Tukey fences: {fixed(s.low)}–{fixed(s.high)} min; whiskers stop at observed values inside the fences. A flag is a reason to investigate, not to delete a trip.</SceneReadout>
 <p className="dispatch-method">Quartiles and percentiles interpolate at (n − 1)p. With only ten trips, P99 depends heavily on the longest trip.</p></section>
}
const models=[['Bernoulli','One checkout','Outcomes 0 or 1. p is the probability of a conversion.'],['Binomial','Ten checkouts','Count conversions across ten independent checkouts with the same conversion probability.'],['Poisson','Orders per minute','Count arrivals within a fixed interval under a constant event rate and independent increments.'],['Normal','Scale measurement noise','A symmetric continuous model; its spread is set by σ.'],['Exponential','Time until the next order','Under a homogeneous Poisson process, waiting time has mean 1/λ and variance 1/λ².'],['Log-normal','Positive order value','If log(value) is normal with parameters μ and σ, the mean on the original scale is exp(μ + σ²/2); this is not the exponential mean.']]
function Models(){const [model,choose]=useState(0);return <><SceneChoices label="Probability model" choices={models.map(([label],value)=>({label,value}))} value={model} change={choose}/><SceneReadout label={models[model][1]}>{models[model][2]}</SceneReadout></>}
const design:ReaderDesign={deck:'One late delivery can move the average without moving the middle.',guide:'Mira tunes the dispatch readout so a flat tire cannot hide either the typical delivery or the tail.',labLabel:'Math lab',labPath:'/studios?tab=math-stats',exhibitId:'dispatch-sample',exhibitLabel:'Dispatch sample',exhibit:<Dispatch/>,sectionLabels:['Learning outcomes','The flat-tire delivery','Center and shape','Statistics and distribution models','Work the dispatch sample','Choose summaries for the job','Common mistakes','Analogy & its limits','The summary decision','Practice & solutions','Revision & references'],afterSection:i=>i===3?<><SceneDisclosure label="Match a probability model to the job"><Models/></SceneDisclosure><p><strong>Table clarification:</strong> The last row’s mean and variance formulas apply to the exponential model only. For a log-normal variable they are exp(μ + σ²/2) and (exp(σ²) − 1) exp(2μ + σ²).</p></>:i===4?<SceneDisclosure label="Try the original order-value outlier example"><Legacy moduleId="M02" lessonId="M02-C06-L06"/></SceneDisclosure>:null}
export default function C06Reader({lesson}:{lesson:LessonRecord}){return <SignalLesson lesson={lesson} design={design}/>}
