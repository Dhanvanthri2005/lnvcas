/**
 * ActivityLogs.jsx — Full audit trail timeline with filtering.
 */
import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { UserPlus, UserMinus, UserCog, IndianRupee, LogIn, Activity, Filter } from 'lucide-react'
import { useApp } from '@/contexts/AppContext'
import SearchBar from '@/components/ui/SearchBar'
import EmptyState from '@/components/ui/EmptyState'

const ICON_MAP = {
  'user-plus': UserPlus,
  'user-minus': UserMinus,
  'user-pen': UserCog,
  'indian-rupee': IndianRupee,
  'log-in': LogIn,
  activity: Activity,
}

const COLOR_MAP = {
  STUDENT_ADDED: { bg: '#05966918', border: '#05966930', text: '#059669' },
  STUDENT_UPDATED: { bg: '#7C3AED18', border: '#7C3AED30', text: '#7C3AED' },
  STUDENT_DELETED: { bg: '#dc262618', border: '#dc262630', text: '#dc2626' },
  FEE_PAID: { bg: '#06B6D418', border: '#06B6D430', text: '#06B6D4' },
  LOGIN: { bg: '#1E3A8A18', border: '#1E3A8A30', text: '#1E3A8A' },
}

const ACTION_LABELS = {
  STUDENT_ADDED: 'Student Added',
  STUDENT_UPDATED: 'Student Updated',
  STUDENT_DELETED: 'Student Deleted',
  FEE_PAID: 'Fee Payment',
  LOGIN: 'Login',
}

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export default function ActivityLogs() {
  const { state } = useApp()
  const [search, setSearch] = useState('')
  const [actionFilter, setActionFilter] = useState('All')

  const filtered = useMemo(() => {
    let list = [...state.logs]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(l => l.description?.toLowerCase().includes(q) || l.performed_by?.toLowerCase().includes(q))
    }
    if (actionFilter !== 'All') list = list.filter(l => l.action === actionFilter)
    return list
  }, [state.logs, search, actionFilter])

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Activity Logs</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Full audit trail of all actions performed in the system</p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex gap-3 flex-wrap items-center">
        <SearchBar value={search} onChange={setSearch} placeholder="Search logs..." className="flex-1 min-w-48" />
        <select value={actionFilter} onChange={e => setActionFilter(e.target.value)} className="form-input w-auto text-sm">
          <option value="All">All Actions</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{filtered.length} records</span>
      </div>

      {/* Timeline */}
      {filtered.length === 0 ? (
        <EmptyState icon={Activity} title="No activity logs" message="System actions will appear here." />
      ) : (
        <div className="card p-5">
          <div className="space-y-0">
            {filtered.map((log, i) => {
              const Icon = ICON_MAP[log.icon] || Activity
              const color = COLOR_MAP[log.action] || { bg: '#7C3AED18', border: '#7C3AED30', text: '#7C3AED' }
              const isLast = i === filtered.length - 1

              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.5) }}
                  className="flex gap-4"
                >
                  {/* Icon + line */}
                  <div className="flex flex-col items-center">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: color.bg, border: `1px solid ${color.border}` }}>
                      <Icon size={16} style={{ color: color.text }} />
                    </div>
                    {!isLast && <div className="w-px flex-1 my-2" style={{ background: 'var(--border-color)' }} />}
                  </div>

                  {/* Content */}
                  <div className={`pb-4 flex-1 ${isLast ? '' : ''}`}>
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md"
                            style={{ background: color.bg, color: color.text }}>
                            {ACTION_LABELS[log.action] || log.action}
                          </span>
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>by {log.performed_by}</span>
                        </div>
                        <p className="text-sm" style={{ color: 'var(--text-primary)' }}>{log.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>{timeAgo(log.timestamp)}</div>
                        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{formatDate(log.timestamp)}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
