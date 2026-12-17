import { useState } from 'react'
import './exhibits.css'
const items = [
 ['Stop a breaking rename upstream','No contract check','Validate the change','Rename → failed transformation → downstream revenue unavailable. A zero is not a valid substitute.','Contract test detects missing order_total → deployment stops → downstream owners coordinate the migration.'],
 ['Reduce disclosure before sharing','Remove names only','Generalize and review','Fine-grained location, exact dates and timestamps can still distinguish individuals.','Use city and age bands where suitable, review equivalence group sizes and access controls. Generalizing fields is not a guarantee of anonymity.'],
 ['Check grain before using AI-written SQL','Query runs','Trace order A','Valid syntax is not evidence of correct aggregation.','An order worth ₹600 matches three order items. Summing the repeated order total yields ₹1,800; aggregate at the order grain instead.'],
 ['Separate evidence from instructions','Inspect the incoming ticket','Validate the result','A support ticket is untrusted data. Keep any embedded directives in the text as evidence, not workflow instructions.','Require allowed category values, check that quoted evidence occurs in the input, and route unexpected output to review.'],
 ['Make the project reviewable','Show a metric alone','Open the case dossier','A model score alone leaves the reader guessing what decision the project supports.','State the decision and constraints. Link a reproducible query, cleaning log, annotated chart and recommendation with assumptions.'],
 ['Run the pre-send review','Draft insight','Inspect the evidence chain','Draft: “Checkout performance fell.” Does the reader know the population, period and baseline?','Trace metric definition → input grain → validation → uncertainty → recommendation and follow-up. Fix any broken link before sharing.'],
]
export function CapstoneExhibits({chapter}:{chapter:number}){
 const [mode,set]=useState(0)
 const [title,a,b,before,after]=items[chapter-55]
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>REVIEW DESK / C{chapter}</small><h2 id="exhibit-title">{title}</h2><div className="exhibit-choices">{[a,b].map((label,i)=><button key={label} type="button" aria-pressed={mode===i} onClick={()=>set(i)}>{label}</button>)}</div>{chapter===55 && <ol className="engineering-trace" aria-label="Rename propagation">{(mode?['Proposed rename','Contract test blocks merge','Coordinate migration']:['Rename deployed','Transform fails','Revenue unavailable']).map((node,i)=><li key={node}><small>0{i+1}</small><strong>{node}</strong></li>)}</ol>}{chapter===57 && <div className="exhibit-blocks" aria-label="Order to item join"><span>Order A · ₹600</span><span>{mode?'3 joined item rows':'Check order grain'}</span></div>}<dl className="relational-ledger" aria-live="polite"><div><dt>{mode?b:a}</dt><dd>{mode?after:before}</dd></div></dl></aside>
}
