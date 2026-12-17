import { useState } from 'react'
import './exhibits.css'
const titles=['Separate bad records from good ones','Multiply aligned order lines','Make the filtered frame explicit','Catch the duplicate catalog key','Read only what the query needs']
export function PythonExhibits({chapter}:{chapter:number}){
 const [step,set]=useState(0)
 const labels=[['Input logs','Parse logs'],['Inputs','Net revenue'],['Original frame','Filtered copy'],['Unchecked merge','Validate keys'],['Full read','Push filters down']][chapter-23]
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>PYTHON EXHIBIT / C{chapter} · ILLUSTRATIVE DATA</small><h2 id="exhibit-title">{titles[chapter-23]}</h2><div className="exhibit-choices">{labels.map((l,i)=><button key={l} type="button" aria-pressed={step===i} onClick={()=>set(i)}>{l}</button>)}</div>
 {chapter===23&&<><pre className="lesson-code">{step?'orders.csv: A12,Delivered\nquarantine: partner-b.json (invalid JSON)':'partner-a.json: {"id":"A12","status":"Delivered"}\npartner-b.json: {"id":'}</pre><p>Catch the parse error per file so a malformed log does not erase successful imports.</p></>}
 {chapter===24&&<><table><thead><tr><th>Line</th><th>Quantity</th><th>Price</th><th>{step?'Net':'Discount'}</th></tr></thead><tbody>{[[2,100,.1],[3,60,.25],[1,90,0]].map(([q,p,d],i)=><tr key={i}><td>{i+1}</td><td>{q}</td><td>₹{p}</td><td>{step?`₹${q*p*(1-d)}`:`${d*100}%`}</td></tr>)}</tbody></table><p>Elementwise multiplication aligns values by position in these arrays. It does not perform a key-based join.</p></>}
 {chapter===25&&<><pre className="lesson-code">{step?'deliv = orders.loc[orders.status.eq("Delivered")].copy()\ndeliv["net"] = deliv["qty"] * 600':'orders\nA   Delivered   2\nB   Cancelled   1'}</pre><p>{step?'A → ₹1,200 in the derived frame. The original orders frame is not edited.':'The status filter will select A, not B.'}</p></>}
 {chapter===26&&<><dl className="relational-ledger"><div><dt>Orders</dt><dd>A → SKU-101</dd></div><div><dt>Catalog</dt><dd>SKU-101 → ₹600; SKU-101 → ₹600</dd></div><div><dt>Output</dt><dd>{step?'many_to_one validation rejects the duplicate right-hand key.':'Two joined rows for A; summing the price yields ₹1,200 instead of ₹600.'}</dd></div></dl></>}
 {chapter===27&&<><div className="exhibit-blocks"><span>Read Parquet</span><span>{step?'Select event, city, time':'Read all columns'}</span></div><p>{step?'Push column selection and eligible filters into the scan. The engine may skip row groups using metadata.':'Materializing the entire file can exceed memory even when the answer needs only a few columns.'}</p></>}
 </aside>
}
