/**
 * Skeleton.jsx — Loading skeleton with shimmer animation.
 */
import React from 'react'

export default function Skeleton({ className = '', style = {} }) {
  return <div className={`skeleton ${className}`} style={{ minHeight: 16, ...style }} />
}

export function SkeletonTable({ rows = 5, cols = 6 }) {
  return (
    <div className="overflow-hidden rounded-xl" style={{ border: '1px solid var(--border-color)' }}>
      {/* Header */}
      <div className="px-4 py-3 flex gap-4" style={{ background: 'var(--bg-table-header)', borderBottom: '1px solid var(--border-color)' }}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" style={{ maxWidth: i === 0 ? 40 : 'auto' }} />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, ri) => (
        <div key={ri} className="px-4 py-4 flex gap-4 items-center border-b" style={{ borderColor: 'var(--border-color)' }}>
          {Array.from({ length: cols }).map((_, ci) => (
            <Skeleton key={ci} className="h-4 flex-1" style={{ maxWidth: ci === 0 ? 40 : 'auto' }} />
          ))}
        </div>
      ))}
    </div>
  )
}

export function SkeletonCard({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card p-5 space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-3 w-20" />
        </div>
      ))}
    </div>
  )
}
