import './editorial-apps.css'
import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BookOpen,
  Users,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Search,
  AlertTriangle,
  Lightbulb,
  ArrowUpRight,
  LayoutGrid,
  Maximize2,
} from 'lucide-react'
import storyboardsRaw from '../data/comic_and_doodle_storyboards.json'
import refDocs from '../data/reference_docs.json'
import { RichMarkdown } from '../components/RichMarkdown'
import { CharacterAvatar } from '../components/BazaarPulseIllustrations'

interface Storyboard {
  storyboard_id: string
  lesson_id: string
  scene: string
  characters?: string[]
  dialogue?: string
  data_state?: string
  visual_focus?: string
  caption?: string
  alt_text?: string
}

interface AnalogyItem {
  id: string
  module: string
  concept: string
  analogy: string
  limit: string
}

interface MarkdownSection {
  id: string
  title: string
  shortTitle: string
  content: string
}

const storyboards: Storyboard[] = Array.isArray(storyboardsRaw)
  ? (storyboardsRaw as Storyboard[])
  : ((storyboardsRaw as { storyboards?: Storyboard[] }).storyboards || [])

const docs = refDocs as Record<string, string>

function parseCharacterSections(md: string): MarkdownSection[] {
  const parts = md.split(/^## /m)
  return parts.slice(1).map((part, idx) => {
    const firstNewline = part.indexOf('\n')
    const title = (firstNewline === -1 ? part : part.slice(0, firstNewline)).trim()
    const body = firstNewline === -1 ? '' : part.slice(firstNewline + 1).trim()
    const shortTitle = title.replace(/^\d+\.\s*/, '').split('(')[0].trim()
    return {
      id: `char-sec-${idx + 1}`,
      title,
      shortTitle,
      content: `## ${title}\n\n${body}`,
    }
  })
}

function parseAnalogies(md: string): AnalogyItem[] {
  const rows: AnalogyItem[] = []
  for (const line of md.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed.startsWith('| `AN-')) continue
    const cols = trimmed
      .split('|')
      .map((c) => c.trim().replace(/^`|`$/g, ''))
      .filter(Boolean)
    if (cols.length >= 5) {
      rows.push({
        id: cols[0],
        module: cols[1],
        concept: cols[2],
        analogy: cols[3],
        limit: cols[4],
      })
    }
  }
  return rows
}

function splitDialogueLines(dialogue: string): Array<{ speaker?: string; text: string }> {
  // Split on patterns like "Mira: '...' Arjun: '...'" while preserving readability
  const regex = /([A-Z][a-z]+):\s*['"]([^'"]+)['"]/g
  const matches: Array<{ speaker?: string; text: string }> = []
  let lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = regex.exec(dialogue)) !== null) {
    if (match.index > lastIndex) {
      const between = dialogue.slice(lastIndex, match.index).trim()
      if (between) matches.push({ text: between })
    }
    matches.push({ speaker: match[1], text: match[2] })
    lastIndex = regex.lastIndex
  }
  if (lastIndex < dialogue.length) {
    const tail = dialogue.slice(lastIndex).trim()
    if (tail) matches.push({ text: tail })
  }
  return matches.length > 0 ? matches : [{ text: dialogue }]
}

export const StoriesPage: React.FC = () => {
  const [lens,setLens] = useState(0)
  const [tab, setTab] = useState<'comics' | 'characters' | 'analogies'>('comics')

  // Comic Storyboards state
  const [activeComicIdx, setActiveComicIdx] = useState(0)
  const [comicViewMode, setComicViewMode] = useState<'focus' | 'all'>('focus')

  // Character Bible state
  const characterSections = useMemo(
    () => parseCharacterSections(docs['character_bible_and_story_arcs.md'] || ''),
    []
  )
  const [activeCharSec, setActiveCharSec] = useState<string>('all')

  // Visual Analogies state
  const analogies = useMemo(
    () => parseAnalogies(docs['visual_analogies_catalog.md'] || ''),
    []
  )
  const [analogyQuery, setAnalogyQuery] = useState('')
  const [analogyModule, setAnalogyModule] = useState<string>('ALL')
  const [selectedAnalogyId, setSelectedAnalogyId] = useState<string | null>(null)

  const analogyModules = useMemo(
    () => ['ALL', ...Array.from(new Set(analogies.map((a) => a.module)))],
    [analogies]
  )

  const filteredAnalogies = useMemo(() => {
    const q = analogyQuery.trim().toLowerCase()
    return analogies.filter((a) => {
      if (analogyModule !== 'ALL' && a.module !== analogyModule) return false
      if (!q) return true
      return (
        a.id.toLowerCase().includes(q) ||
        a.module.toLowerCase().includes(q) ||
        a.concept.toLowerCase().includes(q) ||
        a.analogy.toLowerCase().includes(q) ||
        a.limit.toLowerCase().includes(q)
      )
    })
  }, [analogies, analogyModule, analogyQuery])

  const renderStoryboardCard = (sb: Storyboard, idx: number) => {
    const lines = sb.dialogue ? splitDialogueLines(sb.dialogue) : []
    return (
      <div
        key={sb.storyboard_id || idx}
        className="story-sheet space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-code text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
                {sb.storyboard_id}
              </span>
              {sb.lesson_id && (
                <span className="font-mono-code text-xs px-2.5 py-1 rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                  {sb.lesson_id}
                </span>
              )}
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[var(--text-primary)]">
              {sb.scene}
            </h2>
          </div>

          {sb.lesson_id && (
            <Link
              to={`/lesson/${sb.lesson_id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--accent)] hover:text-white transition-colors"
            >
              Open Lesson <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* Characters */}
        {sb.characters && sb.characters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
              Cast:
            </span>
            {sb.characters.map((ch) => (
              <span
                key={ch}
                className="inline-flex items-center gap-1.5 text-xs font-medium pl-1 pr-2.5 py-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)]"
              >
                <CharacterAvatar name={ch} className="w-5 h-5" />
                {ch}
              </span>
            ))}
          </div>
        )}

        {/* Dialogue Speech Bubbles */}
        {lines.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {lines.map((line, lIdx) => (
              <div
                key={lIdx}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 flex flex-col justify-between space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--text-primary)] text-[var(--bg-primary)]">
                    {line.speaker || `Panel ${lIdx + 1}`}
                  </span>
                  <span className="text-[10px] font-mono-code text-[var(--text-muted)]">
                    Beat {lIdx + 1}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-primary)] leading-relaxed">
                  {line.speaker ? `“${line.text}”` : line.text}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Data State & Visual Focus */}
        <div className="grid md:grid-cols-2 gap-4">
          {sb.data_state && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 space-y-1.5">
              <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
                Live Data State
              </div>
              <div className="font-mono-code text-xs text-[var(--text-primary)] leading-relaxed">
                {sb.data_state}
              </div>
            </div>
          )}
          {sb.visual_focus && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 space-y-1.5">
              <div className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                Visual Focus
              </div>
              <div className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {sb.visual_focus}
              </div>
            </div>
          )}
        </div>

        {/* Takeaway Caption */}
        {sb.caption && (
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4 flex items-start gap-3">
            <Lightbulb className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-[11px] font-mono-code uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-semibold">
                Key Takeaway
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)] mt-0.5">
                {sb.caption}
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="editorial-app stories-edition max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
          Visual Storytelling & Intuition
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          The BazaarPulse story room
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
          Complex analytical traps — SQL NULL three-valued logic, Simpson&apos;s Paradox, Sample Ratio Mismatch, and Join Explosions — told through BazaarPulse workplace storyboards and visual metaphors.
        </p>
      </div>

      <section className="story-lens" aria-label="A scene told from three perspectives">
        <svg viewBox="0 0 260 150" aria-hidden="true"><path d="M18 122H242M131 18v104" stroke="#72a68a" strokeDasharray="4 5"/>{[53,130,207].map((x,i)=><g key={x} stroke={i===lens?'#f2cb82':'#bcedc7'} strokeWidth={i===lens?4:2} fill="none"><circle cx={x} cy={54} r={13}/><path d={`M${x} 68v30m-18-14 18-9 18 9m-13 36 13-22 13 22`}/></g>)}</svg>
        <div><small>OPENING SCENE / A METRIC GOES TO REVIEW</small><div className="exhibit-choices">{['Mira','Arjun','Tara'].map((name,i)=><button key={name} type="button" aria-pressed={i===lens} onClick={()=>setLens(i)}>{name}</button>)}</div><p aria-live="polite">{['I can reproduce the number. Next I need to check whether the denominator matches the question.','Show me which rows were excluded, and what would change the conclusion.','Tell me which decision this supports, and what we should verify before acting.'][lens]}</p></div>
      </section>

      {/* Sticky Top-Level Section Switcher */}
      <div className="sticky top-14 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-3 bg-[var(--bg-primary)]/90 backdrop-blur-md border-y border-[var(--border-subtle)]">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            {
              id: 'comics' as const,
              label: `Comic Storyboards (${storyboards.length})`,
              desc: '6 visual workplace traps',
              icon: BookOpen,
            },
            {
              id: 'characters' as const,
              label: 'Character Bible & Arcs',
              desc: `${characterSections.length} reference sections`,
              icon: Users,
            },
            {
              id: 'analogies' as const,
              label: `${analogies.length || 12} Visual Analogies & Limits`,
              desc: 'Intuition + breakdown limits',
              icon: Sparkles,
            },
          ].map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                  active
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[var(--accent)]'}`} />
                <div className="min-w-0">
                  <div className="text-xs font-semibold truncate">{t.label}</div>
                  <div className={`text-[11px] truncate ${active ? 'text-white/80' : 'text-[var(--text-muted)]'}`}>
                    {t.desc}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* TAB 1: COMIC STORYBOARDS */}
      {tab === 'comics' && (
        <div className="space-y-6">
          {/* Quick-Jump Bar + View Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {storyboards.map((sb, idx) => {
                const isSelected = comicViewMode === 'focus' && activeComicIdx === idx
                return (
                  <button
                    key={sb.storyboard_id || idx}
                    onClick={() => {
                      setActiveComicIdx(idx)
                      setComicViewMode('focus')
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono-code font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {sb.storyboard_id}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setComicViewMode('focus')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                  comicViewMode === 'focus'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" /> Focus
              </button>
              <button
                onClick={() => setComicViewMode('all')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                  comicViewMode === 'all'
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> All ({storyboards.length})
              </button>
            </div>
          </div>

          {comicViewMode === 'focus' && storyboards[activeComicIdx] ? (
            <div className="space-y-4">
              {renderStoryboardCard(storyboards[activeComicIdx], activeComicIdx)}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setActiveComicIdx((i) => Math.max(0, i - 1))}
                  disabled={activeComicIdx === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" /> Previous Storyboard
                </button>
                <span className="text-xs font-mono-code text-[var(--text-muted)]">
                  {activeComicIdx + 1} / {storyboards.length}
                </span>
                <button
                  onClick={() => setActiveComicIdx((i) => Math.min(storyboards.length - 1, i + 1))}
                  disabled={activeComicIdx === storyboards.length - 1}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next Storyboard <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {storyboards.map((sb, idx) => renderStoryboardCard(sb, idx))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CHARACTER BIBLE & ARCS */}
      {tab === 'characters' && (
        <div className="space-y-6">
          {/* Section Quick-Jump Pills */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <button
              onClick={() => setActiveCharSec('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeCharSec === 'all'
                  ? 'bg-[var(--accent)] text-white'
                  : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All Sections ({characterSections.length})
            </button>
            {characterSections.map((sec, i) => (
              <button
                key={sec.id}
                onClick={() => setActiveCharSec(sec.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  activeCharSec === sec.id
                    ? 'bg-[var(--accent)] text-white'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {i + 1}. {sec.shortTitle}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
            {activeCharSec === 'all' ? (
              <RichMarkdown content={docs['character_bible_and_story_arcs.md'] || ''} />
            ) : (
              <RichMarkdown
                content={
                  characterSections.find((s) => s.id === activeCharSec)?.content || ''
                }
              />
            )}
          </div>
        </div>
      )}

      {/* TAB 3: 12 VISUAL ANALOGIES & LIMITS */}
      {tab === 'analogies' && (
        <div className="space-y-6">
          {/* Search + Module Filter + Quick-Jump IDs */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={analogyQuery}
                  onChange={(e) => {
                    setAnalogyQuery(e.target.value)
                    setSelectedAnalogyId(null)
                  }}
                  placeholder="Search analogies by concept, module, or trap (e.g. NULL, CUPED, DAX)..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl text-xs bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {analogyModules.map((mod) => (
                  <button
                    key={mod}
                    onClick={() => {
                      setAnalogyModule(mod)
                      setSelectedAnalogyId(null)
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono-code font-semibold cursor-pointer ${
                      analogyModule === mod
                        ? 'bg-[var(--accent)] text-white'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {mod}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick-Jump ID strip */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
              <span className="text-[11px] font-mono-code text-[var(--text-muted)] mr-1">
                Jump:
              </span>
              <button
                onClick={() => setSelectedAnalogyId(null)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold cursor-pointer ${
                  selectedAnalogyId === null
                    ? 'bg-[var(--text-primary)] text-[var(--bg-primary)]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                }`}
              >
                All ({filteredAnalogies.length})
              </button>
              {analogies.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    setAnalogyModule('ALL')
                    setAnalogyQuery('')
                    setSelectedAnalogyId(a.id)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-code font-semibold cursor-pointer ${
                    selectedAnalogyId === a.id
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {a.id}
                </button>
              ))}
            </div>
          </div>

          {/* Analogy Cards */}
          <div className="grid md:grid-cols-2 gap-4">
            {(selectedAnalogyId
              ? analogies.filter((a) => a.id === selectedAnalogyId)
              : filteredAnalogies
            ).map((item) => (
              <div
                key={item.id}
                className="premium-card rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono-code text-xs font-bold px-2.5 py-0.5 rounded-full bg-[var(--accent)]/12 text-[var(--accent)]">
                      {item.id}
                    </span>
                    <span className="font-mono-code text-xs px-2 py-0.5 rounded-full bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
                      {item.module}
                    </span>
                  </div>
                </div>

                <h3 className="font-editorial text-xl text-[var(--text-primary)]">
                  {item.concept}
                </h3>

                <div className="space-y-2.5">
                  <div className="rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold mb-1">
                      <Lightbulb className="w-3.5 h-3.5" /> Core Visual Analogy
                    </div>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {item.analogy}
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-500/8 border border-amber-500/25 p-3.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-mono-code uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold mb-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Where It Breaks Down
                    </div>
                    <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                      {item.limit}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredAnalogies.length === 0 && !selectedAnalogyId && (
            <div className="text-center py-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-sm text-[var(--text-muted)]">
              No analogies match &ldquo;{analogyQuery}&rdquo;. Try clearing the search or switching module filter.
            </div>
          )}
        </div>
      )}
    </div>
  )
}
