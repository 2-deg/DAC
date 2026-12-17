import { useState } from 'react'
import './exhibits.css'
const titles=['Trace a city filter through the model','Change only the denominator context','Compute the ratio after aggregating','Ask for spend per customer, not per line','Change the audience, not the dashboard']
export function BIExhibits({chapter}:{chapter:number}){
 const [mode,set]=useState(0)
 const labels=[['City dimension','Product dimension'],['Keep city filter','Remove city filter from denominator'],['Average row percentages','Divide totals'],['Order-line average','Customer average'],['Mumbai role','Pune role']][chapter-36]
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>SEMANTIC MODEL / C{chapter} · ILLUSTRATIVE VALUES</small><h2 id="exhibit-title">{titles[chapter-36]}</h2><div className="exhibit-choices">{labels.map((l,i)=><button key={l} type="button" aria-pressed={mode===i} onClick={()=>set(i)}>{l}</button>)}</div>
 {chapter===36&&<><div className="exhibit-blocks"><span>{mode?'DimProduct → product_key':'DimCity → city_key'}</span><span>FactOrders</span></div><p>{mode?'A product filter selects matching fact rows.':'A city filter selects matching fact rows.'} The fact grain is unchanged by filtering.</p></>}
 {chapter===37&&<><dl className="exhibit-numbers"><div><dt>Mumbai revenue</dt><dd>₹300</dd></div><div><dt>Denominator</dt><dd>₹{mode?1000:300}</dd></div><div><dt>Share</dt><dd>{mode?30:100}%</dd></div></dl><p>Removing the city filter changes the denominator, not the numerator. Other filters can remain active.</p></>}
 {chapter===38&&<><table><thead><tr><th>Line</th><th>Revenue</th><th>Margin</th></tr></thead><tbody><tr><td>A</td><td>₹100</td><td>₹20</td></tr><tr><td>B</td><td>₹900</td><td>₹90</td></tr></tbody></table><p aria-live="polite">{mode?'₹110 ÷ ₹1,000 = 11%.':'(20% + 10%) ÷ 2 = 15%.'} Overall margin rate uses the ratio of totals.</p></>}
 {chapter===39&&<><p>Customer A: ₹100 + ₹100. Customer B: ₹400.</p><p aria-live="polite">{mode?'(₹200 + ₹400) ÷ 2 customers = ₹300.':'(₹100 + ₹100 + ₹400) ÷ 3 lines = ₹200.'}</p><p>INCLUDE can compute customer-level sales before the view aggregates them.</p></>}
 {chapter===40&&<><pre className="lesson-code">{`Shared KPI definition → role filter → rows for ${mode?'Pune':'Mumbai'}`}</pre><p>This is a diagram, not enforcement. In production the semantic model must enforce row-level security, not merely hide rows in the visual.</p></>}
 </aside>
}
