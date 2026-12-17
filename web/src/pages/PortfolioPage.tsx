import React, { useState } from 'react'
import { CheckSquare, Square } from 'lucide-react'
import refDocs from '../data/reference_docs.json'
import { RichMarkdown } from '../components/RichMarkdown'
import { useProgress } from '../context/ProgressContext'

const docs = refDocs as Record<string, string>

const PROJECTS = [
  { id: 'P1', level: 'Beginner', title: 'BazaarPulse Q3 Order Cleaning & Executive KPI Workbook' },
  { id: 'P2', level: 'Beginner', title: 'Relational SQL Cohort Retention & Funnel Diagnostics' },
  { id: 'P3', level: 'Intermediate', title: 'Checkout A/B Test SRM Audit & CUPED Variance Reduction' },
  { id: 'P4', level: 'Intermediate', title: 'Power BI Star Schema & Regional Margin Semantic Model' },
  { id: 'P5', level: 'Advanced', title: 'Difference-in-Differences Billboard Causal Impact Study' },
  { id: 'P6', level: 'Advanced', title: 'End-to-End Inventory Demand Forecasting & Governance Pipeline' },
]

export const PortfolioPage: React.FC = () => {
  const { state, toggleMilestone } = useProgress()
  const [tab, setTab] = useState<'projects' | 'pathways'>('projects')

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <div className="text-xs font-mono-code uppercase tracking-wider text-[var(--accent)]">
          Portfolio Project Centre
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          Build Proof-of-Work Capstones
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
          Track your progress across 6 end-to-end portfolio projects — from clean Excel KPI models to causal inference and production analytics pipelines.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROJECTS.map((p) => {
          const done = state.completedMilestones.includes(p.id)
          return (
            <button
              key={p.id}
              onClick={() => toggleMilestone(p.id)}
              className={`p-5 rounded-2xl border text-left transition-all cursor-pointer space-y-2 ${
                done
                  ? 'border-emerald-500/50 bg-emerald-500/10'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--accent)]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">
                  {p.id} · {p.level}
                </span>
                {done ? (
                  <CheckSquare className="w-4 h-4 text-emerald-500" />
                ) : (
                  <Square className="w-4 h-4 text-[var(--text-muted)]" />
                )}
              </div>
              <div className="text-sm font-semibold text-[var(--text-primary)] leading-snug">{p.title}</div>
            </button>
          )
        })}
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
