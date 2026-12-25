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
  { id: 'python', label: 'Python — Guided Pipeline', icon: Code2 },
  { id: 'cleaning-eda', label: 'Cleaning & EDA', icon: FlaskConical },
  { id: 'viz-bi', label: 'Viz & Power BI', icon: BarChart3 },
]

/** Layout-preserving, scoped skeleton shown while a lazy studio chunk loads —
 *  no jarring full-page "Loading workspace…" flash. */
const StudioSkeleton: React.FC<{ label: string }> = ({ label }) => (
  <div className="studio-skeleton" role="status" aria-busy="true" aria-label={`Loading ${label} studio`}>
    <div className="studio-skeleton-bar" />
    <div className="studio-skeleton-row" />
    <div className="studio-skeleton-grid">
      <div className="studio-skeleton-panel" />
      <div className="studio-skeleton-panel" />
    </div>
  </div>
)

export const StudiosPage: React.FC = () => {
  const [params, setParams] = useSearchParams()
  // The select and the rendered studio are BOTH driven strictly from the URL
  // search param (single source of truth) — no local state to go stale.
  const activeTab = TABS.find(t => t.id === params.get('tab'))?.id ?? 'math-stats'
  const activeLabel = TABS.find(t => t.id === activeTab)?.label ?? 'Math & Stats'
  const [fullscreen, setFullscreen] = useState(false)
  const { markStudioVisited } = useProgress()

  useEffect(() => {
    markStudioVisited(activeTab)
  }, [activeTab, markStudioVisited])

  return <div className={`studio-route ${fullscreen ? 'studio-focus' : ''}`}>
    <header className="studio-route-bar"><h1>Field laboratories</h1><label>Workspace<select value={activeTab} onChange={e => setParams({tab:e.target.value})}>{TABS.map(({id,label})=><option key={id} value={id}>{label}</option>)}</select></label><button type="button" onClick={()=>setFullscreen(f=>!f)} aria-label={fullscreen ? 'Exit Focus Mode' : 'Immersive Focus Mode'}>{fullscreen?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></header>
    <Suspense fallback={<StudioSkeleton label={activeLabel} />}>
      {/* key forces a clean remount per studio — zero stale closures or state */}
      {activeTab === 'math-stats' && <MathStatsStudio key="math-stats" />}
      {activeTab === 'spreadsheet' && <SpreadsheetStudio key="spreadsheet" />}
      {activeTab === 'sql' && <SqlLabStudio key="sql" />}
      {activeTab === 'python' && <PythonStudio key="python" />}
      {activeTab === 'cleaning-eda' && <CleaningEdaStudio key="cleaning-eda" />}
      {activeTab === 'viz-bi' && <VizBiStudio key="viz-bi" />}
    </Suspense>
  </div>
}

export default StudiosPage
