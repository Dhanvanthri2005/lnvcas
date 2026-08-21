/**
 * Sidebar.jsx
 * Collapsible navigation sidebar with college branding.
 */
import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, CreditCard, Search,
  FileBarChart, ScrollText, ChevronLeft, ChevronRight,
  GraduationCap, X, BookOpen,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/students', icon: Users, label: 'Students' },
  { to: '/fees', icon: CreditCard, label: 'Fee Management' },
  { to: '/search', icon: Search, label: 'Search' },
  { to: '/reports', icon: FileBarChart, label: 'Reports' },
  { to: '/activity', icon: ScrollText, label: 'Activity Logs' },
]

/* ─── LNV CAS Logo ───────────────────────────────────── */
function CollegeLogo({ size = 40 }) {
  return (
    <div
      className="rounded-md flex items-center justify-center flex-shrink-0 border border-slate-200 overflow-hidden bg-white"
      style={{ width: size, height: size }}
    >
      <img 
        src="/6e101ed7-814a-4ddb-9ece-4da24a796e61.jfif" 
        alt="LNV CAS Logo" 
        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
      />
    </div>
  )
}

export default function Sidebar({ collapsed, onToggle, onMobileClose, isMobile }) {
  const location = useLocation()

  return (
    <div
      className="sidebar h-full flex flex-col"
      style={{ width: collapsed ? 72 : 260 }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
        <CollegeLogo size={32} />
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden min-w-0 flex flex-col justify-center"
            >
              <div className="font-serif font-bold text-base leading-tight whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>LNV CAS</div>
              <div className="text-[0.65rem] font-medium uppercase tracking-wider leading-tight whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                College
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile close / Desktop collapse */}
        {isMobile ? (
          <button
            onClick={onMobileClose}
            className="ml-auto p-1.5 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X size={18} />
          </button>
        ) : (
          <button
            onClick={onToggle}
            className="ml-auto p-1.5 rounded-lg transition-colors flex-shrink-0"
            style={{ color: 'var(--text-secondary)' }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {!collapsed && (
          <div className="px-3 pt-2 pb-1 text-[0.65rem] font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Main Menu
          </div>
        )}
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''} ${collapsed ? 'justify-center !px-0' : ''}`}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} className="flex-shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <AnimatePresence>
          {!collapsed ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <BookOpen size={14} style={{ color: 'var(--text-muted)' }} />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Lakshmi Narayanan Visalakshi
              </span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-center"
            >
              <BookOpen size={16} style={{ color: 'var(--text-muted)' }} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
