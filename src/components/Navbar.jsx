/**
 * Navbar.jsx
 * Top navigation bar with breadcrumbs, search, theme toggle, and user menu.
 */
import React, { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Sun, Moon, Menu, Search, LogOut, ChevronRight, User, Bell, FileSpreadsheet } from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { useAuth } from '@/contexts/AuthContext'
import ExcelUploadModal from '@/components/ExcelUploadModal'

const ROUTE_MAP = {
  '/dashboard': ['Dashboard'],
  '/students': ['Students', 'All Students'],
  '/students/new': ['Students', 'Add New Student'],
  '/fees': ['Fee Management', 'Overview'],
  '/search': ['Search'],
  '/reports': ['Reports'],
  '/activity': ['Activity Logs'],
}

function Breadcrumb() {
  const { pathname } = useLocation()
  const crumbs = ROUTE_MAP[pathname] || ROUTE_MAP[Object.keys(ROUTE_MAP).find(k => pathname.startsWith(k))] || ['Page']

  return (
    <div className="flex items-center gap-1.5 text-sm">
      {crumbs.map((crumb, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />}
          <span style={{ 
            color: i === crumbs.length - 1 ? 'var(--text-primary)' : 'var(--text-muted)', 
            fontWeight: i === crumbs.length - 1 ? 600 : 500,
            letterSpacing: '-0.01em'
          }}>
            {crumb}
          </span>
        </React.Fragment>
      ))}
    </div>
  )
}

function UserMenu({ user, logout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const initials = (user?.name || user?.email || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2.5 px-2 py-1.5 rounded-md transition-all hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold tracking-wider">
          {initials}
        </div>
        <div className="hidden md:block text-left">
          <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{user?.name || 'User'}</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{user?.role || 'Staff'}</div>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-52 rounded-xl shadow-lg z-50 p-2"
            style={{ background: 'var(--bg-modal)', border: '1px solid var(--border-color)' }}
          >
            <div className="px-3 py-2 mb-1">
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{user?.name || 'User'}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{user?.email}</div>
            </div>
            <div className="border-t my-1" style={{ borderColor: 'var(--border-color)' }} />
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600"
            >
              <LogOut size={15} />
              Sign Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Navbar({ onMobileMenuClick, isMobile }) {
  const { theme, toggleTheme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [searchVal, setSearchVal] = useState('')
  const [showUploadModal, setShowUploadModal] = useState(false)

  const handleSearch = (e) => {
    if (e.key === 'Enter' && searchVal.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchVal.trim())}`)
      setSearchVal('')
    }
  }

  return (
    <header className="navbar grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 sm:px-4 py-2.5 flex-shrink-0 sticky top-0 z-30">
      {/* Left: mobile menu + breadcrumb/title */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onMobileMenuClick}
          className="md:hidden p-2 rounded-lg transition-colors shrink-0"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <div className="hidden md:flex min-w-0 truncate">
          <Breadcrumb />
        </div>
        <span className="md:hidden font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
          LNV CAS
        </span>
      </div>

      {/* Center: search (grows to fill, capped) */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all focus-within:ring-1 focus-within:ring-indigo-500 focus-within:border-indigo-500 justify-self-end w-full max-w-[280px] min-w-0"
        style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color-strong)', boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)' }}>
        <Search size={14} className="shrink-0" style={{ color: 'var(--text-muted)' }} />
        <input
          value={searchVal}
          onChange={e => setSearchVal(e.target.value)}
          onKeyDown={handleSearch}
          placeholder="Search students..."
          className="bg-transparent outline-none flex-1 min-w-0 text-[13px] placeholder:text-slate-400"
          style={{ color: 'var(--text-primary)' }}
        />
        <div className="hidden lg:flex items-center gap-0.5 text-[10px] font-medium text-slate-400 border border-slate-200 rounded px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 shrink-0">
          <span>⌘</span><span>K</span>
        </div>
      </div>

      {/* Right: theme + user */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 justify-self-end shrink-0">
        <motion.button
          onClick={() => setShowUploadModal(true)}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm cursor-pointer"
          title="Upload Excel Spreadsheet"
        >
          <FileSpreadsheet size={14} />
          <span className="hidden sm:inline">Upload Excel</span>
        </motion.button>

        <motion.button
          onClick={toggleTheme}
          whileTap={{ scale: 0.95 }}
          className="p-1.5 rounded-md transition-all hover:bg-slate-100 dark:hover:bg-slate-800"
          style={{ color: 'var(--text-secondary)' }}
          title="Toggle theme"
          id="theme-toggle"
        >
          <AnimatePresence mode="wait">
            {theme === 'dark' ? (
              <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Sun size={16} />
              </motion.div>
            ) : (
              <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <Moon size={16} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.button>
        <UserMenu user={user} logout={logout} />
      </div>

      <ExcelUploadModal open={showUploadModal} onClose={() => setShowUploadModal(false)} />
    </header>
  )
}
