import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, BookOpen, FlaskConical, CheckSquare, BarChart3 } from 'lucide-react'

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
  { to: '/curriculum', label: 'Learn', icon: BookOpen, match: (p: string) => p.startsWith('/curriculum') || p.startsWith('/lesson') },
  { to: '/studios', label: 'Studios', icon: FlaskConical, match: (p: string) => p.startsWith('/studios') },
  { to: '/assessments', label: 'Practice', icon: CheckSquare, match: (p: string) => p.startsWith('/assessments') },
  { to: '/dashboard', label: 'Progress', icon: BarChart3, match: (p: string) => p.startsWith('/dashboard') },
]

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-primary)]/95 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-14 max-w-md mx-auto">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const active = item.match(pathname)
          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span
                className={`p-1 rounded-xl transition-colors ${
                  active ? 'bg-[var(--accent)]/12' : ''
                }`}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
