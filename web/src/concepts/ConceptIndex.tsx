import { Link } from 'react-router-dom'
import './concept-index.css'

const concepts = [
  ['unified','Unified Analytical Universe','Follow one checkout investigation from the Signal Atlas through the Decision Ledger to the Workbench.'],
  ['a','Signal Atlas','A cinematic particle atlas that turns checkout noise into a series of analytical decisions.'],
  ['b','Decision Ledger','An illustrated field journal with an interactive inquiry into who counts.'],
  ['c','Workbench','A hands-on circuit for tracing a metric from sessions to a decision.'],
]
export default function ConceptIndex() {
  return <div className="concept-index"><nav aria-label="Preview"><Link to="/">← Current DAU homepage</Link><span>DESIGN REVIEW / V2</span></nav><header><h1>Three ways<br/>into the data.</h1><p>Compare the prototypes by trying each interaction, not just by looking at the opening screen.</p></header><ol>{concepts.map(([id,name,desc])=><li key={id}><Link to={`/concept/${id}`}><span>{id === 'unified' ? 'V2' : id.toUpperCase()} /</span><div><h2>{name}</h2><p>{desc}</p></div><span aria-hidden="true">↗</span></Link></li>)}</ol></div>
}
