import {useState} from 'react'
import {DataSnapshot,SceneChoices,SceneReadout} from './VisualPrimitives'
import quality from './c29-quality.json'

export function DuplicateLedger(){
  const [mode,setMode]=useState(0)
  const rule=quality.strategies[mode]
  const [keys,kept,held,removed,total]=rule.counts
  const states:Record<string,string>=rule.states
  return <>
    <h3>Transaction survivorship ledger</h3>
    <p>Illustrative warehouse extract · six received records. W2 is a confirmed retry; W3 is a legitimate second line; W4 and W5 disagree and neither is timestamped.</p>
    <SceneChoices label="Deduplication key and policy" choices={quality.strategies.map(({name},value)=>({label:name,value}))} value={mode} change={setMode}/>
    <DataSnapshot caption="Original payload and reversible decision" columns={['Source','Decision','Order','Line','Customer','INR']} rows={quality.feed.map(row=>[row[0],states[row[0]],...row.slice(1)])} mark={(r,c)=>c===1&&states[quality.feed[r][0]]!=='Retain'}/>
    <SceneReadout label="RECONCILIATION">{keys} input keys · {kept} retained · {held} quarantined · {removed} removed. Received amount ₹375.00 → retained amount ₹{total}. These are received and retained line sums, not booked revenue. {rule.note}</SceneReadout>
    <p>Matching names such as “Asha Rao” and “A. Rao” only creates a candidate entity match. Confirm with a trusted customer reference; do not collapse transaction rows even if the customers resolve to the same entity.</p>
  </>
}
