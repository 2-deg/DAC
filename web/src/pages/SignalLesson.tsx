import { memo, Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, FlaskConical, List, Maximize2, Minimize2, SlidersHorizontal } from 'lucide-react'
import type { LessonRecord } from './LessonStudioPage'
import curriculum from '../data/curriculum.json'
import { useProgress } from '../context/ProgressContext'
import { RichMarkdown } from '../components/RichMarkdown'
import { extractCitedSources } from '../components/CitationBadge'
import { PracticeChallengeCard, RevisionSummaryCard, WorkedExampleCard } from '../components/LessonBlocks'
import { QuickKnowledgeCheck } from '../components/QuickKnowledgeCheck'
import './signal-lesson.css'

export type ReaderDesign = {
  deck: string
  guide: ReactNode
  labLabel: string
  labPath: string
  exhibitId: string
  exhibitLabel: string
  exhibit: ReactNode
  art?: ReactNode
  sectionLabels: readonly string[]
  replaceBody?: (section: number, content: string) => ReactNode | undefined
  afterSection?: (section: number) => ReactNode
}

export function SceneDisclosure({ label, children }: {label:string;children:ReactNode}) {
  const [visited,setVisited] = useState(false)
  return <details className="reader-disclosure" onToggle={event=>{if(event.currentTarget.open)setVisited(true)}}><summary>{label} <ChevronDown aria-hidden="true"/></summary>
    {visited&&<Suspense fallback={<p role="status">Loading visual explanation…</p>}>{children}</Suspense>}
  </details>
}

const label = (design:ReaderDesign, heading: string, i: number) => design.sectionLabels[i] ?? heading.replace(/^\d+\.\s*/, '')
const sectionItems = (lesson: LessonRecord, design: ReaderDesign) => lesson.sections.map((section,i)=><li key={section.heading}><a href={`#sec-${i}`}><span>{String(i+1).padStart(2,'0')}</span>{label(design,section.heading,i)}</a></li>)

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

const AuthoredSections = memo(function AuthoredSections({ lesson, design }: { lesson: LessonRecord; design: ReaderDesign }) {
  return lesson.sections.map(({heading,body},i)=>{
    const name = label(design,heading,i)
    // The canonical title and metadata are already presented by the reader.
    const prose = i===0 ? body.replace(/^# .*\r?\n/m,'').replace(/^\s*- \*\*Level:\*\*.*$/m,'').replace(/^\s*- \*\*Learning Outcomes:\*\*.*$/m,'').replace(/^ {2}(?=\d+\. )/gm,'').trim() : body
    const isPractice = /practice questions/i.test(heading)
    const isRevision = /revision summary/i.test(heading)
    const isWorked = /worked examples?/i.test(heading)
    const solutionLine = /^\s*- \*\*Solution:\*\*/
    const questions = isPractice ? prose.split('\n').filter(line=>!solutionLine.test(line)).map(line=>line.replace(/^(\d+\. )\*\*Q\d+:\*\*\s*/, '$1')).join('\n') : prose
    const solutions = isPractice ? prose.split('\n').filter(line=>solutionLine.test(line)).map((line,n)=>line.replace(solutionLine,`**Q${n+1} solution:**`)).join('\n\n') : undefined
    return <section className="reader-section" id={`sec-${i}`} key={heading} tabIndex={-1}>
      <span className="reader-section-number" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
      <div className="reader-section-body">
        {isWorked ? <WorkedExampleCard heading={name} body={prose}/> : isPractice ? <PracticeChallengeCard heading={name} body={questions} solutions={solutions}/> : isRevision ? <RevisionSummaryCard heading={name} body={prose}/> : <><h2>{name}</h2>{design.replaceBody?.(i,prose) ?? <RichMarkdown content={prose}/>}</>}
        {design.afterSection?.(i)}
      </div>
    </section>
  })
})

export default function SignalLesson({ lesson, design }: { lesson: LessonRecord; design: ReaderDesign }) {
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
  const module = curriculum.modules.find(item=>item.module_id===lesson.module_id)
  const chapterNumber = id.match(/-C(\d+)/)?.[1] ?? String(i+1).padStart(2,'0')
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
        <div className="reader-breadcrumb"><Link to="/curriculum"><ArrowLeft aria-hidden="true"/> Curriculum</Link><span aria-hidden="true">/</span><span>{module?.title}</span></div>
        <div className="reader-hero-copy"><p className="reader-kicker">LESSON {chapterNumber} <span/> MODULE {lesson.module_id.slice(1)}</p><h1>{lesson.title}</h1><p className="reader-deck">{design.deck}</p>
          <details className="reader-meta"><summary>{lesson.difficulty} <span aria-hidden="true">·</span> {time && `${time} min`} <span className="reader-meta-label">Lesson details</span><ChevronDown aria-hidden="true"/></summary><div><p><strong>Guide:</strong> {design.guide}</p>{lesson.prerequisites.length>0&&<p><strong>Prerequisites:</strong> {lesson.prerequisites.map(p=><Link key={p} to={`/lesson/${p}`}>{curriculum.lessons.find(l=>l.lesson_id===p)?.title||p}</Link>)}</p>}</div></details>
        </div>
        {design.art}
      </div>
    </header>
    <div className="reader-toolbar"><div className="reader-width reader-toolbar-inner">
      <details ref={contents} className="reader-popup reader-contents"><summary className="signal-control"><List aria-hidden="true"/> Contents <ChevronDown aria-hidden="true"/></summary><nav aria-label="Lesson contents" onClick={e=>{const link=(e.target as HTMLElement).closest('a');if(!link)return;const target=document.getElementById(link.hash.slice(1));if(contents.current)contents.current.open=false;requestAnimationFrame(()=>{target?.focus({preventScroll:true});target?.scrollIntoView({block:'start'})})}}><a href={`#${design.exhibitId}`}>{design.exhibitLabel}</a><ol>{sectionItems(lesson,design)}</ol></nav></details>
      <Link className="signal-control reader-lab-link" to={design.labPath}><FlaskConical aria-hidden="true"/> <span>{design.labLabel}</span> <ArrowUpRight aria-hidden="true"/></Link>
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
        {design.exhibit}
        <details className="reader-disclosure reader-notes"><summary>Personal notes <ChevronDown aria-hidden="true"/></summary><label htmlFor="signal-lesson-notes">Study notes <small>Saved on this device</small></label><textarea ref={notes} id="signal-lesson-notes" rows={3} value={note} onChange={e=>saveNote(id,e.target.value)}/></details>
        <AuthoredSections lesson={lesson} design={design}/>
        <QuickKnowledgeCheck lessonId={id} moduleId={lesson.module_id}/>
        {refs.length>0 && <section id="lesson-references" className="reader-references" tabIndex={-1}><h2>Verified references</h2><ul>{refs.map(ref=><li key={ref.source_id}><strong>{ref.title}</strong><p>{ref.author_org}{ref.access_date ? ` · Verified ${ref.access_date}` : ''}</p>{ref.url&&<a href={ref.url} target="_blank" rel="noopener noreferrer">View source <ArrowUpRight aria-hidden="true"/></a>}</li>)}</ul></section>}
        <nav className="reader-adjacent" aria-label="Adjacent lessons">{prev&&<Link to={`/lesson/${prev.lesson_id}`}><ArrowLeft aria-hidden="true"/><span><small>Previous lesson</small>{prev.title}</span></Link>}{next&&<Link to={`/lesson/${next.lesson_id}`}><span><small>Next lesson</small>{next.title}</span><ArrowRight aria-hidden="true"/></Link>}</nav>
      </article>
      <aside className="reader-rail" aria-label="Lesson outline"><p className="reader-rail-kicker">FIELD GUIDE / C{chapterNumber}</p><ReaderProgress root={root}/><nav aria-label="On this page"><a className="reader-rail-exhibit" href={`#${design.exhibitId}`}>{design.exhibitLabel} <ArrowUpRight aria-hidden="true"/></a><ol>{sectionItems(lesson,design)}</ol></nav><Link className="reader-rail-lab" to={design.labPath}><FlaskConical aria-hidden="true"/> Open {design.labLabel} <ArrowUpRight aria-hidden="true"/></Link></aside>
    </div>
  </div>
}
