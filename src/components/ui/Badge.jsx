/**
 * Badge.jsx — Status badge for fee status, roles, etc.
 */
import React from 'react'

const PRESET = {
  paid: { 
    label: 'Paid', 
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500'
  },
  pending: { 
    label: 'Pending', 
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500'
  },
  overdue: { 
    label: 'Overdue', 
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-600 animate-pulse'
  },
  partial: { 
    label: 'Partial', 
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500'
  },
  admin: { 
    label: 'Admin', 
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    dotClass: 'bg-indigo-500'
  },
  staff: { 
    label: 'Staff', 
    className: 'bg-slate-50 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-500'
  },
}

export default function Badge({ status, children, className = '' }) {
  const preset = PRESET[status]
  
  if (!preset) {
    return (
      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-600 ${className}`}>
        {children || status}
      </span>
    )
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border text-[11px] font-bold uppercase tracking-wider ${preset.className} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${preset.dotClass}`} />
      {children || preset.label}
    </span>
  )
}
