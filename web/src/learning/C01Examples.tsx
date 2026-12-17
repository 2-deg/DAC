import { useState } from 'react'
import { DataSnapshot, SceneChoices, SceneReadout } from './VisualPrimitives'

export function TemperatureLens() {
  const [kelvin,setKelvin]=useState(0)
  const temperature = [4,8].map(c=>kelvin ? c+273.15:c)
  const [a,b] = temperature
  const unit=kelvin?'K':'°C'
  return <div className="c01-example">
    <SceneChoices label="Temperature unit" choices={[{value:0,label:'Celsius'},{value:1,label:'Kelvin'}]} value={kelvin} change={setKelvin}/>
    <DataSnapshot caption={`Same two boxes · ${unit}`} columns={['Box A','Box B','Difference','B ÷ A']} rows={[[`${a} ${unit}`,`${b} ${unit}`,`4 ${unit}`,`${(b/a).toFixed(4)}×`]]} mark={(_,column)=>column===2}/>
    <SceneReadout label="SHIFT THE ZERO">The difference stays 4 degrees. {kelvin?'The Kelvin ratio compares absolute temperatures: B is about 1.44% higher on that scale, not necessarily 1.44% greater in total thermal energy.':'The numerical Celsius ratio is 2, but “twice as warm” does not follow from a scale with an arbitrary zero.'}</SceneReadout>
  </div>
}

export function DistributionLens() {
  const [polarized,setPolarized]=useState(0)
  const ratings=polarized?[45,0,10,0,45]:[0,0,100,0,0]
  const total=ratings.reduce((sum,n)=>sum+n,0)
  const mean=ratings.reduce((sum,n,i)=>sum+(i+1)*n,0)/total
  return <div className="c01-example"><p className="scale-subhead">Same mean, different customers</p>
    <SceneChoices label="Rating distributions" choices={[{value:0,label:'All neutral'},{value:1,label:'Polarized survey'}]} value={polarized} change={setPolarized}/>
    <ol className="rating-chart" aria-label="Counts for one to five stars">{ratings.map((n,i)=><li key={i}><div className="rating-track" aria-hidden="true"><i style={{height:`${n}%`}}/></div><strong>{n}</strong><span>{i+1} {i===0?'star':'stars'}</span></li>)}</ol>
    <SceneReadout label={`NUMERIC MEAN ${mean.toFixed(1)}`}>{polarized?'45 customers give one star and 45 give five; only 10 give three.':'All 100 customers give three stars.'} Treating the ratings as equally spaced produces the same coded mean, but the distributions differ.</SceneReadout>
  </div>
}

export function RepresentationLens() {
  const [format,setFormat]=useState(0)
  const examples=[
    { name:'Table', body:'order_id,pin_code,total_inr\nA104,"00412",840.00', detail:'A table gives each row the same named fields. Declare postal codes as strings and monetary units as fixed point at ingestion; CSV quoting alone cannot enforce types.' },
    { name:'JSON', body:'{\n  "order_id": "A104",\n  "ship_to": { "pin_code": "00412" },\n  "total_paise": 84000\n}', detail:'A nested record keeps shipping details together. Extract the fields you need before joining to a table.' },
    { name:'Free text', body:'Order A104: delivery to postal code 00412.\nThe customer reports paying ₹840.00.', detail:'A message does not enforce a schema. Extract and validate the order ID and amount before aggregating.' },
  ]
  return <div className="c01-example">
    <SceneChoices label="Record representations" choices={examples.map((e,i)=>({value:i,label:e.name}))} value={format} change={setFormat}/>
    <pre className="c01-record" tabIndex={0} aria-label={`${examples[format].name} example`}><code>{examples[format].body}</code></pre>
    <SceneReadout label="ONE ILLUSTRATIVE ORDER">{examples[format].detail}</SceneReadout>
  </div>
}
