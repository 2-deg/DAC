import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckSquare, Square } from 'lucide-react'
import refDocs from '../data/reference_docs.json'
import { RichMarkdown } from '../components/RichMarkdown'
import { useProgress } from '../context/ProgressContext'

const docs = refDocs as Record<string, string>

const PROJECTS = [
  {
    id: 'P1',
    level: 'Beginner',
    title: 'BazaarPulse Q3 Order Cleaning & Executive KPI Workbook',
    deliverable: 'Audited .xlsx + Cleaning Decision Log',
    studioUrl: '/studios?tab=spreadsheet',
  },
  {
    id: 'P2',
    level: 'Beginner',
    title: 'Relational SQL Cohort Retention & Funnel Diagnostics',
    deliverable: 'SQLite CTEs + Cohort Retention Matrix',
    studioUrl: '/studios?tab=sql',
  },
  {
    id: 'P3',
    level: 'Intermediate',
    title: 'Checkout A/B Test SRM Audit & CUPED Variance Reduction',
    deliverable: 'SRM χ² Check + Executive Rollout Memo',
    studioUrl: '/studios?tab=math-stats',
  },
  {
    id: 'P4',
    level: 'Intermediate',
    title: 'Power BI Star Schema & Regional Margin Semantic Model',
    deliverable: 'Star Schema + DAX Measure Spec',
    studioUrl: '/studios?tab=viz-bi',
  },
  {
    id: 'P5',
    level: 'Advanced',
    title: 'Difference-in-Differences Billboard Causal Impact Study',
    deliverable: 'DiD Causal Estimate + Parallel Trends Check',
    studioUrl: '/studios?tab=math-stats',
  },
  {
    id: 'P6',
    level: 'Advanced',
    title: 'End-to-End Inventory Demand Forecasting & Governance Pipeline',
    deliverable: 'Python Pipeline + Data Quality SLA Contract',
    studioUrl: '/studios?tab=python',
  },
]

export const PortfolioPage: React.FC = () => {
  const { state, toggleMilestone } = useProgress()
  const [tab, setTab] = useState<'projects' | 'pathways'>('projects')
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All')

  const visibleProjects = PROJECTS.filter((p) => levelFilter === 'All' || p.level === levelFilter)
  const shippedCount = PROJECTS.filter((p) => state.completedMilestones.includes(p.id)).length

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
            Portfolio Project Centre
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            Build Proof-of-Work Capstones
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
            Ship 6 end-to-end BazaarPulse Commerce capstones — from audited Excel KPI models to causal inference and production analytics pipelines.
          </p>
        </div>
        <div className="space-y-1.5 min-w-[180px]">
          <div className="flex items-center justify-between text-xs font-mono-code">
            <span className="text-[var(--text-muted)]">Capstones Shipped</span>
            <span className="font-semibold text-[var(--accent)]">{shippedCount}/{PROJECTS.length}</span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${Math.round((shippedCount / PROJECTS.length) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Structured Capstone Dossier List */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50">
          <span className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
            Capstone Dossier ({visibleProjects.length})
          </span>
          <div className="flex items-center gap-1">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono-code cursor-pointer transition-colors ${
                  levelFilter === lvl
                    ? 'bg-[var(--accent)] text-white font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {visibleProjects.map((p) => {
            const done = state.completedMilestones.includes(p.id)
            return (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-4 hover:bg-[var(--bg-secondary)]/40 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleMilestone(p.id)}
                  className="flex items-start gap-3 text-left cursor-pointer min-w-0 flex-1"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                  ) : (
                    <Square className="w-4 h-4 text-[var(--text-muted)] mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono-code">
                      <span className="text-[var(--accent)] font-semibold">{p.id}</span>
                      <span className="text-[var(--text-muted)]">· {p.level}</span>
                      <span className="text-[var(--text-muted)] hidden sm:inline">· {p.deliverable}</span>
                    </div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] mt-0.5">{p.title}</div>
                  </div>
                </button>
                <Link
                  to={p.studioUrl}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-xs font-mono-code text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] shrink-0 self-start sm:self-center"
                >
                  Launch Studio <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab('projects')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'projects' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
          }`}
        >
          Full Project Briefs & Rubrics
        </button>
        <button
          onClick={() => setTab('pathways')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'pathways' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
          }`}
        >
          Career Role Pathways
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
        <RichMarkdown content={tab === 'projects' ? docs['portfolio_projects.md'] || '' : docs['role_pathways.md'] || ''} />
      </div>
    </div>
  )
}
