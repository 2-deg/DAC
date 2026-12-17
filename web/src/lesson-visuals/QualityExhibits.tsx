import { useState } from 'react'
import './exhibits.css'
const titles=['Ask who did not rate','Repair identity before aggregating','Inspect flagged orders before deleting','Follow the dip through the evidence']
const investigation=[['Check coverage','No missing dates were found. Keep investigating: a complete date column does not rule out missing transactions.'],['Segment the drop','The decline is isolated to Bengaluru Android orders. Checking one overall curve would hide this concentration.'],['Align the timestamps','The decline overlaps the six-hour UPI outage on August 19. Treat the overlap as evidence to follow up, not causal proof.']]
export function QualityExhibits({chapter}:{chapter:number}){
 const [step,set]=useState(0)
 const labels=[['Keep missing visible','Fill all with 4.4'],['Raw labels','Standardize'],['Drop flagged rows','Inspect and keep'],investigation.map(([l])=>l)][chapter-28]
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>QUALITY EXHIBIT / C{chapter}</small><h2 id="exhibit-title">{titles[chapter-28]}</h2><div className="exhibit-choices">{labels.map((l,i)=><button key={l} type="button" aria-pressed={step===i} onClick={()=>set(i)}>{l}</button>)}</div>
 {chapter===28&&<><dl className="relational-ledger"><div><dt>Missing values in the source</dt><dd>85</dd></div><div><dt>Missing values visible to the analyst</dt><dd>{step?0:85}</dd></div></dl><p>{step?'A filled-in value is not a customer rating. This hides the link between response and delivery time.':'Compare delivery times for respondents and nonrespondents before deciding how to handle missing values.'}</p></>}
 {chapter===29&&<><table><thead><tr><th>Field</th><th>Values visible</th></tr></thead><tbody><tr><td>City</td><td>{step?'Mumbai':'Bombay · “ mumbai ” · Mumbai'}</td></tr><tr><td>Date</td><td>{step?'2026-08-15':'15/08/2026 · 2026-08-15'}</td></tr><tr><td>Retry duplicates</td><td>{step?'Remove 12 retry rows after checking order identity':'12 extra rows'}</td></tr></tbody></table><p>Normalizing a city or date is separate from deciding whether two rows represent the same order.</p></>}
 {chapter===30&&<><dl className="relational-ledger"><div><dt>BP-10100</dt><dd>₹48,500 · {step?'verified paid order':'excluded automatically'}</dd></div><div><dt>BP-10350</dt><dd>₹52,400 · {step?'verified paid order':'excluded automatically'}</dd></div></dl><p aria-live="polite">Revenue from these orders present in the analysis: <strong>{step?'₹100,900':'₹0'}</strong>. A statistical flag is a prompt for review, not evidence of invalidity.</p></>}
 {chapter===31&&<><ol className="relational-tree">{investigation.slice(0,step+1).map(([label,detail])=><li key={label}><strong>{label}:</strong> {detail}</li>)}</ol></>}
 </aside>
}
