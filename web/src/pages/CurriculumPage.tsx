import { useState } from 'react'
import { Link } from 'react-router-dom'
import curriculum from '../data/curriculum.json'
import { useProgress } from '../context/ProgressContext'
import './knowledge.css'

export function CurriculumPage() {
  const { state } = useProgress()
  const [query,setQuery] = useState('')
  const [module,setModule] = useState('')
  const [level,setLevel] = useState('')
  const [dependencies,setDependencies] = useState(false)
  const completed = new Set(state.completedLessons)
  const saved = new Set(state.bookmarkedLessons)
  const resume = curriculum.lessons.find(l=>l.lesson_id===state.lastVisitedLesson)
  const matches = curriculum.lessons.filter(l=>(!module || l.module_id===module) && (!level || l.difficulty===level) && `${l.title} ${l.lesson_id}`.toLowerCase().includes(query.trim().toLowerCase()))
  // Level options come from the data itself — offering levels no lesson is
  // tagged with (e.g. Advanced today) would dead-end users at "0 lessons in view".
  const levels = ['Beginner','Intermediate','Advanced'].filter(l=>curriculum.lessons.some(x=>x.difficulty===l))
  const resetFilters = () => { setQuery(''); setModule(''); setLevel(''); setDependencies(false) }
  return <div className="knowledge">
    <header><div><small>FIELD ATLAS / 12 REGIONS</small><h1>Map your way<br/>through the data.</h1><p>Choose a region or trace a lesson back to the skills it builds on.</p></div><aside><small>YOUR EXPEDITION</small><p><strong>{completed.size}</strong> / {curriculum.lessons.length} lessons complete</p>{resume&&<Link to={`/lesson/${resume.lesson_id}`}>Resume: {resume.title} ↗</Link>}</aside></header>
    <div className="knowledge-main">
      <nav className="knowledge-map" aria-label="Map regions"><button type="button" aria-pressed={!module} onClick={()=>setModule('')}>◎ &nbsp; All regions</button><ol>{curriculum.modules.map(m=><li key={m.module_id}><button type="button" aria-pressed={module===m.module_id} onClick={()=>setModule(m.module_id)}><small>{m.module_id}</small><span>{m.title}</span></button></li>)}</ol></nav>
      <section className="knowledge-results" aria-label="Lessons"><div className="knowledge-tools"><label>Find a lesson<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Title or lesson ID" type="search"/></label><label>Level<select value={level} onChange={e=>setLevel(e.target.value)}><option value="">All levels</option>{levels.map(l=><option key={l}>{l}</option>)}</select></label><label className="knowledge-toggle"><input type="checkbox" checked={dependencies} onChange={e=>setDependencies(e.target.checked)}/> Show prerequisite links</label></div>
      <p role="status">{matches.length} {matches.length===1?'lesson':'lessons'} in view</p>
      {matches.length===0 && <div className="knowledge-empty" role="status"><strong>No lessons match your filters.</strong><p>Try a different search term, level, or region — or clear everything and start over.</p><button type="button" className="knowledge-reset" onClick={resetFilters}>Reset filters</button></div>}
      {curriculum.modules.map(m=>{const list=matches.filter(l=>l.module_id===m.module_id);return list.length>0&&<section key={m.module_id} id={`mod-${m.module_id}`}><h2>{m.title}</h2><ol>{list.map(l=><li key={l.lesson_id}><Link to={`/lesson/${l.lesson_id}`}><small>{l.chapter_id}</small><strong>{l.title}</strong><span>{l.estimated_minutes} min{completed.has(l.lesson_id)?' · Complete':''}{saved.has(l.lesson_id)?' · Saved':''}</span><b aria-hidden="true">↗</b></Link>{dependencies&&<div className="knowledge-prereqs">{l.prerequisites.length===0?'No prerequisites':<>Builds on {l.prerequisites.map(id=><Link key={id} to={`/lesson/${id}`}>{id}</Link>)}</>}</div>}</li>)}</ol></section>})}
      </section>
    </div>
  </div>
}
