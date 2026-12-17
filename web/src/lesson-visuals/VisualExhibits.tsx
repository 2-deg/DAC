import { useState } from 'react'
import './exhibits.css'
const titles=['Compare close values directly','Put the distribution back in the story','Choose a plotting surface for the task','Put evidence beside the recommendation']
export function VisualExhibits({chapter}:{chapter:number}){
 const [mode,set]=useState(0)
 const labels=[['Share labels only','Aligned bars'],['Mean only','Show distribution'],['Board PDF','SKU exploration'],['Unlabeled claim','Evidence-first caption']][chapter-32]
 return <aside className="lesson-exhibit" aria-labelledby="exhibit-title"><small>VISUAL COMMUNICATION / C{chapter}</small><h2 id="exhibit-title">{titles[chapter-32]}</h2><div className="exhibit-choices">{labels.map((l,i)=><button key={l} type="button" aria-pressed={mode===i} onClick={()=>set(i)}>{l}</button>)}</div>
 {chapter===32&&<ol className="exhibit-growth">{[['Hyderabad',11.2],['Pune',10.8]].map(([name,value])=><li key={name}>{!!mode&&<span style={{width:`${Number(value)*4}%`}}/>}{name} {value}%</li>)}</ol>}
 {chapter===33&&(mode?<figure><img src="/assets/fig2_b2c_order_distribution.png" alt="B2C order value distribution with a long right tail; mean ₹594 exceeds median ₹531"/><figcaption>Lesson research figure: distributions expose shape that the mean alone hides.</figcaption></figure>:<p><strong>₹594 mean</strong>. One number does not show the shape or the median.</p>)}
 {chapter===34&&<><pre className="lesson-code">{mode?'fig = px.scatter(skus, x="price", y="revenue", hover_name="sku")':'fig, ax = plt.subplots(layout="constrained")\nax.set_title("Revenue by SKU")\nfig.savefig("board.png", dpi=300)'}</pre><p>{mode?'Interactive viewers can inspect individual points. Include accessible labels and a tabular alternative.':'A constrained layout helps keep titles and labels within the static figure.'}</p></>}
 {chapter===35&&<p aria-live="polite">{mode?'Treat the pilot result as provisional (n = 9). Directly label both series and show uncertainty before recommending rollout.':'Pilot looks better. The audience cannot tell which series is which or how much evidence supports the claim.'}</p>}
 </aside>
}
