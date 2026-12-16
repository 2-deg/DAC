import React, { useState, useRef, useEffect } from 'react'
import { ExternalLink, BookMarked, X } from 'lucide-react'
import sourceRegistryRaw from '../data/source_registry.json'

export interface VerifiedSource {
  source_id: string
  title: string
  author_org: string
  url: string
  access_date?: string
  license?: string
  verification_status?: string
  claims_supported?: string[]
}

const SOURCES: VerifiedSource[] = Array.isArray(sourceRegistryRaw)
  ? (sourceRegistryRaw as VerifiedSource[])
  : []

export const SOURCE_MAP: Record<string, VerifiedSource> = Object.fromEntries(
  SOURCES.map((s) => [s.source_id, s])
)

export function extractCitedSources(text: string): VerifiedSource[] {
  const matches = text.match(/\bSRC-\d{3}\b/g) || []
  const uniqueIds = Array.from(new Set(matches))
  return uniqueIds.map((id) => SOURCE_MAP[id]).filter(Boolean)
}

export const CitationBadge: React.FC<{ sourceId: string }> = ({ sourceId }) => {
  const source = SOURCE_MAP[sourceId]
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  if (!source) {
    return (
      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-mono-code bg-[var(--bg-secondary)] text-[var(--text-muted)]">
        {sourceId}
      </span>
    )
  }

  const shortOrg = source.author_org.split('(')[0].trim().split(' ').slice(0, 2).join(' ')

  return (
    <span ref={ref} className="relative inline-block align-baseline mx-0.5">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px] font-medium bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors cursor-pointer"
        title={source.title}
        aria-expanded={open}
      >
        <BookMarked className="w-3 h-3 shrink-0" />
        <span>{shortOrg}</span>
      </button>

      {open && (
        <span
          role="dialog"
          aria-label={`Source citation: ${source.title}`}
          className="absolute z-50 left-0 sm:left-auto sm:right-0 mt-1.5 w-72 sm:w-80 p-3.5 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-xl text-left block"
        >
          <span className="flex items-start justify-between gap-2 mb-1.5">
            <span className="text-[10px] font-mono-code uppercase tracking-wider text-[var(--accent)] font-semibold">
              Verified Primary Source
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Close citation"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <span className="block text-xs font-semibold text-[var(--text-primary)] leading-snug">
            {source.title}
          </span>
          <span className="block text-[11px] text-[var(--text-secondary)] mt-1">
            {source.author_org}
            {source.access_date ? ` · Verified ${source.access_date}` : ''}
          </span>
          {source.url && (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              Open Official Documentation <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </span>
      )}
    </span>
  )
}
