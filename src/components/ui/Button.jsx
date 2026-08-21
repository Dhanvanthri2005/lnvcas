/**
 * Button.jsx — Reusable button with multiple variants.
 */
import React from 'react'
import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const VARIANTS = {
  primary: 'bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm border border-indigo-700 transition-all focus:ring-2 focus:ring-indigo-500/50 focus:outline-none',
  secondary: 'bg-white hover:bg-slate-50 text-slate-700 font-medium border border-slate-200 shadow-sm transition-all focus:ring-2 focus:ring-slate-200 focus:outline-none',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-sm border border-rose-700 transition-all',
  ghost: 'bg-transparent hover:bg-slate-100 text-slate-600 font-medium transition-colors',
  success: 'bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-sm border border-emerald-700 transition-all',
  outline: 'bg-transparent border border-slate-300 text-slate-700 font-medium hover:bg-slate-50 transition-colors',
}

const SIZES = {
  sm: 'px-2.5 py-1.5 text-[12px] rounded',
  md: 'px-3.5 py-1.5 text-[13px] rounded-md',
  lg: 'px-4 py-2.5 text-sm rounded-md',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  icon,
  onClick,
  type = 'button',
  ...props
}) {
  const base = `inline-flex items-center justify-center gap-1.5 cursor-pointer select-none`
  const variantClass = VARIANTS[variant] || VARIANTS.primary
  const sizeClass = SIZES[size] || SIZES.md

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileTap={!(disabled || loading) ? { scale: 0.98 } : {}}
      className={`${base} ${variantClass} ${sizeClass} ${disabled || loading ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : icon}
      {children}
    </motion.button>
  )
}
