/**
 * Pagination.jsx — Page controls with smart truncation.
 */
import React from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }

  const btnBase = 'w-8 h-8 flex items-center justify-center rounded-lg text-sm font-medium transition-all'

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className={`${btnBase} disabled:opacity-40`}
        style={{ color: 'var(--text-secondary)' }}
      >
        <ChevronLeft size={15} />
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className={`${btnBase}`} style={{ color: 'var(--text-muted)' }}>···</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={btnBase}
            style={p === page
              ? { background: 'linear-gradient(135deg, #1E3A8A, #7C3AED)', color: 'white' }
              : { color: 'var(--text-secondary)' }}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className={`${btnBase} disabled:opacity-40`}
        style={{ color: 'var(--text-secondary)' }}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  )
}
