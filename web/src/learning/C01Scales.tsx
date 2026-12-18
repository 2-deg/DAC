import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { SceneChoices, SceneReadout } from './VisualPrimitives'
import './c01-learning.css'

const lenses = [
 {label:'PIN code', scale:'Nominal', field:'pin_code', values:['560001','400001','110001'], traits:[false,false,false], decision:'Count the labels. Do not average them.', why:'These digits identify locations. Reordering or renaming the labels does not change what they represent.'},
 {label:'Rating', scale:'Ordinal', field:'star_rating', values:['1 star','3 stars','5 stars'], traits:[true,false,false], decision:'Rank or take a median. Do not compare ratings as ratios.', why:'Five stars rank above one star, but the perceived gap between ratings is not necessarily equal.'},
 {label:'Temperature', scale:'Interval', field:'delivery_temp_c', values:['0 °C','4 °C','8 °C'], traits:[true,true,false], decision:'Compare differences, not ratios in Celsius.', why:'Equal degree steps stay equal, but the location of zero is conventional.'},
 {label:'Order value', scale:'Ratio', field:'order_value_inr', values:['₹0','₹420','₹840'], traits:[true,true,true], decision:'Ratios are meaningful when the denominator is nonzero.', why:'₹0 represents no order value. ₹840 is twice ₹420.'},
] as const
const traits = ['Can rank','Equal intervals','True zero']

export function MeasurementLens() {
  const [index,setIndex]=useState(0)
  const current=lenses[index]
  return <section id="measurement-lens" className="lesson-exhibit scale-lens" aria-labelledby="scale-lens-title" tabIndex={-1}>
    <header><span>MEASUREMENT INSTRUMENT <span>0{index+1} / 04</span></span><h2 id="scale-lens-title">What kind of <em>number?</em></h2><p>Pick a column from Mira’s export and check what the values let you do.</p></header>
    <div className="scale-lens-body"><SceneChoices label="Inspect a field" choices={lenses.map((lens,i)=>({value:i,label:lens.label}))} value={index} change={setIndex}/>
      <div className="scale-display learn-trace" key={index}>
        <div className="scale-fields"><code>{current.field}</code><strong>{current.scale}</strong></div>
        <div className={`scale-axis scale-axis-${index}`} aria-label={`Example values: ${current.values.join(', ')}`}>
          {current.values.map((value,i)=><span key={value}><i aria-hidden="true">{index===3?['','■','■■'][i]:index===1?'▰':'●'}</i>{value}</span>)}
          {index>=2&&<ArrowRight aria-hidden="true" className="scale-axis-arrow"/>}
        </div>
        <div className="scale-traits">{traits.map((name,i)=><span key={name} data-yes={current.traits[i]}>{name} <strong>{current.traits[i]?'Yes':'No'}</strong></span>)}</div>
      </div>
      <SceneReadout label={current.scale.toUpperCase()}><strong>{current.decision}</strong> {current.why}</SceneReadout>
    </div>
  </section>
}
