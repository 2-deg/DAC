import React, { Suspense, useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { Check, Copy } from 'lucide-react'
import { CitationBadge } from './CitationBadge'

const LazyMermaidDiagram = React.lazy(() =>
  import('./MermaidDiagram').then((m) => ({ default: m.MermaidDiagram }))
)

/**
 * Safely escape unescaped pipe characters inside inline math ($...$)
 * on Markdown table lines so remark-gfm never splits a table cell on
 * math expressions like $P(A|B)$ or $|x|$.
 */
function normalizeMarkdownForAst(raw: string): string {
  return raw
    .split('\n')
    .map((line) => {
      if (!line.trim().startsWith('|')) return line
      // Replace unescaped '|' inside $...$ with '\\mid ' or '\\vert '
      return line.replace(/\$([^$\n]+)\$/g, (_match, inner: string) => {
        const safeInner = inner.replace(/(?<!\\)\|/g, '\\vert ')
        return `$${safeInner}$`
      })
    })
    .join('\n')
}

/**
 * Replace raw internal citation IDs like SRC-008 with interactive CitationBadge elements
 * inside rendered text nodes.
 */
function injectCitations(children: React.ReactNode): React.ReactNode {
  return React.Children.map(children, (child) => {
    if (typeof child !== 'string') return child
    if (!/\bSRC-\d{3}\b/.test(child)) return child
    const parts = child.split(/(\(?\[?SRC-\d{3}\]?\)?)/g)
    return parts.map((part, idx) => {
      const m = part.match(/SRC-\d{3}/)
      if (m) {
        return <CitationBadge key={idx} sourceId={m[0]} />
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>
    })
  })
}

function DeferredDiagram({ code }: { code: string }) {
  const region = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const nearViewport = useRef(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (visible || !region.current) return
    if (!('IntersectionObserver' in window)) { setVisible(true); return }
    const observer = new IntersectionObserver(entries => {
      nearViewport.current = entries.some(entry => entry.isIntersecting)
      // Tabbing to the trigger can scroll it into view. Keep the trigger in
      // place until activation or blur, including between Space down and up.
      if (nearViewport.current && document.activeElement !== trigger.current) setVisible(true)
    }, { rootMargin: '320px 0px' })
    observer.observe(region.current)
    return () => observer.disconnect()
  }, [visible])
  return <div ref={region} className="diagram-slot" role="region" aria-label="Visual diagram" tabIndex={-1}>
    {visible ? <Suspense fallback={<p role="status" className="diagram-placeholder">Loading visual diagram…</p>}>
      <LazyMermaidDiagram code={code} />
    </Suspense> : <div className="diagram-placeholder"><button
      ref={trigger}
      type="button"
      onBlur={() => { if (nearViewport.current) setVisible(true) }}
      onClick={() => {
        region.current?.focus()
        setVisible(true)
      }}
    >Load visual diagram</button></div>}
  </div>
}

const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  if (lang === 'mermaid') return <DeferredDiagram code={code} />

  return (
    <div className="my-4 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--code-bg)] text-[var(--code-text)]">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 text-[11px] text-slate-400">
        <span className="font-mono-code uppercase tracking-wider">{lang || 'code'}</span>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre tabIndex={0} aria-label="Scrollable code sample" className="p-3.5 overflow-x-auto font-mono-code text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export const RichMarkdown: React.FC<{ content: string; className?: string }> = ({
  content,
  className = '',
}) => {
  const normalized = React.useMemo(() => normalizeMarkdownForAst(content || ''), [content])

  return (
    <div className={`rich-markdown min-w-0 break-words ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-6 mb-3 leading-tight">
              {injectCitations(children)}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] mt-6 mb-2.5 leading-snug">
              {injectCitations(children)}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] mt-5 mb-2 leading-snug">
              {injectCitations(children)}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-sm sm:text-base font-semibold text-[var(--text-primary)] mt-4 mb-1.5">
              {injectCitations(children)}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[var(--text-secondary)] my-3">
              {injectCitations(children)}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc pl-5 my-3 space-y-1.5 text-[15px] sm:text-[16px] leading-[1.65] text-[var(--text-secondary)]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal pl-5 my-3 space-y-1.5 text-[15px] sm:text-[16px] leading-[1.65] text-[var(--text-secondary)]">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="pl-0.5">{injectCitations(children)}</li>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[var(--text-primary)]">
              {injectCitations(children)}
            </strong>
          ),
          em: ({ children }) => (
            <em className="italic text-[var(--text-primary)]">
              {injectCitations(children)}
            </em>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 pl-4 border-l-3 border-[var(--accent)] bg-[var(--bg-secondary)]/50 py-2.5 pr-4 rounded-r-xl text-[var(--text-secondary)]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-6 border-[var(--border-subtle)]" />,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] underline underline-offset-2 hover:opacity-80 break-words"
            >
              {children}
            </a>
          ),
          img: ({ src, alt }) => (
            <img
              src={src}
              alt={alt || ''}
              loading="lazy"
              className="my-4 max-w-full h-auto rounded-xl border border-[var(--border-subtle)]"
            />
          ),
          pre: ({ children }) => <>{children}</>,
          code: ({ className: codeClassName, children, ...props }) => {
            const match = /language-(\w+)/.exec(codeClassName || '')
            const text = String(children).replace(/\n$/, '')
            const isBlock = Boolean(match) || text.includes('\n')
            if (isBlock) {
              return <CodeBlock lang={(match?.[1] || '').toLowerCase()} code={text} />
            }
            return (
              <code
                {...props}
                className="font-mono-code text-[0.84em] px-1.5 py-0.5 rounded bg-[var(--bg-secondary)] border border-[var(--border-subtle)] text-[var(--accent)] break-words"
              >
                {children}
              </code>
            )
          },
          table: ({ children }) => (
            <div
              role="region"
              aria-label="Scrollable data table"
              tabIndex={0}
              className="my-4 w-full overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-xs focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            >
              <table className="w-full text-[13px] sm:text-sm text-left border-collapse min-w-[480px]">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[var(--bg-secondary)] text-[var(--text-primary)]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-[var(--bg-secondary)]/45 transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th
              scope="col"
              className="px-3 py-2.5 font-semibold text-xs uppercase tracking-wide text-[var(--text-primary)] border-b border-[var(--border-subtle)] first:sticky first:left-0 first:bg-[var(--bg-secondary)] first:z-10"
            >
              {injectCitations(children)}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2.5 text-[var(--text-secondary)] align-top leading-snug first:sticky first:left-0 first:bg-[var(--bg-elevated)] first:font-medium first:text-[var(--text-primary)] first:z-10">
              {injectCitations(children)}
            </td>
          ),
        }}
      >
        {normalized}
      </ReactMarkdown>
    </div>
  )
}
