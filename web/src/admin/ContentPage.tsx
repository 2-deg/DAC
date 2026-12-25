import React, { useMemo, useState } from 'react'
import curriculum from '../data/curriculum.json'
import labs from '../data/interactive_lab_specifications.json'
import datasetCatalog from '../data/dataset_catalog.json'
import './admin.css'

/**
 * Read-only content inventory.
 * DAU content is currently static (bundled JSON at build time), so this panel
 * inventories what ships with the build and clearly stubs out database-backed
 * management. The RLS template for future content tables lives in
 * supabase/migrations/001_secure_auth_admin.sql (section 7).
 */

interface SectionDef {
  id: string
  title: string
  count: number
  unit: string
  source: string
  description: string
  items?: { name: string; meta?: string }[]
}

const SECTIONS: SectionDef[] = [
  {
    id: 'modules-lessons',
    title: 'Modules & Lessons',
    count: curriculum.lessons.length,
    unit: 'lessons',
    source: 'src/data/curriculum.json',
    description: `${curriculum.modules.length} modules across foundations → Excel → SQL → Python → cleaning → visualization → BI → domain work → capstone.`,
    items: curriculum.modules.map((m: { module_id: string; title: string; chapters: unknown[] }) => ({
      name: m.title,
      meta: `${m.chapters.length} lessons · ${m.module_id}`,
    })),
  },
  {
    id: 'laboratories',
    title: 'Laboratories',
    count: labs.length,
    unit: 'interactive labs',
    source: 'src/data/interactive_lab_specifications.json',
    description: 'Hands-on in-lesson labs with controls, state models, and accessibility specs.',
    items: labs.map((lab: { lab_id: string; title: string; lesson_id: string }) => ({
      name: lab.title,
      meta: `${lab.lesson_id} · ${lab.lab_id}`,
    })),
  },
  {
    id: 'workplace',
    title: 'Workplace Scenarios',
    count: 6,
    unit: 'scenarios',
    source: 'virtual_workplace_tickets.md (via reference_docs)',
    description: 'Virtual Analyst Workplace — simulated analyst tickets with acceptance criteria.',
  },
  {
    id: 'portfolio',
    title: 'Portfolio Projects',
    count: 6,
    unit: 'projects',
    source: 'portfolio_projects.md (via reference_docs)',
    description: 'End-to-end portfolio briefs mapped to the BazaarPulse dataset universe.',
  },
  {
    id: 'datasets',
    title: 'Reference Datasets',
    count: datasetCatalog.length,
    unit: 'datasets',
    source: 'src/data/dataset_catalog.json',
    description: 'BazaarPulse CSVs with provenance, checksums, and known biases documented.',
    items: datasetCatalog.map((d: { dataset_id: string; name: string; row_count: number | string }) => ({
      name: d.name,
      meta: `${String(d.row_count)} rows · ${d.dataset_id}`,
    })),
  },
]

export const AdminContentPage: React.FC = () => {
  const [openSection, setOpenSection] = useState<string | null>('modules-lessons')

  const totalCount = useMemo(() => SECTIONS.reduce((sum, s) => sum + s.count, 0), [])

  return (
    <>
      <div className="admin-page-header">
        <div>
          <h1>Content</h1>
          <p>
            Inventory of everything DAU ships: {totalCount} items across lessons, labs, scenarios,
            portfolio briefs, and datasets.
          </p>
        </div>
        <span className="admin-read-only-pill">🔒 read-only</span>
      </div>

      <div className="admin-banner admin-banner--info">
        <span aria-hidden="true">ℹ️</span>
        <span>
          Content is currently served from <strong>static files bundled at build time</strong> — there is
          no database-backed content table yet, so nothing here is editable by design. When content
          moves into Supabase, the ready-made RLS policy template in{' '}
          <code className="font-mono-code">001_secure_auth_admin.sql</code> (section 7) gates admin
          writes behind <code className="font-mono-code">is_admin()</code>, with a clean toggle to
          require MFA-verified (<code className="font-mono-code">aal2</code>) sessions.
        </span>
      </div>

      <div className="admin-stats">
        {SECTIONS.map((s) => (
          <div key={s.id} className="admin-stat">
            <span className="admin-stat-label">{s.title}</span>
            <span className="admin-stat-value">{s.count}</span>
            <span className="admin-stat-note">{s.unit}</span>
          </div>
        ))}
      </div>

      {SECTIONS.map((section) => {
        const expanded = openSection === section.id
        return (
          <section key={section.id} className="admin-section">
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpenSection(expanded ? null : section.id)}
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                width: '100%',
              }}
            >
              <h2>
                {expanded ? '▾' : '▸'} {section.title}
              </h2>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {section.count} {section.unit}
              </span>
            </button>
            {expanded && (
              <>
                <p className="admin-section-sub">
                  {section.description} Source: <code className="font-mono-code">{section.source}</code>.
                </p>
                {section.items ? (
                  <div className="admin-content-grid">
                    {section.items.map((item) => (
                      <div key={item.name} className="admin-content-tile">
                        <h3>{item.name}</h3>
                        {item.meta && <p>{item.meta}</p>}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="admin-empty">
                    Stub — this section is authored in markdown and bundled statically. Database-backed
                    management will appear here once the content tables land.
                  </p>
                )}
              </>
            )}
          </section>
        )
      })}
    </>
  )
}

export default AdminContentPage
