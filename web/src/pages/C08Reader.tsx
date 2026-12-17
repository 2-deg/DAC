import {lazy,useState} from 'react'
import {SceneChoices,SceneReadout} from '../learning/VisualPrimitives'
import {guarantee} from '../learning/guarantee'
import SignalLesson,{SceneDisclosure,type ReaderDesign} from './SignalLesson'
import type {LessonRecord} from './LessonStudioPage'
import './guarantee-reader.css'
const Legacy=lazy(()=>import('../components/VisualConceptExplorers').then(m=>({default:m.ModuleInteractiveExplorer})))
const money=(v:number)=>`₹${v.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`
const percent=(v:number)=>`${(100*v).toFixed(2)}%`
function GuaranteeDesk(){
 const [p,setP]=useState(10),[fee,setFee]=useState(49),[refund,setRefund]=useState(150),[position,setPosition]=useState<number|null>(null),[run,setRun]=useState(false)
 const model=guarantee(p/100,fee,refund,position===null?'independent':'adjusted',(position??0)/100)
 const observed=[2*fee,2*fee-refund,2*(fee-refund)]
 const sliders=[{label:'Late chance',value:p,min:1,max:99,change:setP,unit:'%'},{label:'Guarantee fee',value:fee,min:0,max:200,change:setFee,unit:'₹'},{label:'Late refund',value:refund,min:1,max:300,change:setRefund,unit:'₹'}]
 return <section id="guarantee-desk" tabIndex={-1} className="guarantee-desk" aria-labelledby="guarantee-title"><header><small>BAZAARPULSE / RISK DESK</small><h2 id="guarantee-title">Price the promise. Stress-test the risk.</h2><p>Mira separates the average contribution from the chance that both deliveries go wrong. These payoffs exclude other costs.</p></header><div className="guarantee-controls">{sliders.map(s=><label key={s.label}>{s.label}: {s.unit==='₹'?`₹${s.value}`:`${s.value}%`}<input type="range" min={s.min} max={s.max} value={s.value} onChange={e=>s.change(+e.target.value)}/></label>)}</div>
 <dl className="guarantee-stats"><div><dt>Expected refund</dt><dd>{money(p/100*refund)}</dd></div><div><dt>Expected contribution</dt><dd>{money(model.mean)}</dd></div><div><dt>Variance per order</dt><dd>{model.variance.toFixed(2)} ₹²</dd></div><div><dt>SD per order</dt><dd>{money(Math.sqrt(model.variance))}</dd></div></dl>
 <h3>Will the delays happen together?</h3><p>Both orders keep the same late probability. Adjust their joint late chance within its feasible range; the corresponding correlation is {model.lowerCorrelation.toFixed(3)} to 1.</p>
 <SceneChoices label="Dependence presets" choices={[{label:'Least overlap',value:0},{label:'Independent',value:1},{label:'Shared delay',value:2}]} value={position===null?1:position===0?0:position===100?2:-1} change={v=>setPosition(v===1?null:v===0?0:100)}/>
 <label>Joint late chance: {percent(model.both)}<input type="range" min="0" max="100" aria-valuetext={`${percent(model.both)} both late; correlation ${model.correlation.toFixed(3)}`} value={position??100*((p/100)**2-model.lo)/(model.hi-model.lo)} onChange={e=>setPosition(+e.target.value)}/></label>
 <svg className="guarantee-mass" viewBox="0 0 330 112" role="img" aria-label="Probability bars for zero, one, and two late deliveries. Exact probabilities follow below."><path d="M15 96H315"/><g>{model.mass.map((v,i)=><rect key={i} x={42+96*i} width="54" height={90*v} y={96-90*v}/>)}</g></svg>
 <ul className="guarantee-outcomes">{observed.map((value,i)=><li key={i}><span>{i} late</span><strong>{percent(model.mass[i])}</strong><span>{money(value)}</span></li>)}</ul>
 <SceneReadout label="TWO-ORDER RISK">Expected contribution <strong>{money(2*model.mean)}</strong> · SD <strong>{money(Math.sqrt(model.pairVariance))}</strong> · Covariance <strong>{model.covariance.toFixed(2)} ₹²</strong> · Correlation <strong>{model.correlation.toFixed(3)}</strong>. Changing dependence changes the spread, not the mean.</SceneReadout>
 <button type="button" className="signal-control" aria-expanded={run} onClick={()=>setRun(!run)}>Compare 1,000 orders</button>{run&&<p>Independent orders: SD <strong>{money(Math.sqrt(1000*model.variance))}</strong>. At the opposite extreme, if every order shares one common late event, SD is <strong>{money(1000*Math.sqrt(model.variance))}</strong>. The pair’s negative correlation does not automatically extend to a thousand orders.</p>}
 </section>
}
const design:ReaderDesign={deck:'An average can price the promise. It cannot describe the risk alone.',guide:'Mira tests the ₹49 on-time guarantee against refunds and clustered delays.',labLabel:'Math lab',labPath:'/studios?tab=math-stats',exhibitId:'guarantee-desk',exhibitLabel:'Guarantee risk desk',exhibit:<GuaranteeDesk/>,sectionLabels:['Learning outcomes','The guarantee','Expected value and spread','Expectation, variance and covariance','Price the guarantee','When dependence matters','Common mistakes','Analogy & its limits','How risks scale','Practice & solutions','Revision & references'],afterSection:i=>i===4?<SceneDisclosure label="Try the original order-value statistics explorer"><Legacy moduleId="M02" lessonId="M02-C08-L08"/></SceneDisclosure>:null}
export default function C08Reader({lesson}:{lesson:LessonRecord}){return <SignalLesson lesson={lesson} design={design}/>}
