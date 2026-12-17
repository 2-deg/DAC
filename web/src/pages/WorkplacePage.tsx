import React, { useState } from 'react'
import { Briefcase, CheckCircle2, Download } from 'lucide-react'
import refDocs from '../data/reference_docs.json'
import expanded from '../data/expanded_content.json'
import { RichMarkdown } from '../components/RichMarkdown'
import { useProgress } from '../context/ProgressContext'

const docs = refDocs as Record<string, string>
const caseStudies = expanded.case_studies

const TICKETS = [
  { id: 'TKT-01', title: 'Investigate Q3 Delivery SLA & Rating Drop', owner: 'Tara (VP Growth)', dataset: 'bazaarpulse_orders_raw.csv' },
  { id: 'TKT-02', title: 'Audit Checkout A/B Test SRM & Conversion Lift', owner: 'Dr. Rao (Principal Statistician)', dataset: 'bazaarpulse_ab_test_checkout.csv' },
  { id: 'TKT-03', title: 'Executive BI Star Schema & Regional Margin KPIs', owner: 'Kabir (Senior Analytics Lead)', dataset: 'bazaarpulse_orders_clean.csv' },
]

export const WorkplacePage: React.FC = () => {
  const { state, toggleTicket } = useProgress()
  const [tab, setTab] = useState<'tickets' | 'cases' | 'bi-spec'>('tickets')

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-[var(--emerald)]">
          <Briefcase className="w-3.5 h-3.5" /> BazaarPulse Commerce HQ
        </div>
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
          Virtual Analyst Workplace
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
          Work through real stakeholder tickets with ambiguous business briefs, raw CSV datasets, SQLite tables, and verified executive reference solutions.
        </p>
      </div>

      {/* Interactive Ticket Tracker */}
      <div className="grid md:grid-cols-3 gap-4">
        {TICKETS.map((t) => {
          const done = state.completedTickets.includes(t.id)
          return (
            <div key={t.id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">{t.id}</span>
                  <button
                    onClick={() => toggleTicket(t.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      done ? 'bg-emerald-600 text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> {done ? 'Resolved' : 'Mark Resolved'}
                  </button>
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mt-2">{t.title}</h3>
                <div className="text-xs text-[var(--text-muted)] mt-1">Stakeholder: {t.owner}</div>
              </div>
              <a
                href={`/assets/datasets/${t.dataset}`}
                download
                className="inline-flex items-center gap-1.5 text-xs font-mono-code text-[var(--accent)] hover:underline"
              >
                <Download className="w-3.5 h-3.5" /> {t.dataset}
              </a>
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('tickets')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'tickets' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
          }`}
        >
          Stakeholder Tickets & Solutions
        </button>
        <button
          onClick={() => setTab('cases')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'cases' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
          }`}
        >
          Industry Case Studies ({caseStudies.length})
        </button>
        <button
          onClick={() => setTab('bi-spec')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
            tab === 'bi-spec' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-secondary)] text-[var(--text-secondary)]'
          }`}
        >
          BazaarPulse BI Dashboard Spec
        </button>
      </div>

      {tab === 'cases' ? (
        <div className="grid md:grid-cols-2 gap-4">
          {caseStudies.map((cs) => (
            <div key={cs.id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">
                  {cs.id} · {cs.industry}
                </span>
                <span
                  className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium ${
                    cs.type.startsWith('Verified')
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                  }`}
                >
                  {cs.type}
                </span>
              </div>
              <h3 className="font-semibold text-[var(--text-primary)]">{cs.title}</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                <strong>Problem:</strong> {cs.problem}
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                <strong>Methods:</strong> {cs.methods}
              </p>
              <div className="p-3 rounded-xl bg-[var(--bg-secondary)] text-xs text-[var(--text-primary)] leading-relaxed">
                <strong>Key Insight:</strong> {cs.key_insight}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 sm:p-9">
          <RichMarkdown content={tab === 'tickets' ? docs['virtual_workplace_tickets.md'] || '' : docs['bazaarpulse_bi_dashboard_spec.md'] || ''} />
        </div>
      )}
    </div>
  )
}
