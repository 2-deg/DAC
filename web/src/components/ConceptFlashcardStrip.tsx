import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCw, Sparkles } from 'lucide-react'
import expandedRaw from '../data/expanded_content.json'

interface Flashcard {
  id: string
  module: string
  front: string
  back: string
}

const CARDS: Flashcard[] = (expandedRaw as { flashcards?: Flashcard[] }).flashcards || []

export const ConceptFlashcardStrip: React.FC = () => {
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  if (CARDS.length === 0) return null
  const card = CARDS[idx]

  const go = (delta: number) => {
    setFlipped(false)
    setIdx((i) => (i + delta + CARDS.length) % CARDS.length)
  }

  return (
    <section className="premium-card rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
          <Sparkles className="w-3.5 h-3.5" /> 30-Second Concept Flashcards
        </div>
        <span className="text-xs font-mono-code text-[var(--text-muted)]">
          {idx + 1} / {CARDS.length} · {card.module}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] hover:border-[var(--accent)] transition-all p-5 sm:p-6 min-h-[120px] flex flex-col justify-between gap-3 cursor-pointer"
      >
        <div className="flex items-center justify-between text-[11px] font-mono-code uppercase tracking-wider">
          <span className={flipped ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-[var(--accent)] font-semibold'}>
            {flipped ? 'Answer / Intuition' : 'Question · Tap to flip'}
          </span>
          <RotateCw className="w-3.5 h-3.5 text-[var(--text-muted)]" />
        </div>
        <p className="text-sm sm:text-base font-medium text-[var(--text-primary)] leading-relaxed">
          {flipped ? card.back : card.front}
        </p>
      </button>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => go(-1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </button>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[var(--accent)] text-white hover:opacity-90 cursor-pointer"
        >
          {flipped ? 'Show Question' : 'Flip Card'}
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  )
}
