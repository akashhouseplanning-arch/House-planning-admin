import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import PushPermissionPrompt from './PushPermissionPrompt'

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/enquiries', label: 'Enquiries' },
  { to: '/services', label: 'Services' },
  { to: '/projects', label: 'Projects' },
  { to: '/blog-posts', label: 'Blog / Insights' },
  { to: '/broadcasts', label: 'Broadcasts' },
  { to: '/content', label: 'Website Content' },
  { to: '/experience', label: 'Experience' },
  { to: '/settings', label: 'Settings' },
]

export default function AdminLayout() {
  const { admin, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="admin-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img className="admin-brand-logo" src="/akash-house-planning-logo.png" alt="Akash House Planning" />
          <div>
            <strong>Akash House Planning</strong>
            <span>Admin Panel</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="admin-user">
            <strong>{admin?.name || 'Admin'}</strong>
            <span>{admin?.email}</span>
          </div>
          <button type="button" className="btn btn-outline-light btn-sm" onClick={logout}>
            Logout
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />}

      <div className="main-area">
        <header className="topbar">
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <div className="topbar-title">Akash House Planning — Content & Enquiries</div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
      <PushPermissionPrompt />
    </div>
  )
}
