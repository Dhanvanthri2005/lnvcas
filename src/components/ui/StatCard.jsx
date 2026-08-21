/**
 * StatCard.jsx — Editorial KPI tile (Ivory & Ink).
 * Hairline card, serif numeral, small caps label, oxblood trend.
 */
import React from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function StatCard({ title, value, subtitle, icon: Icon, trend, delay = 0 }) {
  const isPositive = trend && trend.startsWith('+')

  return (
    <motion.div
      className="relative flex flex-col gap-5 p-5 sm:p-6"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: '4px',
      }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.2, 0, 0, 1] }}
    >
      <div className="flex items-center justify-between">
        <span
          className="text-[10px] font-semibold uppercase"
          style={{ color: 'var(--text-muted)', letterSpacing: '0.18em' }}
        >
          {title}
        </span>
        {Icon && (
          <div
            className="w-8 h-8 flex items-center justify-center"
            style={{
              border: '1px solid var(--border-color)',
              color: 'var(--ink)',
              borderRadius: '2px',
            }}
          >
            <Icon size={15} strokeWidth={1.75} />
          </div>
        )}
      </div>

      <div className="min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <h4
            className="tabular truncate"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.85rem, 3vw, 2.4rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1,
              color: 'var(--ink)',
            }}
          >
            {value}
          </h4>
          {trend && (
            <span
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold shrink-0"
              style={{ color: isPositive ? 'var(--oxblood)' : 'var(--text-muted)' }}
            >
              {isPositive ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
              {trend}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs mt-2 truncate" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* editorial rule */}
      <span
        className="absolute left-5 right-5 bottom-3 h-px"
        style={{ background: 'var(--border-color)' }}
        aria-hidden
      />
    </motion.div>
  )
}
