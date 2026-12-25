import './case-file.css'
import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FlaskConical,
  List,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  StickyNote,
  Target,
  Type,
} from 'lucide-react'
import curriculum from '../data/curriculum.json'
import lessonLoaders from 'virtual:dau-lesson-records'
import { RichMarkdown } from '../components/RichMarkdown'
import { extractCitedSources } from '../components/CitationBadge'
import {
  AnalogyCard,
  L01ScalesInspector,
  L18NullLogicLab,
  L49SrmDetectorLab,
  MisconceptionCard,
  PracticeChallengeCard,
  RevisionSummaryCard,
  StorySceneCard,
  WorkedExampleCard,
} from '../components/LessonBlocks'
import { ModuleArtwork } from '../components/ModuleArtwork'
import { QuickKnowledgeCheck } from '../components/QuickKnowledgeCheck'
import { ModuleInteractiveExplorer } from '../components/VisualConceptExplorers'
import { useProgress } from '../context/ProgressContext'

export type LessonRecord = {
  lesson_id: string
  title: string
  module_id: string
  difficulty: string
  source_file: string
  raw_markdown: string
  sections: { heading: string; body: string }[]
  prerequisites: string[]
  unlocks: string[]
}

const Exhibit01 = lazy(() => import('../lesson-visuals/Foundation').then(m => ({ default: m.Foundation })))
const Exhibit02 = lazy(() => import('../lesson-visuals/InferenceExhibits').then(m => ({ default: m.InferenceExhibits })))
const Exhibit03 = lazy(() => import('../lesson-visuals/WorkbookExhibits').then(m => ({ default: m.WorkbookExhibits })))
const Exhibit04 = lazy(() => import('../lesson-visuals/RelationalExhibits').then(m => ({ default: m.RelationalExhibits })))
const Exhibit05 = lazy(() => import('../lesson-visuals/PythonExhibits').then(m => ({ default: m.PythonExhibits })))
const Exhibit06 = lazy(() => import('../lesson-visuals/QualityExhibits').then(m => ({ default: m.QualityExhibits })))
const Exhibit07 = lazy(() => import('../lesson-visuals/VisualExhibits').then(m => ({ default: m.VisualExhibits })))
const Exhibit08 = lazy(() => import('../lesson-visuals/BIExhibits').then(m => ({ default: m.BIExhibits })))
const Exhibit09 = lazy(() => import('../lesson-visuals/BusinessExhibits').then(m => ({ default: m.BusinessExhibits })))
const Exhibit10 = lazy(() => import('../lesson-visuals/ModelExhibits').then(m => ({ default: m.ModelExhibits })))
const Exhibit11 = lazy(() => import('../lesson-visuals/EngineeringExhibits').then(m => ({ default: m.EngineeringExhibits })))
const Exhibit12 = lazy(() => import('../lesson-visuals/CapstoneExhibits').then(m => ({ default: m.CapstoneExhibits })))
const exhibits = [Exhibit01, Exhibit02, Exhibit03, Exhibit04, Exhibit05, Exhibit06, Exhibit07, Exhibit08, Exhibit09, Exhibit10, Exhibit11, Exhibit12]
const records = Object.fromEntries(Object.entries(lessonLoaders).map(([key, load]) => [key, lazy(async () => {
  const readerLoaders: Record<string, () => Promise<{default: React.ComponentType<{lesson: LessonRecord}>}>> = {
    'M04-C17-L17': () => import('./C17Reader'),
    'M01-C01-L01': () => import('./C01Reader'),
    'M01-C02-L02': () => import('./C02Reader'),
    'M01-C03-L03': () => import('./C03Reader'),
    'M01-C04-L04': () => import('./C04Reader'),
    'M01-C05-L05': () => import('./C05Reader'),
    'M02-C06-L06': () => import('./C06Reader'),
    'M02-C07-L07': () => import('./C07Reader'),
    'M02-C08-L08': () => import('./C08Reader'),
    'M02-C09-L09': () => import('./C09Reader'),
    'M02-C10-L10': () => import('./C10Reader'),
    'M02-C11-L11': () => import('./C11Reader'),
    'M03-C12-L12': () => import('./C12Reader'),
    'M03-C13-L13': () => import('./C13Reader'),
    'M03-C14-L14': () => import('./C14Reader'),
    'M03-C15-L15': () => import('./C15Reader'),
    'M03-C16-L16': () => import('./C16Reader'),
    'M04-C18-L18': () => import('./C18Reader'),
    'M04-C19-L19': () => import('./C19Reader'),
    'M04-C20-L20': () => import('./C20Reader'),
    'M04-C21-L21': () => import('./C21Reader'),
    'M04-C22-L22': () => import('./C22Reader'),
    'M05-C23-L23': () => import('./C23Reader'),
    'M05-C24-L24': () => import('./C24Reader'),
    'M05-C25-L25': () => import('./C25Reader'),
    'M05-C26-L26': () => import('./C26Reader'),
    'M05-C27-L27': () => import('./C27Reader'),
    'M06-C28-L28': () => import('./C28Reader'),
    'M06-C29-L29': () => import('./C29Reader'),
    'M06-C30-L30': () => import('./C30Reader'),
  }
  const reader = readerLoaders[key]
  if (reader) {
    const [{ default: lesson }, { default: Reader }] = await Promise.all([load(), reader()])
    return { default: () => <Reader key={key} lesson={lesson as LessonRecord} /> }
  }
  const { default: lesson } = await load()
  return { default: () => <LessonReader key={key} lesson={lesson as LessonRecord} lessonId={key} /> }
})]))

/**
 * Strip duplicate H1 title (# M01-C01-L01: ...) and duplicate metadata line
 * (- **Level:** ... | **Prerequisites:** ... | **Estimated Study Time:** ...)
 * from the Overview section so the canonical lesson header is the single source of truth.
 */
function sanitizeOverviewBody(body: string): string {
  const lines = body.split('\n')
  const cleaned = lines.filter((line) => {
    const trimmed = line.trim()
    if (/^#\s+M\d{2}-C\d{2}-L\d{2}\b/.test(trimmed)) return false
    if (/^-\s+\*\*Level:\*\*/i.test(trimmed)) return false
    if (/^-\s+\*\*Learning Outcomes:\*\*/i.test(trimmed)) return false
    return true
  })
  return cleaned.join('\n').trim()
}

/**
 * Map research-oriented section headings into learner-friendly headings
 * while preserving the original research files untouched.
 */
function toLearnerHeading(raw: string): string {
  const h = raw.toLowerCase()
  if (h === 'overview') return 'What You Will Master'
  if (h.includes('motivating problem')) return 'The Challenge'
  if (h.includes('visual specification') || h.includes('visual diagram')) return 'Explore Visually'
  if (h.includes('formal definition') || h.includes('core theory') || h.includes('mathematical foundation'))
    return 'Understand the Concept'
  if (h.includes('intuition') || h.includes('analogy')) return 'Build Intuition'
  if (h.includes('worked example')) return "Let's Solve It"
  if (h.includes('mistake') || h.includes('misconception')) return 'Spot the Mistake'
  if (h.includes('revision')) return 'Remember This'
  if (h.includes('practice')) return 'Try It Yourself'
  return raw.replace(/^\d+\.\s*/, '')
}

/**
 * Strip raw implementation metadata lines (e.g. "Alt-text:", "Visual specification:")
 * from rendered prose so learners see clean educational content.
 */
function stripRawSpecMetadata(body: string): string {
  return body
    .split('\n')
    .filter((line) => !/^\s*[-*]?\s*\*\*(?:Alt-text|Visual specification|Implementation note):\*\*/i.test(line))
    .join('\n')
    .trim()
}

function renderVisualSection(
  lessonId: string,
  moduleId: string,
  sec: { heading: string; body: string },
  idx: number
) {
  const h = sec.heading.toLowerCase()
  const friendlyHeading = toLearnerHeading(sec.heading)
  const cleanBody = stripRawSpecMetadata(sec.body)

  if (h === 'overview') {
    const cleaned = sanitizeOverviewBody(cleanBody)
    if (!cleaned) return null
    return (
      <section
        key={idx}
        id={`sec-${idx}`}
        className="scroll-mt-28 border-t border-[var(--border-strong)] py-4 space-y-2"
      >
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          <Target className="w-3.5 h-3.5" /> What You Will Master
        </div>
        <RichMarkdown content={cleaned} />
      </section>
    )
  }

  if (h.includes('motivating problem')) {
    return (
      <div key={idx} id={`sec-${idx}`} className="space-y-4 scroll-mt-28">
        <StorySceneCard heading={friendlyHeading} body={cleanBody} />
        <ModuleInteractiveExplorer moduleId={moduleId} lessonId={lessonId} />
        {(lessonId === 'M01-C01-L01' || lessonId.endsWith('-L01') || lessonId === 'L01') && <L01ScalesInspector />}
        {(lessonId.endsWith('-L18') || lessonId === 'L18') && <L18NullLogicLab />}
        {(lessonId.endsWith('-L49') || lessonId === 'L49') && <L49SrmDetectorLab />}
      </div>
    )
  }
  if (h.includes('intuition') || h.includes('analogy')) {
    return (
      <div key={idx} id={`sec-${idx}`} className="scroll-mt-28">
        <AnalogyCard heading={friendlyHeading} body={cleanBody} />
      </div>
    )
  }
  if (h.includes('mistake') || h.includes('misconception')) {
    return (
      <div key={idx} id={`sec-${idx}`} className="scroll-mt-28">
        <MisconceptionCard heading={friendlyHeading} body={cleanBody} />
      </div>
    )
  }
  if (h.includes('worked example')) {
    return (
      <div key={idx} id={`sec-${idx}`} className="scroll-mt-28">
        <WorkedExampleCard heading={friendlyHeading} body={cleanBody} />
      </div>
    )
  }
  if (h.includes('revision')) {
    return (
      <div key={idx} id={`sec-${idx}`} className="scroll-mt-28">
        <RevisionSummaryCard heading={friendlyHeading} body={cleanBody} />
      </div>
    )
  }
  if (h.includes('practice')) {
    return (
      <div key={idx} id={`sec-${idx}`} className="scroll-mt-28">
        <PracticeChallengeCard heading={friendlyHeading} body={cleanBody} />
      </div>
    )
  }
  return (
    <section
      key={idx}
      id={`sec-${idx}`}
      className="scroll-mt-28 pt-5 space-y-2.5 border-t border-[var(--border-subtle)] first:border-t-0 first:pt-0"
    >
      <h2 className="text-[20px] sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-snug">
        {friendlyHeading}
      </h2>
      <RichMarkdown content={cleanBody} />
    </section>
  )
}

const LessonSections = React.memo(function LessonSections({ lesson }: { lesson: LessonRecord }) {
  return lesson.sections.map((sec, idx) => renderVisualSection(lesson.lesson_id, lesson.module_id, sec, idx))
})

export const LessonStudioPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const rawId = id || 'M01-C01-L01'
  const lessonId = Object.hasOwn(records, rawId) ? rawId : Object.keys(records).find(k => k.endsWith(`-${rawId}`))
  const Record = lessonId ? records[lessonId] : undefined
  return Record ? <Record /> : <LessonReader lessonId={rawId} />
}

function LessonReader({ lesson, lessonId }: { lesson?: LessonRecord; lessonId: string }) {
  const meta = curriculum.lessons.find((l) => l.lesson_id === lessonId)
  const { state, toggleLessonComplete, toggleBookmark, saveNote, setLastVisitedLesson } = useProgress()

  const [focusMode, setFocusMode] = useState(false)
  const [tocOpen, setTocOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const [scrollPct, setScrollPct] = useState(0)
  const [activeSecIdx, setActiveSecIdx] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [textSize, setTextSize] = useState<'base' | 'lg'>(() =>
    localStorage.getItem('dau_text_size') === 'lg' ? 'lg' : 'base'
  )
  const menuRef = useRef<HTMLDivElement>(null)

  const citedSources = useMemo(
    () => (lesson ? extractCitedSources(lesson.raw_markdown || '') : []),
    [lesson]
  )

  useEffect(() => {
    if (!menuOpen) return
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [menuOpen])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(null), 2200)
  }

  const toggleTextSize = () => {
    const next = textSize === 'base' ? 'lg' : 'base'
    setTextSize(next)
    localStorage.setItem('dau_text_size', next)
    showToast(next === 'lg' ? 'Large reading font enabled' : 'Standard reading font enabled')
  }

  const STUDIO_LINKS: Record<string, { label: string; to: string }> = {
    M01: { label: 'Math & Statistics Lab', to: '/studios?tab=math-stats' },
    M02: { label: 'Math & Statistics Lab', to: '/studios?tab=math-stats' },
    M03: { label: 'Spreadsheet Studio', to: '/studios?tab=spreadsheet' },
    M04: { label: 'Live SQLite-Wasm Lab', to: '/studios?tab=sql' },
    M05: { label: 'Python & Pandas Studio', to: '/studios?tab=python' },
    M06: { label: 'Data Cleaning & EDA Lab', to: '/studios?tab=cleaning-eda' },
    M07: { label: 'Visualization & BI Studio', to: '/studios?tab=viz-bi' },
    M08: { label: 'Power BI & DAX Studio', to: '/studios?tab=viz-bi' },
    M09: { label: 'Virtual Analyst Workplace', to: '/workplace' },
    M10: { label: 'Math & Statistics Lab', to: '/studios?tab=math-stats' },
    M11: { label: 'Python & Pandas Studio', to: '/studios?tab=python' },
    M12: { label: 'Virtual Analyst Workplace', to: '/workplace' },
  }

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setScrollPct(h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 0)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const section = /^#(sec-\d+)$/.exec(window.location.hash)?.[1]
    if (section) document.getElementById(section)?.scrollIntoView({ block: 'start' })
    else if (!window.location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
    if (lesson) {
      setLastVisitedLesson(lesson.lesson_id)
      document.title = `${lesson.title} · Data Analytics Universe`
    }
  }, [lesson, setLastVisitedLesson])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTocOpen(false)
        setMenuOpen(false)
        return
      }
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'f') {
        setFocusMode((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (!lesson) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const num = Number(entry.target.id.replace('sec-', ''))
            if (!Number.isNaN(num)) setActiveSecIdx(num)
          }
        }
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0.01 }
    )
    lesson.sections.forEach((_, idx) => {
      const el = document.getElementById(`sec-${idx}`)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [lesson])

  if (!lesson) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold">Lesson not found</h1>
        <Link to="/curriculum" className="text-[var(--accent)] hover:underline">
          Return to Curriculum
        </Link>
      </div>
    )
  }

  const idx = curriculum.lessons.findIndex((l) => l.lesson_id === lesson.lesson_id)
  const prevLesson = idx > 0 ? curriculum.lessons[idx - 1] : null
  const nextLesson = idx < curriculum.lessons.length - 1 ? curriculum.lessons[idx + 1] : null
  const isCompleted = state.completedLessons.includes(lesson.lesson_id)
  const isBookmarked = state.bookmarkedLessons.includes(lesson.lesson_id)
  const currentNote = state.lessonNotes[lesson.lesson_id] || ''
  const Exhibit = exhibits[Number(lesson.module_id.slice(1)) - 1]
  const modTitle = curriculum.modules.find((m) => m.module_id === lesson.module_id)?.title || ''

  return (
    <div className={`case-file overflow-x-clip ${focusMode ? 'fixed inset-0 z-50 overflow-y-auto bg-[var(--bg-primary)]' : ''}`}>
      {/* Minimal Contextual Sticky Lesson Bar + 3px Scroll Progress */}
      <div className="sticky top-14 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/92 backdrop-blur-md">
        <div className="h-[3px] w-full bg-[var(--bg-secondary)]">
          <div className="h-full bg-[var(--accent)] transition-all duration-150" style={{ width: `${scrollPct}%` }} />
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              to="/curriculum"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
              aria-label="Back to Curriculum"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Curriculum</span>
            </Link>
            <span className="text-[var(--border-strong)]">/</span>
            <button
              type="button"
              onClick={() => {
                setTocOpen((o) => !o)
                setMenuOpen(false)
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--border-subtle)] cursor-pointer truncate"
            >
              <List className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" />
              <span className="truncate">Contents</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform shrink-0 ${tocOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden lg:inline-block text-[11px] font-mono-code text-[var(--text-muted)] mr-1">
              f Focus
            </span>
            {meta && (
              <span className="hidden md:inline-block text-[11px] font-mono-code text-[var(--text-muted)] mr-1">
                {scrollPct >= 95
                  ? 'Done reading'
                  : `~${Math.max(1, Math.round(meta.estimated_minutes * (1 - scrollPct / 100)))} min left`}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                toggleLessonComplete(lesson.lesson_id)
                showToast(isCompleted ? 'Marked as incomplete' : 'Lesson completed! Progress saved.')
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                isCompleted ? 'bg-emerald-600 text-white' : 'bg-[var(--accent)] text-white hover:opacity-90'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Completed' : 'Complete'}</span>
            </button>

            {/* Contextual More Menu (Typography, Notes, Bookmark, Focus, References) */}
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((m) => !m)
                  setTocOpen(false)
                }}
                aria-label="Lesson options"
                aria-expanded={menuOpen}
                className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xl p-1.5 space-y-0.5 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      toggleTextSize()
                      setMenuOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Type className="w-3.5 h-3.5 text-[var(--accent)]" /> Reading Size
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {textSize === 'lg' ? 'Large' : 'Standard'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNotesOpen((v) => !v)
                      setMenuOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <StickyNote className="w-3.5 h-3.5 text-amber-500" /> Personal Notes
                    </span>
                    {currentNote && <span className="w-2 h-2 rounded-full bg-amber-500" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      toggleBookmark(lesson.lesson_id)
                      showToast(isBookmarked ? 'Removed bookmark' : 'Saved to Bookmarks')
                      setMenuOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-500' : 'text-[var(--text-muted)]'}`} />
                      {isBookmarked ? 'Bookmarked' : 'Bookmark Lesson'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusMode((f) => !f)
                      setMenuOpen(false)
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      {focusMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                      {focusMode ? 'Exit Focus Mode' : 'Focus Mode'}
                    </span>
                  </button>
                  {citedSources.length > 0 && (
                    <a
                      href="#lesson-references"
                      onClick={() => setMenuOpen(false)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <BookMarked className="w-3.5 h-3.5 text-[var(--accent)]" /> References
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">{citedSources.length}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Compact Dropdown Contents Drawer */}
        {tocOpen && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-lg">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2.5 grid sm:grid-cols-2 gap-1 max-h-[50vh] overflow-y-auto">
              {lesson.sections.map((sec, sIdx) => (
                <a
                  key={sIdx}
                  href={`#sec-${sIdx}`}
                  onClick={() => setTocOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--accent)] transition-colors truncate"
                >
                  {toLearnerHeading(sec.heading)}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Editorial Lesson Canvas + Quiet Sticky Desktop Outline */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6 xl:grid xl:grid-cols-[minmax(0,1fr)_220px] xl:gap-10 items-start">
        <div className="max-w-4xl w-full mx-auto xl:mx-0 space-y-6 min-w-0">
        {/* Single Canonical Human-Readable Header */}
        <header className="flex items-start gap-3.5">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
            <ModuleArtwork moduleId={lesson.module_id} className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
                {modTitle}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-muted)]">
                {lesson.difficulty}
              </span>
              {meta && (
                <span className="text-[var(--text-muted)]">~{meta.estimated_minutes} min</span>
              )}
              {isCompleted && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold">
                  Completed
                </span>
              )}
            </div>

            <div className="case-file-kicker">BAZAARPULSE FIELD JOURNAL / CASE {String(idx+1).padStart(2,'0')}</div>
            <h1 className="case-file-title">
              {lesson.title}
            </h1>

            {lesson.prerequisites.length > 0 && (
              <div className="text-xs text-[var(--text-muted)]">
                Builds on:{' '}
                {lesson.prerequisites.map((p, i) => (
                  <React.Fragment key={p}>
                    {i > 0 && ', '}
                    <Link to={`/lesson/${p}`} className="text-[var(--accent)] hover:underline font-medium">
                      {curriculum.lessons.find((l) => l.lesson_id === p)?.title || p}
                    </Link>
                  </React.Fragment>
                ))}
              </div>
            )}

            {/* BazaarPulse Commerce Character Continuity Guide */}
            {(() => {
              const guides: Record<string, { name: string; role: string; focus: string }> = {
                M01: { name: 'Mira Nair', role: 'Junior Analyst', focus: 'Questioning denominators, measurement scales & metric definitions.' },
                M02: { name: 'Arjun Mehta', role: 'Principal Mentor', focus: 'Checking statistical assumptions, base rates & confidence intervals.' },
                M03: { name: 'Mira Nair', role: 'Junior Analyst', focus: 'Building audit-ready spreadsheet models without fragile formulas.' },
                M04: { name: 'Dev Sharma', role: 'Senior Data Engineer', focus: 'Writing grain-safe SQL joins, CTEs & window functions on bazaarpulse.db.' },
                M05: { name: 'Dev Sharma', role: 'Senior Data Engineer', focus: 'Vectorizing Python & Pandas transformations into reproducible scripts.' },
                M06: { name: 'Mira Nair', role: 'Junior Analyst', focus: 'Auditing messy raw orders, MNAR bias & schema drift before modeling.' },
                M07: { name: 'Tara Kapoor', role: 'VP of Growth', focus: 'Designing honest, preattentive visual narratives for executive review.' },
                M08: { name: 'Tara Kapoor', role: 'VP of Growth', focus: 'Governing Star Schemas, DAX filter context & self-serve BI metrics.' },
                M09: { name: 'Tara Kapoor', role: 'VP of Growth', focus: 'Connecting KPI trees & unit economics to commercial decisions.' },
                M10: { name: 'Arjun Mehta', role: 'Principal Mentor', focus: 'Isolating causal lift via CUPED, SRM checks & Difference-in-Differences.' },
                M11: { name: 'Dev Sharma', role: 'Senior Data Engineer', focus: 'Scaling ELT pipelines, dbt contracts & warehouse cost hygiene.' },
                M12: { name: 'Arjun Mehta', role: 'Principal Mentor', focus: 'Enforcing DPDP/GDPR privacy, AI verification & senior analyst craft.' },
              }
              const g = guides[lesson.module_id] || guides.M01
              return (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono-code text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)] font-semibold shrink-0">
                      BazaarPulse Guide
                    </span>
                    <span className="font-semibold text-[var(--text-primary)] shrink-0">{g.name}</span>
                    <span className="text-[var(--text-muted)] hidden sm:inline">· {g.role}</span>
                  </div>
                  <span className="text-[var(--text-secondary)] text-[11px]">{g.focus}</span>
                </div>
              )
            })()}
          </div>
        </header>

        <details className="case-file-index" key={lesson.lesson_id}>
          <summary>Open the investigation index</summary>
          <ol>{lesson.sections.map((section,i)=><li key={i}><a href={`#sec-${i}`}><span>{String(i+1).padStart(2,'0')}</span>{toLearnerHeading(section.heading)}</a></li>)}</ol>
        </details>

        {Exhibit && <Suspense fallback={<div className="lesson-exhibit min-h-48" role="status">Loading field exhibit…</div>}>
          <Exhibit key={lesson.lesson_id} chapter={idx + 1} />
        </Suspense>}

        {/* Personal Notes Drawer */}
        {notesOpen && (
          <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 space-y-2">
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              Personal Study Notes (saved locally)
            </div>
            <textarea
              value={currentNote}
              onChange={(e) => saveNote(lesson.lesson_id, e.target.value)}
              rows={3}
              placeholder="Write key takeaways, SQL patterns, or questions to revisit..."
              className="w-full p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] outline-none focus:border-amber-500"
            />
          </div>
        )}

        {/* Contextual Matching Studio Banner */}
        {STUDIO_LINKS[lesson.module_id] && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
            <div className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <FlaskConical className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <span>Practice hands-on in the matching workspace:</span>
            </div>
            <Link
              to={STUDIO_LINKS[lesson.module_id].to}
              className="text-xs font-semibold text-[var(--accent)] hover:underline shrink-0"
            >
              Open {STUDIO_LINKS[lesson.module_id].label} →
            </Link>
          </div>
        )}

        {/* Visual Storyboard Sections */}
        <div className={`space-y-6 ${textSize === 'lg' ? 'text-[17px] leading-relaxed' : ''}`}>
          <LessonSections lesson={lesson} />
        </div>

        {/* Embedded Quick Knowledge Check — keyed by canonical lesson id so a
            navigation between lessons remounts with completely fresh state. */}
        <QuickKnowledgeCheck key={lesson.lesson_id} lessonId={lesson.lesson_id} moduleId={lesson.module_id} />

        {/* Verified References Section (only when lesson cites primary sources) */}
        {citedSources.length > 0 && (
          <section
            id="lesson-references"
            className="scroll-mt-28 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-3"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
              <BookMarked className="w-3.5 h-3.5" /> Verified Primary References ({citedSources.length})
            </div>
            <ul className="space-y-2.5">
              {citedSources.map((src) => (
                <li
                  key={src.source_id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--text-primary)]">{src.title}</div>
                    <div className="text-[var(--text-muted)] mt-0.5">
                      {src.author_org}
                      {src.access_date ? ` · Verified ${src.access_date}` : ''}
                    </div>
                  </div>
                  {src.url && (
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--accent)] font-semibold hover:underline shrink-0"
                    >
                      Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Prev / Next Lesson Navigation */}
        <nav className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between pt-6 border-t border-[var(--border-subtle)] gap-3">
          {prevLesson ? (
            <Link
              to={`/lesson/${prevLesson.lesson_id}`}
              className="flex items-center gap-2.5 p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--accent)] shrink-0" />
              <div className="min-w-0">
                <div className="text-[11px] text-[var(--text-muted)]">Previous Lesson</div>
                <div className="font-medium text-[var(--text-primary)] line-clamp-2 break-words">{prevLesson.title}</div>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {nextLesson && (
            <Link
              to={`/lesson/${nextLesson.lesson_id}`}
              className="flex items-center justify-end gap-2.5 p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] text-sm text-right transition-colors"
            >
              <div className="min-w-0">
                <div className="text-[11px] text-[var(--text-muted)]">Next Lesson</div>
                <div className="font-medium text-[var(--text-primary)] line-clamp-2 break-words">{nextLesson.title}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
            </Link>
          )}
        </nav>
        </div>

        {/* Quiet Sticky Desktop Outline (xl+) with Scrollspy */}
        <aside
          aria-label="On this page"
          className="hidden xl:block sticky top-28 space-y-2 border-l border-[var(--border-subtle)] pl-4"
        >
          <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)] font-semibold">
            On This Page
          </div>
          <nav className="space-y-1">
            {lesson.sections.map((sec, sIdx) => {
              const active = activeSecIdx === sIdx
              return (
                <a
                  key={sIdx}
                  href={`#sec-${sIdx}`}
                  className={`block py-1 text-xs transition-colors truncate ${
                    active
                      ? 'text-[var(--accent)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {toLearnerHeading(sec.heading)}
                </a>
              )
            })}
          </nav>
        </aside>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[var(--text-primary)] text-[var(--bg-primary)] text-xs font-semibold shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
