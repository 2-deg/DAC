import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import verifiedPrice from './c17-price.json'
import { DataSnapshot, SceneChoices, SceneReadout } from './VisualPrimitives'

const forms = [
  { label:'1NF', title:'Separate the values', detail:'A product list in one cell hides the line-item grain. Give each product on an order its own row.', dependency:'(order_id, product_id) identifies each example row', columns:['order_id','product_id','quantity','product_name','category_id','category_name'], rows:[[1001,101,2,'Almond oil',4,'Pantry'],[1001,102,1,'Coffee',5,'Coffee & tea']] },
  { label:'2NF', title:'Split by the full key', detail:'Quantity depends on the entire example composite key. Product name and category depend only on product_id, so move them to products.', dependency:'product_id → product_name, category_id, category_name', columns:['product_id','product_name','category_id','category_name'], rows:[[101,'Almond oil',4,'Pantry'],[102,'Coffee',5,'Coffee & tea']] },
  { label:'3NF', title:'Follow the dependency chain', detail:'A category name depends on category_id, not directly on product_id. Store it in the category table and keep the reference.', dependency:'product_id → category_id → category_name', columns:['category_id','category_name'], rows:[[4,'Pantry'],[5,'Coffee & tea']] },
] as const

export function NormalFormsField() {
  const [index,setIndex]=useState(0)
  const stage=forms[index]
  return <div className="c17-concept"><p className="c17-eyebrow">NORMAL FORMS / ILLUSTRATIVE SCHEMA</p>
    <SceneChoices label="Normal forms" choices={forms.map((f,i)=>({value:i,label:f.label}))} value={index} change={setIndex}/>
    {index===0&&<p className="c17-before">Before: order <code>1001</code> stores <code>101,102</code> in one product cell.</p>}
    <div className="c17-dependency"><span>{stage.title}</span><code>{stage.dependency}</code></div>
    <div className="learn-trace" key={index}><DataSnapshot caption={['One row per order–product pair','products · one row per product','categories · one row per category'][index]} columns={stage.columns} rows={stage.rows} mark={(_,col)=>col===0}/></div>
    {index>0&&<DataSnapshot caption="order_lines · line facts stay here" columns={['order_id','product_id','quantity']} rows={[[1001,101,2],[1001,102,1]]}/>}
    {index===2&&<DataSnapshot caption="products · reference the category" columns={['product_id','product_name','category_id']} rows={[[101,'Almond oil',4],[102,'Coffee',5]]}/>}
    <SceneReadout label={stage.label}>{stage.detail}</SceneReadout>
    <small>This teaching projection assumes one line per product per order; the real database uses an order-item primary key.</small>
  </div>
}

const anomalies = [
  { name:'Update', flat:'Two orders carry copies of Priya’s city; a partial edit leaves one stale.', related:'Change customers.city once; the join reads that value for both orders.' },
  { name:'Insertion', flat:'A new SKU cannot be represented without filling or inventing order fields.', related:'Insert the product in products before it appears on any order line.' },
  { name:'Deletion', flat:'Deleting a product’s last order line erases the only record of that SKU.', related:'Delete an order line without deleting its parent product record.' },
] as const

function BazaarPortraits() {
  return <svg className="c17-portraits" viewBox="0 0 470 182" role="img" aria-label="Original illustration: Mira holds a case notebook while Dev points at a branching relationship diagram">
    <defs><pattern id="c17-story-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#aabaff" opacity=".28"/></pattern></defs>
    <rect width="470" height="182" fill="url(#c17-story-dots)"/>
    <path d="M211 72h41m-20 0v38m-26 0h52" fill="none" stroke="#a9bdff" strokeWidth="2" strokeDasharray="4 4"/>
    <g stroke="#0e1634" strokeWidth="3" strokeLinejoin="round"><path fill="#716be6" d="M21 168q6-58 65-62h26q48 3 61 62Z"/><path fill="#b56e55" d="M90 86h20v29l-12 9-14-10Z"/><path fill="#182042" d="M62 76Q37 14 97 12q45 1 46 52l-8 52-18-11-46 10Z"/><path fill="#d28b6c" d="M73 51q38 6 53-14v38q-5 24-27 30Q79 99 73 75Z"/><path fill="none" strokeLinecap="round" d="M87 71h2m25 0h2m-22 15q6 4 12 0"/><path fill="#ffce87" d="m92 123 52-10 10 43-54 11Z"/><path stroke="#0e1634" d="m106 132 29-6m-27 13 29-6"/>
    <path fill="#5c9be6" d="M297 168q11-53 60-59h31q51 4 66 59Z"/><path fill="#b56e55" d="M365 90h19v30h-19Z"/><path fill="#d79b79" d="M344 48q27-36 58-3l-2 36q-6 28-27 29-25-7-29-33Z"/><path fill="#161d3a" d="M342 64q-16-38 13-45 21-16 48 3 12 11 4 36l-11-16q-22 14-49 10Z"/><path fill="none" d="M345 68h19v12h-19Zm28 0h20v12h-20Zm-9 5h9m-9 19q7 4 13-1"/><path fill="#d79b79" d="m321 144-39-32-22-2-1-7 22-4 15 6 44 29Z"/></g>
    <path d="M17 169h436" stroke="#a5b7ff" strokeOpacity=".65"/>
  </svg>
}

export function WorkplaceScene() {
  const [index,setIndex]=useState(0)
  return <figure className="c17-story"><figcaption><p className="c17-eyebrow">BAZAARPULSE / WORKPLACE SCENE</p><h3>What breaks when facts are copied?</h3></figcaption><BazaarPortraits/>
    <div className="c17-dialogue"><p><strong>Mira</strong> “I can fix this row. What happens to the others?”</p><p><strong>Dev</strong> “Trace which entity owns the fact before writing the update.”</p></div>
    <SceneChoices label="Explore data anomalies" choices={anomalies.map((a,i)=>({value:i,label:a.name}))} value={index} change={setIndex}/>
    <div className="c17-anomaly learn-trace" key={index}><div><strong>Flat export</strong><p>{anomalies[index].flat}</p></div><ArrowRight aria-hidden="true"/><div><strong>Related tables</strong><p>{anomalies[index].related}</p></div></div>
  </figure>
}

export function GrainAndSnapshot() {
  const [warehouse,setWarehouse]=useState(false)
  const [changed,setChanged]=useState(false)
  const {order,product,paid,listPrice}=verifiedPrice
  const price=changed?listPrice+100:listPrice
  return <div className="c17-concept c17-grain"><p className="c17-eyebrow">MODEL DECISION / PURPOSE AND GRAIN</p>
    <SceneChoices label="Choose data workload" choices={[{value:0,label:'OLTP · Record a sale'},{value:1,label:'OLAP · Analyze sales'}]} value={warehouse?1:0} change={i=>setWarehouse(Boolean(i))}/>
    <div className="c17-model-lineup learn-trace" key={String(warehouse)}>{(warehouse?[['dim_date','One row per date'],['fact_order_line','One row per order line'],['dim_product','One row per product']]:[['customers','One row per customer'],['orders','One row per order'],['order_items','One row per order line']]).map(([name,definition],i)=><div key={name} className={warehouse&&i===1?'hub':''}><code>{name}</code><span>{definition}</span></div>)}</div>
    <SceneReadout label={warehouse?'ILLUSTRATIVE STAR SCHEMA':'OPERATIONAL MODEL'}>{warehouse?'The fact table joins to both dimensions. Flatten product and category descriptions into the product dimension for analytical reads; this star is an illustration, not a table set in the operational SQLite file.':'Follow foreign keys from order lines to orders and customers. Each table owns facts at its own grain; frequent writes do not need duplicated descriptions.'}</SceneReadout>
    <div className="c17-price"><div><h3>The price tag can change. The receipt cannot.</h3><p>Order {order}, product {product} · verified source values</p></div><button className="signal-control" type="button" aria-pressed={changed} onClick={()=>setChanged(!changed)}>Simulate list-price increase</button></div>
    <dl className="c17-price-values" aria-live="polite"><div><dt>{changed?'Simulated catalog price':'Catalog price'}</dt><dd>₹{price}</dd></div><div><dt>Stored unit price paid</dt><dd>₹{paid}</dd></div></dl>
  </div>
}
