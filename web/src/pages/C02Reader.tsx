import { useState } from 'react'
import { SceneChoices, SceneReadout } from '../learning/VisualPrimitives'
import SignalLesson, { SceneDisclosure, type ReaderDesign } from './SignalLesson'
import type { LessonRecord } from './LessonStudioPage'
import './c02-reader.css'

const groups = [
  {label:'Target', count:10, description:'All customers across India. This is who Tara’s question is about.'},
  {label:'Frame', count:6, description:'Completed iOS orders during the promotion. Excluded Android checkout abandoners never enter this frame.'},
  {label:'Sample', count:4, description:'The records Mira actually analyzes. ₹1,120 describes her selected records, not necessarily all customers.'},
]
function Coverage() {
 const [selected,choose]=useState(0)
 return <section className="coverage" id="coverage" tabIndex={-1} aria-labelledby="coverage-title"><small>BAZAARPULSE / SAMPLING AUDIT</small><h2 id="coverage-title">Who didn’t make it into the export?</h2>
 <SceneChoices label="Sampling layers" choices={groups.map((g,i)=>({label:g.label,value:i}))} value={selected} change={choose}/>
 <div className="coverage-dots" aria-hidden="true">{Array.from({length:10},(_,i)=><i key={i} data-status={i<groups[selected].count?'seen':i>=6?'outside':'missing'}/>)}</div>
 <SceneReadout label={groups[selected].label.toUpperCase()}>{groups[selected].description} The dots are illustrative, not measured counts.</SceneReadout></section>
}
function Nps() {
 const [full,change]=useState(0)
 const nps=full ? .6*42+.4*(-18) : 42
 return <div><SceneChoices label="NPS scope" choices={[{label:'Popup only',value:0},{label:'Entire user base',value:1}]} value={full} change={change}/><div className="coverage-mix"><span>60% · +42</span><span data-included={!!full}>40% · −18</span></div><SceneReadout label={`NPS +${nps}`}>{full?'0.60 × 42 + 0.40 × (−18) = +18. The popup’s +42 overstates this by 24 points.':'Only high-engagement users saw the popup. Repeating it for more users in that same frame does not recover the missing group.'}</SceneReadout></div>
}
const pipeline=[['Capture','The shopper attempts checkout; record the attempt even if payment fails.'],['Ingest','Collect checkout events and retain their source timestamps.'],['Store','Persist event records; document whether guest attempts are included.'],['Transform','Deduplicate retries and preserve unsuccessful attempts when measuring abandonment.'],['Consume','Compare the dashboard denominator with the population Tara asked about.'],['Archive/delete','Apply the retention policy and document where history is no longer available.']]
function Pipeline(){const [stage,setStage]=useState(0);return <div><SceneChoices label="Lifecycle stages" choices={pipeline.map(([label],value)=>({label,value}))} value={stage} change={setStage}/><SceneReadout label={`${stage+1} / 6 · ${pipeline[stage][0]}`}>{pipeline[stage][1]}</SceneReadout></div>}
const checks=[['Completeness','3 of 3 cities populated → 100%.'],['Accuracy','Only 1 of 3 cities matches the verified delivery address → 33⅓%.'],['Consistency','Compare recorded cities across warehouse and dispatch logs. Matching defaults can still be wrong.'],['Timeliness','Measure the gap between checkout and warehouse availability.'],['Uniqueness','Check that retry events were not mistaken for separate orders.'],['Validity','Check domain rules. “Mumbai” is a valid city even when it is the wrong one.']]
function Audit(){const [check,change]=useState(0);return <div><p>Illustrative audit: all three rows say Mumbai after defaulting missing cities; only one actually shipped there.</p><SceneChoices label="Quality tests" choices={checks.map(([label],value)=>({label,value}))} value={check} change={change}/><SceneReadout label={checks[check][0]}>{checks[check][1]}</SceneReadout></div>}
const design:ReaderDesign={deck:'Check who can appear in the data before trusting the answer.',guide:<>Mira Nair and Dev Sharma trace a plausible average back to the customers it left out.</>,labLabel:'Math lab',labPath:'/studios?tab=math-stats',exhibitId:'coverage',exhibitLabel:'Sampling audit',exhibit:<Coverage/>,sectionLabels:['Learning outcomes','The missing shoppers','Why coverage matters','Sampling & quality definitions','Measure coverage bias','When to audit','Quality traps','Analogy & its limits','The sampling funnel','Practice & solutions','Revision & references'],afterSection:i=>i===3?<SceneDisclosure label="Follow a checkout record"><Pipeline/></SceneDisclosure>:i===4?<SceneDisclosure label="Compare popup and population NPS"><Nps/></SceneDisclosure>:i===6?<SceneDisclosure label="Audit a defaulted city column"><Audit/></SceneDisclosure>:null}
export default function C02Reader({lesson}:{lesson:LessonRecord}){return <SignalLesson lesson={lesson} design={design}/>}
