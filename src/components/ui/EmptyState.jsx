/**
 * EmptyState.jsx — Illustrated empty state for tables and lists.
 */
import React from 'react'
import { motion } from 'framer-motion'
import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'No data found', message, icon: Icon = Inbox, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center px-4"
    >
      <div className="w-20 h-20 rounded-2xl flex items-center justify-center mb-5"
        style={{ background: 'linear-gradient(135deg, rgba(30,58,138,0.08), rgba(124,58,237,0.08))' }}>
        <Icon size={36} style={{ color: 'var(--text-muted)' }} />
      </div>
      <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{title}</h3>
      {message && <p className="text-sm mb-5 max-w-xs" style={{ color: 'var(--text-muted)' }}>{message}</p>}
      {action}
    </motion.div>
  )
}
