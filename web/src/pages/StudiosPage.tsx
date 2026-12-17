import React, { lazy, Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BarChart3, Code2, Database, FileSpreadsheet, FlaskConical, Maximize2, Minimize2, Sigma } from 'lucide-react'
import './studio-route.css'
import { useProgress } from '../context/ProgressContext'

const MathStatsStudio = lazy(() => import('../studios/MathStatsStudio').then(m => ({ default: m.MathStatsStudio })))
const SpreadsheetStudio = lazy(() => import('../studios/SpreadsheetStudio').then(m => ({ default: m.SpreadsheetStudio })))
const SqlLabStudio = lazy(() => import('../studios/SqlLabStudio').then(m => ({ default: m.SqlLabStudio })))
const PythonStudio = lazy(() => import('../studios/PythonStudio').then(m => ({ default: m.PythonStudio })))
const CleaningEdaStudio = lazy(() => import('../studios/CleaningEdaStudio').then(m => ({ default: m.CleaningEdaStudio })))
const VizBiStudio = lazy(() => import('../studios/VizBiStudio').then(m => ({ default: m.VizBiStudio })))

const TABS = [
  { id: 'math-stats', label: 'Math & Stats', icon: Sigma },
  { id: 'spreadsheet', label: 'Spreadsheet', icon: FileSpreadsheet },
  { id: 'sql', label: 'SQL (Live Wasm)', icon: Database },
  { id: 'python', label: 'Python & Pandas', icon: Code2 },
  { id: 'cleaning-eda', label: 'Cleaning & EDA', icon: FlaskConical },
  { id: 'viz-bi', label: 'Viz & Power BI', icon: BarChart3 },
]

export const StudiosPage: React.FC = () => {
  const [params, setParams] = useSearchParams()
  const activeTab = TABS.find(t => t.id === params.get('tab'))?.id ?? 'math-stats'
  const [fullscreen, setFullscreen] = useState(false)
  const { markStudioVisited } = useProgress()

  useEffect(() => {
    markStudioVisited(activeTab)
  }, [activeTab, markStudioVisited])

  return <div className={`studio-route ${fullscreen ? 'studio-focus' : ''}`}>
    <header className="studio-route-bar"><h1>Field laboratories</h1><label>Workspace<select value={activeTab} onChange={e => setParams({tab:e.target.value})}>{TABS.map(({id,label})=><option key={id} value={id}>{label}</option>)}</select></label><button type="button" onClick={()=>setFullscreen(f=>!f)} aria-label={fullscreen ? 'Exit Focus Mode' : 'Immersive Focus Mode'}>{fullscreen?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></header>
    <Suspense fallback={<p role="status">Loading workspace…</p>}>
    {activeTab === 'math-stats' && <MathStatsStudio />}
    {activeTab === 'spreadsheet' && <SpreadsheetStudio />}
    {activeTab === 'sql' && <SqlLabStudio />}
    {activeTab === 'python' && <PythonStudio />}
    {activeTab === 'cleaning-eda' && <CleaningEdaStudio />}
    {activeTab === 'viz-bi' && <VizBiStudio />}
    </Suspense>
  </div>
}
