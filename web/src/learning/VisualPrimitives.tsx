import type { ReactNode } from 'react'
import './visual-learning.css'

export type DataValue = string | number | null

/** Native buttons retain focus while a scene changes; state is reflected in the data view. */
export function SceneChoices<T extends string | number>({ label, choices, value, change }: {
  label: string
  choices: readonly { value: T; label: string }[]
  value: T
  change: (value: T) => void
}) {
  return <div className="learn-choices" role="group" aria-label={label}>{choices.map(choice=>
    <button key={choice.value} type="button" className="signal-control" aria-pressed={choice.value===value} onClick={()=>change(choice.value)}>{choice.label}</button>
  )}</div>
}

/** For data snapshots, not interactive spreadsheets. The labelled scroll region leaves table semantics intact. */
export function DataSnapshot({ caption, columns, rows, mark }: {
  caption: string
  columns: readonly string[]
  rows: readonly (readonly DataValue[])[]
  mark?: (row: number, column: number) => boolean
}) {
  return <div role="region" aria-label={caption} tabIndex={0} className="learn-data signal-scroll-table"><table className="signal-data">
    <caption>{caption}</caption><thead><tr>{columns.map(column=><th key={column} scope="col">{column}</th>)}</tr></thead>
    <tbody>{rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j} data-mark={mark?.(i,j)||undefined}>{cell===null?<code>NULL</code>:cell}</td>)}</tr>)}</tbody>
  </table></div>
}

export function SceneReadout({ label, children }: {label:string;children:ReactNode}) {
  return <div className="learn-readout" aria-live="polite"><strong>{label}</strong><div>{children}</div></div>
}
