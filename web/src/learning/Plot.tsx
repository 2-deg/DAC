import type {ReactNode} from 'react'
import './plot.css'
export const plotX=(t:number)=>48+244*t
export const plotY=(t:number)=>132-106*t
export function Plot({label,x,y,children}:{label:string;x:string;y:string;children:ReactNode}){return <svg className="learning-plot" viewBox="0 0 320 179" role="img" aria-label={label}><path d="M48 24V132H294" className="plot-axis"/><text x="48" y="17">{y}</text><text x="292" y="155" textAnchor="end">{x}</text>{children}</svg>}
export function PlotLine({points,alternate=false}:{points:number[][];alternate?:boolean}){return <polyline className={alternate?'plot-alt':'plot-main'} points={points.map(([x,y])=>`${plotX(x)},${plotY(y)}`).join(' ')}/>}
