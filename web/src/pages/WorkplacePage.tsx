import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Briefcase, CheckCircle2, Download } from 'lucide-react'
import refDocs from '../data/reference_docs.json'
import expanded from '../data/expanded_content.json'
import { RichMarkdown } from '../components/RichMarkdown'
import { useProgress } from '../context/ProgressContext'

const docs = refDocs as Record<string, string>
const caseStudies = expanded.case_studies

const TICKETS = [
  {
    id: 'TKT-01',
    priority: 'P1 · Urgent',
    title: 'Investigate Q3 Delivery SLA & Rating Drop',
    owner: 'Tara Kapoor · VP Growth',
    dataset: 'bazaarpulse_orders_raw.csv',
    studioUrl: '/studios?tab=cleaning-eda',
    studioLabel: 'Open in Cleaning & EDA Studio',
    slackMsg:
      'Mira — leadership noticed average delivery ratings dipped in Q3. Before we escalate to logistics, verify whether missing ratings are MNAR and whether B2B bulk outliers are distorting the mean.',
  },
  {
    id: 'TKT-02',
    priority: 'P1 · Experiment',
    title: 'Audit Checkout A/B Test SRM & Conversion Lift',
    owner: 'Arjun Mehta · Principal Mentor',
    dataset: 'bazaarpulse_ab_test_checkout.csv',
    studioUrl: '/studios?tab=math-stats',
    studioLabel: 'Open in Math & Stats Lab',
    slackMsg:
      'Growth wants to ship the 1-tap UPI checkout immediately. Check Sample Ratio Mismatch (SRM), compute the two-proportion z-test, and confirm the lift is not an artifact of peeking.',
  },
  {
    id: 'TKT-03',
    priority: 'P2 · Modeling',
    title: 'Executive BI Star Schema & Regional Margin KPIs',
    owner: 'Dev Sharma · Senior Data Engineer',
    dataset: 'bazaarpulse_orders_clean.csv',
    studioUrl: '/studios?tab=viz-bi',
    studioLabel: 'Open in Viz & BI Workbench',
    slackMsg:
      'Finance and Growth are reporting different net revenue numbers by city. Audit the Star Schema grain, verify DAX filter context, and ensure cancelled orders are excluded consistently.',
  },
]

export const WorkplacePage: React.FC = () => {
  const { state, toggleTicket } = useProgress()
  const [tab, setTab] = useState<'tickets' | 'cases' | 'bi-spec'>('tickets')
  const [activeTicketId, setActiveTicketId] = useState<string>(TICKETS[0].id)
  const activeTicket = TICKETS.find((t) => t.id === activeTicketId) || TICKETS[0]
  const activeDone = state.completedTickets.includes(activeTicket.id)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono-code uppercase tracking-wider text-[var(--emerald)]">
            <Briefcase className="w-3.5 h-3.5" /> BazaarPulse Commerce HQ
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
            Virtual Analyst Workplace
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 max-w-2xl">
            Triage real stakeholder tickets with ambiguous business briefs, inspect raw BazaarPulse datasets, and launch directly into the matching interactive studio.
          </p>
        </div>
        <div className="text-xs font-mono-code text-[var(--text-muted)]">
          Resolved: <strong className="text-[var(--text-primary)]">{state.completedTickets.length}/{TICKETS.length}</strong> tickets
        </div>
      </div>

      {/* Linear-Style Split-Pane Stakeholder Issue Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
          <div className="px-4 py-2.5 bg-[var(--bg-secondary)]/60 text-[11px] font-mono-code uppercase tracking-wider text-[var(--text-muted)]">
            Active Analytics Queue ({TICKETS.length})
          </div>
          {TICKETS.map((t) => {
            const done = state.completedTickets.includes(t.id)
            const selected = t.id === activeTicket.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTicketId(t.id)}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer space-y-1 ${
                  selected ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--bg-secondary)]/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-code">
                  <span className={selected ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-muted)]'}>
                    {t.id} · {t.priority}
                  </span>
                  <span className={done ? 'text-[var(--emerald)]' : 'text-[var(--text-muted)]'}>
                    {done ? '● Resolved' : '○ Open'}
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)]">{t.title}</div>
                <div className="text-xs text-[var(--text-muted)]">{t.owner}</div>
              </button>
            )
          })}
        </div>

        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5 bg-[var(--bg-primary)]/40">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-code text-xs font-semibold text-[var(--accent)]">
                {activeTicket.id} · {activeTicket.priority}
              </span>
              <button
                type="button"
                onClick={() => toggleTicket(activeTicket.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  activeDone
                    ? 'bg-emerald-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent)]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {activeDone ? 'Resolved' : 'Mark Resolved'}
              </button>
            </div>
            <div>
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {activeTicket.title}
              </h2>
              <div className="text-xs text-[var(--text-muted)] mt-1">Assigned by {activeTicket.owner}</div>
            </div>
            <blockquote className="p-4 rounded-xl border-l-2 border-[var(--accent)] bg-[var(--bg-elevated)] text-sm text-[var(--text-secondary)] leading-relaxed">
              &ldquo;{activeTicket.slackMsg}&rdquo;
            </blockquote>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[var(--border-subtle)]">
            <Link
              to={activeTicket.studioUrl}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              {activeTicket.studioLabel} <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={`/assets/datasets/${activeTicket.dataset}`}
              download
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-mono-code text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Download className="w-3.5 h-3.5" /> {activeTicket.dataset}
            </a>
          </div>
        </div>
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
