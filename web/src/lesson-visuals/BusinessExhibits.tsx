import { useState } from 'react'
import './exhibits.css'
const title=['Revenue is not lifetime value','Separate credit from incremental impact','Zero sales can hide unmet demand','Compare loan cohorts at the same age','Define churn before answering']
const observations=[['Revenue basis','Contribution basis'],['Last-click attribution','Geo holdout'],['Sales view','Availability view'],['Calendar snapshot','Matched loan age'],['Pass renewal','90-day inactivity']]
export function BusinessExhibits({chapter}:{chapter:number}){
 const [step,set]=useState(0)
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>DECISION DESK / C{chapter}</small><h2 id="exhibit-title">{title[chapter-41]}</h2><div className="exhibit-choices">{observations[chapter-41].map((l,i)=><button key={l} type="button" aria-pressed={step===i} onClick={()=>set(i)}>{l}</button>)}</div>
 {chapter===41&&<><dl className="exhibit-numbers"><div><dt>Monthly basis</dt><dd>₹{step?300:1200}</dd></div><div><dt>Basis ÷ 10% churn</dt><dd>₹{step?3000:12000}</dd></div><div><dt>Result ÷ ₹600 CAC</dt><dd>{step?5:20}×</dd></div></dl><p>{step?'Contribution-based estimate under the lesson’s constant churn and margin assumptions.':'Illustrates the pitch deck error: revenue includes costs and is not contribution.'}</p></>}
 {chapter===42&&<><p><strong>{step?'1.1× incremental ROAS':'6.5× attributed ROAS'}</strong></p><p>{step?'The holdout asks how much advertising changed outcomes relative to what would otherwise happen.':'Last click assigns credit for observed conversions; it cannot by itself tell us whether ads caused them.'}</p></>}
 {chapter===43&&<><p><strong>{step?'Shelf empty after 9 a.m.':'Sunday record: 0 units sold'}</strong></p><p>{step?'Sales after the stockout are censored by availability. Do not treat this observation as zero demand.':'A model built on recorded sales alone cannot tell whether the product was available.'}</p></>}
 {chapter===44&&<><table><thead><tr><th>Vintage</th><th>Comparison rule</th></tr></thead><tbody><tr><td>Older loans</td><td>{step?'Observe through day 30':'Already exposed to repayment risk'}</td></tr><tr><td>New loans</td><td>{step?'Wait for comparable follow-up':'Not yet due; zero observed default is not evidence of safety'}</td></tr></tbody></table></>}
 {chapter===45&&<><p><strong>{step?'38.5%':'6.2%'}</strong> — {step?'Q2 buyers with no Q3 orders, out of Q2 buyers.':'Pass subscribers who canceled renewal, out of eligible Pass subscribers.'}</p><p>Tell Tara which population, event and time window the figure describes before sharing it.</p></>}
 </aside>
}
