import './editorial-apps.css'
import React, { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, ExternalLink, Eye, X } from 'lucide-react'
import datasets from '../data/dataset_catalog.json'
import datasetPreviews from '../data/dataset_previews.json'
import labSpecsRaw from '../data/interactive_lab_specifications.json'
import sources from '../data/source_registry.json'
import refDocs from '../data/reference_docs.json'
import { RichMarkdown } from '../components/RichMarkdown'

const docs = refDocs as Record<string, string>
const previews = datasetPreviews as Record<
  string,
  { filename: string; columns: string[]; total_rows: number; sample_rows: Record<string, string>[] }
>

interface DatasetItem {
  dataset_id: string
  name: string
  file: string
  row_count: number | string
  license: string
  missingness_summary: string
  known_biases: string
  sha256_checksum?: string
}

interface SourceItem {
  source_id: string
  title: string
  url: string
}

interface LabSpec {
  lab_id?: string
  title?: string
  lesson_id?: string
  learning_objective?: string
  controls?: unknown[]
  edge_cases?: string[]
  accessibility?: string
}

const datasetList = datasets as DatasetItem[]
const sourceList = (Array.isArray(sources) ? sources : (sources as { sources: SourceItem[] }).sources || []) as SourceItem[]
const labSpecs: LabSpec[] = Array.isArray(labSpecsRaw)
  ? labSpecsRaw
  : (labSpecsRaw as { labs?: LabSpec[] }).labs || []

export const ReferencePage: React.FC = () => {
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'datasets'
  const [previewFile, setPreviewFile] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const filteredDatasets = datasetList.filter(
    (d) => !q || `${d.dataset_id} ${d.name} ${d.file} ${d.known_biases}`.toLowerCase().includes(q)
  )
  const filteredSources = sourceList.filter(
    (s) => !q || `${s.source_id} ${s.title} ${s.url}`.toLowerCase().includes(q)
  )
  const activePreview = previewFile ? previews[previewFile] : null

  return (
    <div className="editorial-app archive max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
            Reference & Traceability Library
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            The research archive
          </h1>
        </div>
        <input
          type="search"
          aria-label="Search datasets and sources"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter datasets or sources (e.g. orders, SRC-001)..."
          className="w-full md:w-80 px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      <nav className="archive-index" aria-label="Archive collections">
        {[
          { id: 'datasets', label: `Dataset Catalog (${filteredDatasets.length})` },
          { id: 'labs', label: `Lab Specs (${labSpecs.length})` },
          { id: 'dag', label: 'Prerequisite DAG' },
          { id: 'glossary', label: 'Analytics Glossary' },
          { id: 'sources', label: `Primary Sources (${sourceList.length})` },
          { id: 'audit', label: 'Quality Audit Report' },
        ].map((t) => (
          <button
            key={t.id}
            aria-current={tab===t.id ? 'page' : undefined}
            onClick={() => setParams({ tab: t.id })}
            className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
              tab === t.id ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'datasets' && (
        <div className="space-y-6">
          {activePreview && (
            <div className="rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-elevated)] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono-code text-xs font-semibold text-[var(--accent)]">
                    Live Dataset Preview: {activePreview.filename}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Showing first 10 of {activePreview.total_rows} verified rows · {activePreview.columns.length} columns
                  </div>
                </div>
                <button
                  onClick={() => setPreviewFile(null)}
                  className="p-1.5 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
                <table className="w-full text-xs text-left border-collapse font-mono-code">
                  <thead className="bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                    <tr>
                      {activePreview.columns.map((c) => (
                        <th key={c} className="px-3 py-2 border-b border-[var(--border-subtle)] whitespace-nowrap">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {activePreview.sample_rows.slice(0, 10).map((row, idx) => (
                      <tr key={idx}>
                        {activePreview.columns.map((c) => (
                          <td key={c} className="px-3 py-1.5 text-[var(--text-secondary)] whitespace-nowrap">
                            {row[c] || <span className="italic text-amber-500">NULL</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {datasetList.map((d) => {
              const fname = d.file.split('/').pop() || ''
              const isCsv = fname.endsWith('.csv') && Boolean(previews[fname])
              return (
                <div key={d.dataset_id} className="archive-record space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">{d.dataset_id}</span>
                    <span className="text-xs text-[var(--text-muted)]">{d.row_count} rows</span>
                  </div>
                  <h3 className="font-semibold text-[var(--text-primary)]">{d.name}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{d.missingness_summary}</p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    <strong>Known biases:</strong> {d.known_biases}
                  </p>
                  {d.sha256_checksum && (
                    <div className="font-mono-code text-[10px] text-[var(--text-muted)] truncate">
                      SHA-256: {d.sha256_checksum}
                    </div>
                  )}
                  {isCsv && (
                    <div className="flex items-center gap-4 pt-1">
                      <button
                        onClick={() => setPreviewFile(fname)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--emerald)] hover:underline cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Preview Rows
                      </button>
                      <a
                        href={`/assets/datasets/${fname}`}
                        download
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" /> Download CSV
                      </a>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'labs' && (
        <div className="grid md:grid-cols-2 gap-4">
          {labSpecs.map((lab, idx) => (
            <div key={lab.lab_id || idx} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">
                  {lab.lab_id || `LAB-0${idx + 1}`}
                </span>
                {lab.lesson_id && <span className="font-mono-code text-xs text-[var(--text-muted)]">{lab.lesson_id}</span>}
              </div>
              <h3 className="font-semibold text-[var(--text-primary)]">{lab.title}</h3>
              {lab.learning_objective && (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{lab.learning_objective}</p>
              )}
              {lab.accessibility && (
                <div className="text-[11px] text-[var(--emerald)]">WCAG / Accessibility: {lab.accessibility}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'dag' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={docs['prerequisite_dag.md'] || ''} />
        </div>
      )}

      {tab === 'glossary' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={docs['glossary.md'] || ''} />
        </div>
      )}

      {tab === 'sources' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {filteredSources.map((s) => (
            <a
              key={s.source_id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] transition-colors flex items-start justify-between gap-3"
            >
              <div>
                <div className="font-mono-code text-xs text-[var(--accent)] font-semibold">{s.source_id}</div>
                <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{s.title}</div>
                <div className="text-xs text-[var(--text-muted)] mt-1 truncate max-w-md">{s.url}</div>
              </div>
              <ExternalLink className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            </a>
          ))}
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={docs['AUDIT_REPORT.md'] || ''} />
        </div>
      )}
    </div>
  )
}
