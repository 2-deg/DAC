import { lazy, memo, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, FlaskConical, List, Maximize2, Minimize2, SlidersHorizontal } from 'lucide-react'
import type { LessonRecord } from './LessonStudioPage'
import curriculum from '../data/curriculum.json'
import { useProgress } from '../context/ProgressContext'
import { RichMarkdown } from '../components/RichMarkdown'
import { extractCitedSources } from '../components/CitationBadge'
import { PracticeChallengeCard, RevisionSummaryCard, WorkedExampleCard } from '../components/LessonBlocks'
import { QuickKnowledgeCheck } from '../components/QuickKnowledgeCheck'
import { NormalizationField } from '../lesson-visuals/NormalizationField'
import '../learning/c17-learning.css'
import './signal-lesson.css'

const SchemaExplorer = lazy(()=>import('../learning/C17Schema').then(module=>({default:module.RelationshipExplorer})))
const SqlTrace = lazy(()=>import('../learning/C17Schema').then(module=>({default:module.SqlExecutionTrace})))
const WorkplaceScene = lazy(()=>import('../learning/C17ConceptScenes').then(module=>({default:module.WorkplaceScene})))
const NormalFormsField = lazy(()=>import('../learning/C17ConceptScenes').then(module=>({default:module.NormalFormsField})))
const GrainAndSnapshot = lazy(()=>import('../learning/C17ConceptScenes').then(module=>({default:module.GrainAndSnapshot})))

function SceneDisclosure({ label, children }: {label:string;children:React.ReactNode}) {
  const [visited,setVisited] = useState(false)
  return <details className="reader-disclosure" onToggle={event=>{if(event.currentTarget.open)setVisited(true)}}><summary>{label} <ChevronDown aria-hidden="true"/></summary>
    {visited&&<Suspense fallback={<p role="status">Loading visual explanation…</p>}>{children}</Suspense>}
  </details>
}

const sectionNames = ['Learning outcomes','The update anomaly','Give each fact a home','Keys & normal forms','Worked example','When to normalize','Common mistakes','Analogy & its limits','Relationship explorer','Practice & solutions','Revision & references']
const label = (heading: string, i: number) => sectionNames[i] ?? heading.replace(/^\d+\.\s*/, '')
const sectionItems = (lesson: LessonRecord) => lesson.sections.map((section,i)=><li key={section.heading}><a href={`#sec-${i}`}><span>{String(i+1).padStart(2,'0')}</span>{label(section.heading,i)}</a></li>)

function ReaderProgress({ root }: { root: React.RefObject<HTMLDivElement | null> }) {
  const [percent, setPercent] = useState(0)
  useEffect(()=>{
    let frame = 0
    const update = () => {
      frame = 0
      const rect = root.current?.getBoundingClientRect()
      if (rect) setPercent(Math.round(Math.min(1,Math.max(0,-rect.top / Math.max(1,rect.height - window.innerHeight))) * 100))
    }
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    const observer = new ResizeObserver(schedule)
    if (root.current) observer.observe(root.current)
    schedule()
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    return ()=>{observer.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.cancelAnimationFrame(frame)}
  },[root])
  return <div className="reader-progress"><span>Reading progress</span><progress aria-label="Reading progress" max="100" value={percent}/><span>{percent}%</span></div>
}

const AuthoredSections = memo(function AuthoredSections({ lesson }: { lesson: LessonRecord }) {
  return lesson.sections.map(({heading,body},i)=>{
    const name = label(heading,i)
    // The canonical title and metadata are already presented by the reader.
    const prose = i===0 ? body.replace(/^# .*\r?\n/m,'').replace(/^\s*- \*\*Level:\*\*.*$/m,'').replace(/^\s*- \*\*Learning Outcomes:\*\*.*$/m,'').replace(/^ {2}(?=\d+\. )/gm,'').trim() : body
    const solutionLine = /^\s*- \*\*Solution:\*\*/
    const questions = i===9 ? prose.split('\n').filter(line=>!solutionLine.test(line)).map(line=>line.replace(/^(\d+\. )\*\*Q\d+:\*\*\s*/, '$1')).join('\n') : prose
    const solutions = i===9 ? prose.split('\n').filter(line=>solutionLine.test(line)).map((line,n)=>line.replace(solutionLine,`**Q${n+1} solution:**`)).join('\n\n') : undefined
    return <section className="reader-section" id={`sec-${i}`} key={heading} tabIndex={-1}>
      <span className="reader-section-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
      <div className="reader-section-body">
        {i===4 ? <WorkedExampleCard heading={name} body={prose}/> : i===9 ? <PracticeChallengeCard heading={name} body={questions} solutions={solutions}/> : i===10 ? <RevisionSummaryCard heading={name} body={prose}/> : <><h2>{name}</h2>{i===8 ? <><SceneDisclosure label="Explore the actual database tables"><SchemaExplorer/></SceneDisclosure><SceneDisclosure label="Original authored ER diagram and description"><RichMarkdown content={prose}/></SceneDisclosure></> : <RichMarkdown content={prose}/>}</>}
        {i===1 && <SceneDisclosure label="Open the illustrated BazaarPulse case"><WorkplaceScene/></SceneDisclosure>}
        {i===3 && <SceneDisclosure label="Transform a table through 1NF, 2NF and 3NF"><NormalFormsField/></SceneDisclosure>}
        {i===5 && <SceneDisclosure label="Compare workloads and test a price change"><GrainAndSnapshot/></SceneDisclosure>}
        {i===8 && <SceneDisclosure label="Trace SQL execution through real rows"><SqlTrace/></SceneDisclosure>}
      </div>
    </section>
  })
})

export default function SignalLesson({ lesson }: { lesson: LessonRecord }) {
  const { state, toggleLessonComplete, toggleBookmark, saveNote, setLastVisitedLesson } = useProgress()
  const id = lesson.lesson_id
  const [focus, setFocus] = useState(false)
  const [large, setLarge] = useState(()=>localStorage.getItem('dau_text_size') === 'lg')
  const root = useRef<HTMLDivElement>(null)
  const contents = useRef<HTMLDetailsElement>(null)
  const tools = useRef<HTMLDetailsElement>(null)
  const focusButton = useRef<HTMLButtonElement>(null)
  const notes = useRef<HTMLTextAreaElement>(null)
  const refs = useMemo(()=>extractCitedSources(lesson.raw_markdown),[lesson])
  const i = curriculum.lessons.findIndex(item=>item.lesson_id===id)
  const prev = curriculum.lessons[i-1]
  const next = curriculum.lessons[i+1]
  const complete = state.completedLessons.includes(id)
  const bookmarked = state.bookmarkedLessons.includes(id)
  const note = state.lessonNotes[id] || ''
  const time = lesson.raw_markdown.match(/Estimated Study Time:\*\*\s*(\d+)/)?.[1] ?? curriculum.lessons[i]?.estimated_minutes
  useEffect(()=>{
    setLastVisitedLesson(id)
    document.title = `${lesson.title} · Data Analytics Universe`
    const hash = window.location.hash.slice(1)
    if (!hash) window.scrollTo({top:0,behavior:'instant'})
    else document.getElementById(hash)?.scrollIntoView({block:'start'})
  },[id,lesson.title,setLastVisitedLesson])
  useEffect(()=>{
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('dialog[open], [aria-label="Exit fullscreen"]') || (e.target instanceof HTMLElement && e.target.closest('textarea, input, [contenteditable=true]'))) return
      for (const disclosure of [tools.current,contents.current]) {
        if (disclosure?.open && disclosure.contains(document.activeElement)) {
          disclosure.open = false
          disclosure.querySelector('summary')?.focus()
          return
        }
      }
      if (focus) {setFocus(false);focusButton.current?.focus({preventScroll:true})}
    }
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[focus])
  return <div ref={root} className="signal-reader signal-focus" data-focus={focus} data-large={large}>
    <header className="reader-hero">
      <div className="reader-width reader-hero-inner">
        <div className="reader-breadcrumb"><Link to="/curriculum"><ArrowLeft aria-hidden="true"/> Curriculum</Link><span aria-hidden="true">/</span><span>SQL & Relational Databases</span></div>
        <div className="reader-hero-copy"><p className="reader-kicker">LESSON 17 <span/> MODULE 04</p><h1>{lesson.title}</h1><p className="reader-deck">Model the relationship, not the repetition.</p>
          <details className="reader-meta"><summary>{lesson.difficulty} <span aria-hidden="true">·</span> {time && `${time} min`} <span className="reader-meta-label">Lesson details</span><ChevronDown aria-hidden="true"/></summary><div><p><strong>Guide:</strong> Dev Sharma, Senior Data Engineer. Writing grain-safe SQL joins, CTEs and window functions on <code>bazaarpulse.db</code>.</p>{lesson.prerequisites.length>0&&<p><strong>Prerequisites:</strong> {lesson.prerequisites.map(p=><Link key={p} to={`/lesson/${p}`}>{curriculum.lessons.find(l=>l.lesson_id===p)?.title||p}</Link>)}</p>}</div></details>
        </div>
        <svg className="reader-hero-art" viewBox="0 0 450 245" aria-hidden="true" fill="none"><defs><pattern id="reader-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#8498e6" opacity=".5"/></pattern><linearGradient id="reader-grid" x1="0" x2="1"><stop stopColor="#879dff" stopOpacity=".2"/><stop offset="1" stopColor="#b7c7ff"/></linearGradient></defs><rect x="14" y="5" width="425" height="235" fill="url(#reader-dots)"/><g transform="translate(20 10) skewY(-9)"><rect x="43" y="52" width="132" height="108" rx="10" fill="#171f43" stroke="url(#reader-grid)"/><rect x="230" y="53" width="156" height="127" rx="10" fill="#1e2b58" stroke="url(#reader-grid)"/><path d="M43 85h132m-113 24h90m-90 20h90m78-45h156m-137 25h113m-113 22h113m-113 21h113M175 108h26v22h29" stroke="#8099f3"/><circle cx="175" cy="108" r="4" fill="#c9d3ff"/><circle cx="230" cy="130" r="4" fill="#c9d3ff"/><path d="M43 69h132m55 0h156" stroke="#aebfff" strokeOpacity=".4"/><text x="62" y="76" fill="#e1e7ff">CUSTOMERS</text><text x="248" y="76" fill="#e1e7ff">ORDERS</text></g></svg>
      </div>
    </header>
    <div className="reader-toolbar"><div className="reader-width reader-toolbar-inner">
      <details ref={contents} className="reader-popup reader-contents"><summary className="signal-control"><List aria-hidden="true"/> Contents <ChevronDown aria-hidden="true"/></summary><nav aria-label="Lesson contents" onClick={e=>{const link=(e.target as HTMLElement).closest('a');if(!link)return;const target=document.getElementById(link.hash.slice(1));if(contents.current)contents.current.open=false;requestAnimationFrame(()=>{target?.focus({preventScroll:true});target?.scrollIntoView({block:'start'})})}}><a href="#normalization-lab">Normalization exhibit</a><ol>{sectionItems(lesson)}</ol></nav></details>
      <Link className="signal-control reader-lab-link" to="/studios?tab=sql"><FlaskConical aria-hidden="true"/> <span>SQL lab</span> <ArrowUpRight aria-hidden="true"/></Link>
      <div className="reader-toolbar-spacer"/>
      <button ref={focusButton} type="button" className="signal-control reader-focus-control" aria-pressed={focus} onClick={()=>setFocus(!focus)}>{focus?<Minimize2 aria-hidden="true"/>:<Maximize2 aria-hidden="true"/>}<span>Focus</span></button>
      <button type="button" className="signal-control reader-complete" aria-pressed={complete} onClick={()=>toggleLessonComplete(id)}><Check aria-hidden="true"/>{complete?'Completed':'Complete'}</button>
      <details ref={tools} className="reader-popup reader-tools"><summary className="signal-control" aria-label="Reading tools"><SlidersHorizontal aria-hidden="true"/></summary><div aria-label="Reading options" role="group">
        <div className="reader-mobile-progress"><ReaderProgress root={root}/></div>
        <button className="signal-control" type="button" aria-pressed={large} onClick={()=>{setLarge(!large);localStorage.setItem('dau_text_size',large?'base':'lg')}}>Large text</button>
        <button className="signal-control" type="button" aria-pressed={bookmarked} onClick={()=>toggleBookmark(id)}><Bookmark aria-hidden="true"/> Bookmark</button>
        <button className="signal-control" type="button" onClick={()=>{if(tools.current)tools.current.open=false;const panel=notes.current?.closest('details');if(panel)panel.open=true;notes.current?.focus()}}>Personal notes</button>
        {refs.length>0&&<a className="signal-control" href="#lesson-references" onClick={()=>{if(tools.current)tools.current.open=false;document.getElementById('lesson-references')?.focus({preventScroll:true})}}>Verified references</a>}
      </div></details>
    </div></div>
    <div className="reader-width reader-layout">
      <article className="reader-article">
        <NormalizationField/>
        <details className="reader-disclosure reader-notes"><summary>Personal notes <ChevronDown aria-hidden="true"/></summary><label htmlFor="signal-lesson-notes">Study notes <small>Saved on this device</small></label><textarea ref={notes} id="signal-lesson-notes" rows={3} value={note} onChange={e=>saveNote(id,e.target.value)}/></details>
        <AuthoredSections lesson={lesson}/>
        <QuickKnowledgeCheck lessonId={id} moduleId={lesson.module_id}/>
        {refs.length>0 && <section id="lesson-references" className="reader-references" tabIndex={-1}><h2>Verified references</h2><ul>{refs.map(ref=><li key={ref.source_id}><strong>{ref.title}</strong><p>{ref.author_org}{ref.access_date ? ` · Verified ${ref.access_date}` : ''}</p>{ref.url&&<a href={ref.url} target="_blank" rel="noopener noreferrer">View source <ArrowUpRight aria-hidden="true"/></a>}</li>)}</ul></section>}
        <nav className="reader-adjacent" aria-label="Adjacent lessons">{prev&&<Link to={`/lesson/${prev.lesson_id}`}><ArrowLeft aria-hidden="true"/><span><small>Previous lesson</small>{prev.title}</span></Link>}{next&&<Link to={`/lesson/${next.lesson_id}`}><span><small>Next lesson</small>{next.title}</span><ArrowRight aria-hidden="true"/></Link>}</nav>
      </article>
      <aside className="reader-rail" aria-label="Lesson outline"><p className="reader-rail-kicker">FIELD GUIDE / C17</p><ReaderProgress root={root}/><nav aria-label="On this page"><a className="reader-rail-exhibit" href="#normalization-lab">Normalization exhibit <ArrowUpRight aria-hidden="true"/></a><ol>{sectionItems(lesson)}</ol></nav><Link className="reader-rail-lab" to="/studios?tab=sql"><FlaskConical aria-hidden="true"/> Open SQLite lab <ArrowUpRight aria-hidden="true"/></Link></aside>
    </div>
  </div>
}
