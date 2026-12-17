import React, { useEffect, useId, useState } from 'react'
import mermaid from 'mermaid'
import { Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export const MermaidDiagram: React.FC<{ code: string }> = ({ code }) => {
  const { theme } = useTheme()
  const reactId = useId().replace(/:/g, '')
  const [svg, setSvg] = useState<string>('')
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    if (!fullscreen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fullscreen])

  useEffect(() => {
    let active = true
    mermaid.initialize({
      startOnLoad: false,
      theme: theme === 'dark' ? 'dark' : 'neutral',
      securityLevel: 'loose',
      fontFamily: 'Inter, system-ui, sans-serif',
      flowchart: { useMaxWidth: true, htmlLabels: true, curve: 'basis' },
    })

    ;(async () => {
      const renderId = `mmd-${reactId}-${theme}`
      try {
        const cleanCode = code.trim()
        const { svg: rendered } = await mermaid.render(renderId, cleanCode)
        if (active) {
          setSvg(rendered)
          setFailed(false)
        }
      } catch {
        if (active) setFailed(true)
      } finally {
        // Prevent Mermaid from leaving orphan temporary containers below the footer
        document.getElementById(`d${renderId}`)?.remove()
      }
    })()

    return () => {
      active = false
    }
  }, [code, theme, reactId])

  if (failed) {
    return (
      <div className="my-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-4 text-xs text-[var(--text-muted)]">
        Visual diagram preview unavailable for this block.
      </div>
    )
  }

  const controls = (
    <div className="flex items-center justify-between gap-2 mb-3">
      <span className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)] font-semibold">
        Visual Diagram
      </span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
          className="p-1.5 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          aria-label="Zoom out diagram"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="text-[11px] font-mono-code text-[var(--text-muted)] min-w-[38px] text-center">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))}
          className="p-1.5 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          aria-label="Zoom in diagram"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        {zoom !== 1 && (
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="p-1.5 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Reset zoom"
            title="Reset zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setFullscreen((f) => !f)}
          className="p-1.5 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen diagram'}
          title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  )

  const diagramBody = svg ? (
    <div className="overflow-auto">
      <div
        className="flex justify-center origin-top transition-transform duration-150 [&_svg]:max-w-full [&_svg]:h-auto"
        style={{ transform: `scale(${zoom})`, minHeight: zoom > 1 ? `${Math.round(220 * zoom)}px` : undefined }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    </div>
  ) : (
    <div className="h-24 flex items-center justify-center text-xs text-[var(--text-muted)] animate-pulse">
      Rendering diagram...
    </div>
  )

  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-[var(--bg-primary)]/95 backdrop-blur-md p-4 sm:p-8 flex flex-col">
        {controls}
        <div className="flex-1 overflow-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 flex items-center justify-center">
          {diagramBody}
        </div>
      </div>
    )
  }

  return (
    <div className="my-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 sm:p-5">
      {controls}
      {diagramBody}
    </div>
  )
}
