import React from 'react'

export const ModuleArtwork: React.FC<{ moduleId: string; className?: string }> = ({
  moduleId,
  className = 'w-8 h-8',
}) => {
  switch (moduleId) {
    case 'M01': // Measurement scales / ruler
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="12" width="28" height="12" rx="3" stroke="currentColor" strokeWidth="2" />
          <path d="M10 12v5M15 12v3M20 12v5M25 12v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'M02': // Normal bell curve
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M4 28 C10 28, 12 8, 18 8 C24 8, 26 28, 32 28" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="18" y1="8" x2="18" y2="28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      )
    case 'M03': // Spreadsheet grid
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <rect x="5" y="6" width="26" height="24" rx="3" stroke="currentColor" strokeWidth="2" />
          <path d="M5 13h26M5 21h26M14 6v24M23 6v24" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
    case 'M04': // Relational DB cylinders
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <ellipse cx="18" cy="10" rx="11" ry="4" stroke="currentColor" strokeWidth="2" />
          <path d="M7 10v16c0 2.2 4.9 4 11 4s11-1.8 11-4V10" stroke="currentColor" strokeWidth="2" />
          <path d="M7 18c0 2.2 4.9 4 11 4s11-1.8 11-4" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
    case 'M05': // Python / Array brackets
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M12 8H8v20h4M24 8h4v20h-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="15" cy="18" r="2" fill="currentColor" />
          <circle cx="21" cy="18" r="2" fill="currentColor" />
        </svg>
      )
    case 'M06': // Data cleaning filter funnel
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M5 8h26l-10 11v9l-6-3v-6L5 8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      )
    case 'M07': // Chart bars
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M6 28h24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <rect x="9" y="18" width="4" height="10" rx="1" fill="currentColor" />
          <rect x="16" y="12" width="4" height="16" rx="1" fill="currentColor" />
          <rect x="23" y="8" width="4" height="20" rx="1" fill="currentColor" />
        </svg>
      )
    case 'M08': // Star schema
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <rect x="13" y="13" width="10" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
          <circle cx="7" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="29" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="7" cy="29" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="29" cy="29" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9 9l4 4M27 9l-4 4M9 27l4-4M27 27l-4-4" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
    case 'M09': // Growth trend line
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M6 26l8-8 6 4 10-12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 10h6v6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'M10': // Causal DAG nodes
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <circle cx="8" cy="18" r="3.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="28" cy="10" r="3.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="28" cy="26" r="3.5" stroke="currentColor" strokeWidth="2" />
          <path d="M11.5 16.5L24.5 11.5M11.5 19.5L24.5 24.5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      )
    case 'M11': // Pipeline layers
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M18 6l12 6-12 6-12-6 12-6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 18l12 6 12-6M6 24l12 6 12-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    default: // M12 Governance shield
      return (
        <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
          <path d="M18 5l11 4v8c0 7-4.7 11.8-11 14-6.3-2.2-11-7-11-14V9l11-4z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 18l3 3 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
  }
}
