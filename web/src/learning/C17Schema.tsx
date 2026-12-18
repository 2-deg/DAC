import { useId, useState } from 'react'
import fixture from './c17-fixture.json'
import { DataSnapshot, SceneChoices, SceneReadout } from './VisualPrimitives'
import './c17-learning.css'

const tables = fixture.tables
const edges = tables.flatMap(table=>table.links.map(link=>({ ...link, source:table.name, required:table.fields.find(field=>field.name===link.field)?.required ?? false })))
const positions: Record<string, [number,number]> = {
  customers:[95,66], orders:[300,66], order_items:[505,66], products:[505,169], category_hierarchy:[300,169], app_events:[95,169],
}
const grain: Record<string,string> = {
  customers:'One row per customer', orders:'One row per order', order_items:'One row per order line',
  products:'One row per product', category_hierarchy:'One row per category', app_events:'One row per app event; no declared FK',
}
const edgeName = (i:number) => `${edges[i].source}.${edges[i].field} → ${edges[i].target}.${edges[i].key}`

const compactPositions: Record<string,[number,number]> = {
  customers:[82,31], orders:[248,31], order_items:[248,102], products:[82,102], category_hierarchy:[82,173], app_events:[248,173],
}

function SchemaArt({ connection, linked, compact=false }: {connection:number|null; linked:string[]; compact?:boolean}) {
  const grid = useId()
  const layout = compact ? compactPositions : positions
  return <svg className={`c17-schema-art ${compact?'c17-schema-compact':'c17-schema-wide'}`} viewBox={compact?'0 0 330 228':'0 0 600 230'} aria-hidden="true">
    <defs><pattern id={grid} width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="currentColor" opacity=".18"/></pattern></defs>
    <rect width="100%" height="100%" fill={`url(#${grid})`}/>
    {edges.map((edge,i)=>{
      const [x,y]=layout[edge.source], [a,b]=layout[edge.target]
      return <path key={i} className={i===connection?'current':''} d={edge.source===edge.target?`M${x+44} ${y+15}v32h-88v-32`:`M${x} ${y} L${a} ${b}`}/>
    })}
    {tables.map(t=>{const [x,y]=layout[t.name];return <g key={t.name} className={linked.includes(t.name)?'current':''} transform={`translate(${x} ${y})`}><rect x={compact?-74:-87} y="-19" rx="7" width={compact?148:174} height="38"/><text y="5" textAnchor="middle">{t.name}</text></g>})}
  </svg>
}

export function RelationshipExplorer() {
  const [selected,setSelected] = useState('customers')
  const [connection,setConnection] = useState<number|null>(null)
  const chooseTable=(name:string)=>{setSelected(name);setConnection(null)}
  const chooseEdge=(i:number)=>{setConnection(i);setSelected(edges[i].source)}
  const table = tables.find(t=>t.name===selected) ?? tables[0]
  const edge = connection===null ? undefined : edges[connection]
  const linked = edge ? [edge.source,edge.target] : [table.name]
  return <div className="c17-schema" aria-label="BazaarPulse relationship explorer">
    <div className="c17-schema-top"><p className="c17-eyebrow">DATABASE SCHEMA / PUBLISHED FIXTURE</p><p>Select a table or a connection. Keys and field types come from <code>bazaarpulse.db</code>.</p></div>
    <SchemaArt connection={connection} linked={linked}/>
    <SchemaArt compact connection={connection} linked={linked}/>
    <SceneChoices label="Schema tables" choices={tables.map(t=>({value:t.name,label:t.name}))} value={table.name} change={chooseTable}/>
    <label className="c17-select">Trace a foreign key <select value={connection??''} onChange={event=>event.target.value===''?setConnection(null):chooseEdge(Number(event.target.value))}><option value="">Choose a relationship</option>{edges.map((_,i)=><option key={i} value={i}>{edgeName(i)}</option>)}</select></label>
    {edge && <SceneReadout label="RELATIONSHIP"><code>{edge.source}.{edge.field}</code> references <code>{edge.target}.{edge.key}</code>. Each source row links to {edge.required?'exactly one':'zero or one'} target row; each target can be referenced by zero or many source rows.{edge.source===edge.target?' This is a self-reference.':''}</SceneReadout>}
    <DataSnapshot caption={`${table.name} · ${grain[table.name]}`} columns={['Field','Declared type','Constraints']} rows={table.fields.map(f=>[f.name,f.type,[f.pk?'Primary key':'',table.links.some(link=>link.field===f.name)?'Foreign key':'',f.required?'Required':'Nullable'].filter(Boolean).join(' · ')])} mark={(_,col)=>col===0}/>
    <small>SQLite PRAGMA metadata. Cardinalities describe allowed links, not the current number of matching rows.</small>
  </div>
}

export function SqlExecutionTrace() {
  const [index,setIndex] = useState(0)
  const stage = fixture.sql.stages[index]
  return <div className="c17-sql-trace">
    <p className="c17-eyebrow">QUERY TRACE / ACTUAL SQLITE ROWS</p>
    <p>Which city has the most delivered orders, among cities with at least two?</p>
    <pre tabIndex={0} aria-label="SQL query"><code>{fixture.sql.query}</code></pre>
    <SceneChoices label="Logical query stages" choices={fixture.sql.stages.map((s,i)=>({value:i,label:s.name}))} value={index} change={setIndex}/>
    <div className="learn-trace" key={index}><DataSnapshot caption={`${stage.name} · ${stage.rows.length} ${stage.rows.length===1?'row':'rows'} × ${stage.columns.length} columns`} columns={stage.columns} rows={stage.rows}/></div>
    <SceneReadout label={`STEP ${index+1} / 7`}>{stage.description}</SceneReadout>
    <small>Snapshots run against the shipped database. Pre-sort rows are ordered for display only. This is logical evaluation, not SQLite’s physical query plan.</small>
  </div>
}
