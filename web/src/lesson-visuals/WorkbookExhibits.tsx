import { useState } from 'react'
import './exhibits.css'

const titles = ['Drag the formula without moving the fee', 'Decide which orders count', 'Match the SKU, not the position', 'Watch the array spill', 'Turn month headers into rows']
const sample = [{id:'A',city:'Mumbai',status:'Delivered',rev:840},{id:'B',city:'Pune',status:'Delivered',rev:1200},{id:'C',city:'Mumbai',status:'Cancelled',rev:1500},{id:'D',city:'Mumbai',status:'Delivered',rev:960}]
const catalog = [{sku:'SKU-103',price:420},{sku:'SKU-101',price:160},{sku:'SKU-104',price:800}]
export function WorkbookExhibits({chapter}:{chapter:number}) {
 const [mode,setMode]=useState(0)
 const [amount,setAmount]=useState(1000)
 const city=mode?'Pune':'Mumbai'
 const rows=sample.filter(r=>r.city===city&&r.status==='Delivered')
 const lookup=catalog.find(r=>r.sku===['SKU-101','SKU-104','SKU-999'][mode])
 const toggle=(labels:string[])=><div className="exhibit-choices">{labels.map((label,i)=><button key={label} type="button" aria-pressed={mode===i} onClick={()=>setMode(i)}>{label}</button>)}</div>
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>WORKBOOK EXHIBIT / C{chapter} · ILLUSTRATIVE VALUES</small><h2 id="exhibit-title">{titles[chapter-12]}</h2>
 {chapter===12&&<>{toggle(['Relative reference','Lock the fee'])}<p>Fill three rows from <code>{mode?'=C2*$F$1':'=C2*F1'}</code>. F1 holds 12%; F2 is empty and F3 contains text.</p><table><thead><tr><th>Row</th><th>Copied formula</th><th>Fee on ₹840</th></tr></thead><tbody>{[2,3,4].map((r,i)=><tr key={r}><td>{r}</td><td><code>{`=C${r}*${mode?'$F$1':`F${i+1}`}`}</code></td><td>{mode||i===0?'₹100.80':i===1?'₹0':'#VALUE!'}</td></tr>)}</tbody></table></>}
 {chapter===13&&<>{toggle(['Mumbai','Pune'])}<table><thead><tr><th>Order</th><th>City</th><th>Status</th><th>Included</th></tr></thead><tbody>{sample.map(r=><tr key={r.id}><td>{r.id}</td><td>{r.city}</td><td>{r.status}</td><td>{rows.includes(r)?'Yes':'No'}</td></tr>)}</tbody></table><p aria-live="polite">{city}: COUNTIFS = {rows.length}; SUMIFS = ₹{rows.reduce((sum,r)=>sum+r.rev,0)}.</p></>}
 {chapter===14&&<>{toggle(['SKU-101','SKU-104','SKU-999'])}<ol className="workbook-skus">{catalog.map(row=><li key={row.sku} data-match={lookup===row}>{row.sku} → ₹{row.price}</li>)}</ol><p aria-live="polite">Exact match: {lookup?`₹${lookup.price}`:'Not found'}. Row order does not change this result. Use FALSE with VLOOKUP when exact matching is required.</p></>}
 {chapter===15&&<><label>Minimum delivered Mumbai revenue: ₹{amount}<input type="range" min="0" max="1200" step="20" value={amount} onChange={e=>setAmount(Number(e.target.value))}/></label><ol className="workbook-skus">{sample.filter(r=>r.city==='Mumbai'&&r.status==='Delivered'&&r.rev>=amount).sort((a,b)=>b.rev-a.rev).map(r=><li key={r.id}>{r.id} → ₹{r.rev}</li>)}</ol><p>FILTER selects qualifying records. SORT ranks revenue highest first. {amount>960?'No rows meet this threshold.':'The result spills into as many rows as it needs.'}</p></>}
 {chapter===16&&<>{toggle(['Wide source','Unpivot months'])}<table><thead><tr>{(mode?['City','Month','Orders']:['City','Jan','Feb']).map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{(mode?[['Mumbai','Jan',140],['Mumbai','Feb',160],['Pune','Jan',80],['Pune','Feb',95]]:[['Mumbai',140,160],['Pune',80,95]]).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table><p>Unpivot changes the grain from one row per city to one row per city-month. The total is still 475 orders.</p></>}
 </aside>
}
