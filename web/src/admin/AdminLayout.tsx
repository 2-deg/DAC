import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Users, BookOpen, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './admin.css'

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users, end: false },
  { to: '/admin/content', label: 'Content', icon: BookOpen, end: false },
  { to: '/admin/settings', label: 'Security & Settings', icon: ShieldCheck, end: false },
]

export const AdminLayout: React.FC = () => {
  const { user } = useAuth()

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Admin navigation">
        <span className="admin-sidebar-title">Admin Console</span>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="admin-nav-link">
            <Icon size={16} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
        <div className="admin-sidebar-meta">
          Signed in as
          <br />
          <strong>{user?.email ?? 'unknown'}</strong>
        </div>
      </aside>
      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
