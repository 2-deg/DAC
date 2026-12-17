import { useState } from 'react'
import './exhibits.css'
const configs = [
 ['Read the columns the query asks for','CSV row scan','Parquet column projection','Read row text to extract city and net revenue.','Read the city and net revenue column chunks when the engine pushes projection into the scan.'],
 ['Separate payment traffic from analytics','Shared database','Warehouse replica','Checkout writes and long cohort queries compete for database resources.','Replicate records into an analytical store. Transform there without directing cohort queries at checkout.'],
 ['What happens on a retry?','Append again','Idempotent replacement','Run 1: 3 rows. Retry: 6 stored rows with duplicate order IDs (illustrative).','Run 1: 3 rows. Retry: still 3 rows after replacing the same batch. Check ID uniqueness.'],
 ['Limit the scan, not just the result','LIMIT alone','Partition predicate','LIMIT caps returned rows. Do not assume it guarantees scanning fewer bytes.','Filter event_date and name the necessary columns. Check estimated scanned bytes before executing.'],
]
const traces = [
 [['Read every row','Parse city + revenue','Aggregate'],['Select column chunks','Decode typed values','Aggregate']],
 [['Checkout writes','Operational database','Cohort query'],['Operational database','Warehouse replica','Cohort query']],
 [['Load A / B / C','Retry appends A / B / C','Six rows'],['Load A / B / C','Retry replaces batch','Three rows']],
 [['All date partitions','Read candidate rows','Return first N'],['Select date partition','Project needed columns','Return first N']],
]
export function EngineeringExhibits({chapter}:{chapter:number}){
 const [mode,set]=useState(0)
 const [title,a,b,before,after]=configs[chapter-51]
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>ENGINEERING TRACE / C{chapter}</small><h2 id="exhibit-title">{title}</h2><div className="exhibit-choices">{[a,b].map((label,i)=><button key={label} type="button" aria-pressed={mode===i} onClick={()=>set(i)}>{label}</button>)}</div><ol className="engineering-trace" aria-label="Execution path">{traces[chapter-51][mode].map((node,i)=><li key={node}><small>0{i+1}</small><strong>{node}</strong></li>)}</ol><p className="lesson-code" aria-live="polite">{mode?after:before}</p></aside>
}
