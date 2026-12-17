import React, { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { CommandSearch } from './CommandSearch'

const PRIMARY_NAV = [
  { to: '/curriculum', label: 'Learn' },
  { to: '/studios', label: 'Studios' },
  { to: '/workplace', label: 'Workplace' },
  { to: '/assessments', label: 'Practice' },
  { to: '/dashboard', label: 'Progress' },
]

const SECONDARY_NAV = [
  { to: '/stories', label: 'Comics & Analogies' },
  { to: '/portfolio', label: 'Portfolio Projects' },
  { to: '/reference', label: 'Datasets & Reference' },
]

export const Navbar: React.FC = () => {
  const { theme, toggleTheme, lastEffectName } = useTheme()
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-[var(--accent)] shrink-0"
            >
              <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="8" cy="15" r="1.75" fill="currentColor" />
              <circle cx="12" cy="9" r="1.75" fill="currentColor" />
              <circle cx="16.5" cy="13" r="1.75" fill="currentColor" />
              <path d="M9.2 13.8L11 10.4M13.3 10.2L15.3 11.9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
            <span className="font-mono-code text-xs font-semibold tracking-wider uppercase text-[var(--text-primary)]">
              DAU
            </span>
            <span className="hidden sm:inline text-[var(--border-strong)]">/</span>
            <span className="hidden sm:inline text-[13px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
              Data Analytics Universe
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              aria-label="Open global search"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden lg:inline font-mono-code text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-secondary)]">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={toggleTheme}
              title={`Switch theme (${lastEffectName})`}
              aria-label="Cycle theme (Dark, Light, Sepia)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span className="hidden lg:inline font-mono-code text-[11px] capitalize">{theme}</span>
            </button>

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="p-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Open navigation menu"
            >
              {mobileOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-xl px-4 py-4">
            <div className="max-w-7xl mx-auto grid sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Core Experience
                </div>
                {PRIMARY_NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block px-3 py-2 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <div className="space-y-1">
                <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Explore More
                </div>
                {SECONDARY_NAV.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block px-3 py-2 rounded-lg text-sm font-medium ${
                        isActive ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
      <CommandSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
