/**
 * AccessKeyModal.jsx
 * Prompts the user for a secret access key before allowing
 * Add / Edit / Delete operations on students.
 * The correct key is read from import.meta.env.VITE_ACCESS_KEY
 */
import React, { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldCheck, X, Eye, EyeOff, Lock } from 'lucide-react'

const CORRECT_KEY = import.meta.env.VITE_ACCESS_KEY

const OPERATION_META = {
  add:    { label: 'Add Student',    color: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
  edit:   { label: 'Edit Student',   color: '#0ea5e9', bg: 'rgba(14,165,233,0.08)' },
  delete: { label: 'Delete Student', color: '#f43f5e', bg: 'rgba(244,63,94,0.08)'  },
}

export default function AccessKeyModal({ open, operation, onVerified, onClose }) {
  const [key, setKey]         = useState('')
  const [show, setShow]       = useState(false)
  const [error, setError]     = useState('')
  const [shake, setShake]     = useState(false)
  const inputRef              = useRef(null)

  // Reset state each time modal opens
  useEffect(() => {
    if (open) {
      setKey('')
      setShow(false)
      setError('')
      setShake(false)
      setTimeout(() => inputRef.current?.focus(), 120)
    }
  }, [open])

  const meta = OPERATION_META[operation] ?? OPERATION_META.add

  const handleSubmit = (e) => {
    e?.preventDefault()
    if (!key.trim()) {
      setError('Please enter the access key.')
      triggerShake()
      return
    }
    if (key.trim() !== CORRECT_KEY) {
      setError('Incorrect access key. Please try again.')
      setKey('')
      triggerShake()
      return
    }
    setError('')
    onVerified()
  }

  const triggerShake = () => {
    setShake(true)
    setTimeout(() => setShake(false), 500)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSubmit()
    if (e.key === 'Escape') onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(4px)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            key="modal"
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="pointer-events-auto w-full max-w-sm mx-4 rounded-2xl shadow-2xl overflow-hidden"
              style={{ background: 'var(--bg-card, #fff)', border: '1px solid var(--border-color, #e2e8f0)' }}
              initial={{ scale: 0.88, y: 24, opacity: 0 }}
              animate={shake
                ? { scale: 1, y: 0, opacity: 1, x: [0, -10, 10, -8, 8, -4, 4, 0] }
                : { scale: 1, y: 0, opacity: 1, x: 0 }}
              exit={{ scale: 0.88, y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Coloured top bar */}
              <div style={{ height: 4, background: `linear-gradient(90deg, ${meta.color}, ${meta.color}88)` }} />

              <div className="p-6" style={{ position: 'relative' }}>
                {/* Close button */}
                <button
                  onClick={onClose}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  aria-label="Close"
                >
                  <X size={16} />
                </button>

                {/* Icon + Title */}
                <div className="flex flex-col items-center text-center mb-5">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: meta.bg }}
                  >
                    <ShieldCheck size={28} style={{ color: meta.color }} />
                  </div>
                  <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary, #0f172a)' }}>
                    Access Required
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'var(--text-secondary, #64748b)' }}>
                    Enter the access key to&nbsp;
                    <span className="font-semibold" style={{ color: meta.color }}>
                      {meta.label}
                    </span>
                  </p>
                </div>

                {/* Key input */}
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div style={{ position: 'relative' }}>
                    <Lock
                      size={15}
                      style={{
                        position: 'absolute', left: 12, top: '50%',
                        transform: 'translateY(-50%)', pointerEvents: 'none',
                        color: 'var(--text-muted, #94a3b8)'
                      }}
                    />
                    <input
                      ref={inputRef}
                      type={show ? 'text' : 'password'}
                      value={key}
                      onChange={(e) => { setKey(e.target.value); setError('') }}
                      onKeyDown={handleKeyDown}
                      placeholder="Enter access key…"
                      autoComplete="off"
                      className="form-input w-full text-sm"
                      style={{
                        paddingLeft: 36,
                        paddingRight: 36,
                        border: error ? '1.5px solid #f43f5e' : undefined,
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShow(v => !v)}
                      style={{
                        position: 'absolute', right: 12, top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: 'var(--text-muted, #94a3b8)'
                      }}
                      tabIndex={-1}
                      aria-label={show ? 'Hide key' : 'Show key'}
                    >
                      {show ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {/* Error message */}
                  <AnimatePresence>
                    {error && (
                      <motion.p
                        key="err"
                        className="text-xs text-red-500"
                        style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                      >
                        <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#f43f5e', flexShrink: 0 }} />
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Buttons */}
                  <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
                    <button
                      type="button"
                      onClick={onClose}
                      style={{
                        flex: 1, padding: '8px 16px', borderRadius: 8,
                        fontSize: 14, fontWeight: 500, border: '1px solid var(--border-color, #e2e8f0)',
                        background: 'transparent', color: 'var(--text-secondary, #64748b)',
                        cursor: 'pointer', transition: 'background 0.15s'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        flex: 1, padding: '8px 16px', borderRadius: 8,
                        fontSize: 14, fontWeight: 600,
                        background: `linear-gradient(135deg, ${meta.color}, ${meta.color}cc)`,
                        color: '#fff', border: 'none', cursor: 'pointer',
                        transition: 'opacity 0.15s'
                      }}
                    >
                      Verify &amp; Continue
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
