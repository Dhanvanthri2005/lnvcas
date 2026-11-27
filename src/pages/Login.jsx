/**
 * Login.jsx
 * College-branded secure login page with Supabase/mock auth.
 */
import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { motion } from 'framer-motion'
import { GraduationCap, Eye, EyeOff, Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { Sun, Moon } from 'lucide-react'

export default function Login() {
  const { login, quickLogin, clearAuth } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [resetMsg, setResetMsg] = useState('')

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: {
      email: 'lnvcas14@gmail.com',
      password: 'lnv@1992',
    }
  })

  const from = location.state?.from?.pathname || '/dashboard'

  const onSubmit = async (data) => {
    setLoading(true)
    setAuthError('')
    setResetMsg('')
    try {
      await login(data.email, data.password)
      navigate(from, { replace: true })
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = () => {
    setLoading(true)
    try {
      quickLogin()
      navigate(from, { replace: true })
    } finally {
      setLoading(false)
    }
  }

  const handleClearCache = () => {
    clearAuth()
    localStorage.clear()
    setValue('email', 'lnvcas14@gmail.com')
    setValue('password', 'lnv@1992')
    setAuthError('')
    setResetMsg('Local storage and session cleared successfully.')
    setTimeout(() => setResetMsg(''), 3000)
  }

  const fillDemo = (email, pass) => {
    setValue('email', email)
    setValue('password', pass)
  }

  return (
    <div className="min-h-screen page-bg flex items-center justify-center p-4 relative overflow-hidden">
      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="absolute top-5 right-5 p-2.5 transition-all"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', borderRadius: '2px' }}
        id="theme-toggle-login"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="w-16 h-16 mx-auto mb-5 flex items-center justify-center overflow-hidden"
            style={{ border: '1px solid var(--border-color)', background: '#fff', borderRadius: '2px' }}
          >
            <img
              src="/6e101ed7-814a-4ddb-9ece-4da24a796e61.jfif"
              alt="LNV CAS Logo"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div
              className="text-[10px] font-semibold uppercase mb-2"
              style={{ color: 'var(--text-muted)', letterSpacing: '0.28em' }}
            >
              Est. LNV CAS
            </div>
            <h1
              className="leading-tight break-words"
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                fontSize: 'clamp(1.4rem, 4vw, 1.9rem)',
                color: 'var(--ink)',
              }}
            >
              Lakshmi Narayanan Visalakshi
            </h1>
            <p
              className="leading-tight mt-1"
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 600,
                fontSize: 'clamp(0.95rem, 2.5vw, 1.1rem)',
                color: 'var(--text-secondary)',
              }}
            >
              College of Arts and Science
            </p>
            <div
              className="inline-flex items-center gap-1.5 mt-4 px-3 py-1 text-[10px] font-semibold uppercase"
              style={{
                color: 'var(--oxblood)',
                border: '1px solid var(--oxblood)',
                letterSpacing: '0.18em',
                borderRadius: '2px',
              }}
            >
              Administration
            </div>
          </motion.div>
        </div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
          className="p-8"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '2px' }}
        >
          <h2
            className="mb-1"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.35rem', letterSpacing: '-0.02em', color: 'var(--ink)' }}
          >
            Welcome back
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>Sign in to your account to continue</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)', letterSpacing: '0.14em' }}>Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" style={{ color: 'var(--text-muted)' }} />
                <input
                  id="login-email"
                  type="email"
                  placeholder="lnvcas14@gmail.com"
                  className="form-input w-full py-2.5"
                  style={{ paddingLeft: '2.25rem', paddingRight: '0.75rem', borderRadius: '2px' }}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' }
                  })}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs" style={{ color: 'var(--oxblood)' }}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-semibold uppercase mb-1.5" style={{ color: 'var(--text-muted)', letterSpacing: '0.14em' }}>Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" style={{ color: 'var(--text-muted)' }} />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="form-input w-full py-2.5"
                  style={{ paddingLeft: '2.25rem', paddingRight: '2.5rem', borderRadius: '2px' }}
                  {...register('password', { required: 'Password is required' })}
                />
                <button type="button" onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10" style={{ color: 'var(--text-muted)' }}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs" style={{ color: 'var(--oxblood)' }}>{errors.password.message}</p>}
            </div>

            {/* Auth Error */}
            {authError && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 text-sm"
                style={{ background: 'rgba(122,46,42,0.06)', color: 'var(--oxblood)', border: '1px solid rgba(122,46,42,0.25)', borderRadius: '2px' }}
              >
                <AlertCircle size={15} className="flex-shrink-0" />
                {authError}
              </motion.div>
            )}

            {/* Reset / Success Message */}
            {resetMsg && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 p-3 text-sm text-green-700 bg-green-50 border border-green-200 rounded"
              >
                {resetMsg}
              </motion.div>
            )}

            {/* Submit */}
            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.99 }}
              className="w-full py-3 font-semibold flex items-center justify-center gap-2 transition-all uppercase cursor-pointer"
              style={{
                background: 'var(--ink)',
                color: 'var(--paper)',
                letterSpacing: '0.18em',
                fontSize: '0.78rem',
                borderRadius: '2px',
                opacity: loading ? 0.65 : 1,
              }}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={14} /></>
              )}
            </motion.button>

            {/* Quick One-Click Access */}
            <motion.button
              type="button"
              onClick={handleQuickLogin}
              disabled={loading}
              whileTap={{ scale: 0.99 }}
              className="w-full py-2.5 font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
              style={{
                background: 'transparent',
                color: 'var(--oxblood)',
                border: '1px solid var(--oxblood)',
                letterSpacing: '0.12em',
                fontSize: '0.75rem',
                borderRadius: '2px',
                textTransform: 'uppercase',
              }}
            >
              Instant Admin Access (Bypass Login)
            </motion.button>
          </form>

          {/* Demo credentials & Reset */}
          <div
            className="mt-6 p-4 text-xs"
            style={{ background: 'var(--paper-2, #f8f9fa)', border: '1px solid var(--border-color)', borderRadius: '2px' }}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold uppercase" style={{ color: 'var(--text-muted)', letterSpacing: '0.14em', fontSize: '10px' }}>
                Admin Credentials
              </span>
              <button
                type="button"
                onClick={() => fillDemo('lnvcas14@gmail.com', 'lnv@1992')}
                className="underline hover:text-black cursor-pointer font-medium"
                style={{ color: 'var(--oxblood)', fontSize: '11px' }}
              >
                Auto Fill
              </button>
            </div>
            <div className="font-mono text-xs flex justify-between items-center" style={{ color: 'var(--text-secondary)' }}>
              <span>lnvcas14@gmail.com · lnv@1992</span>
            </div>
            <div className="mt-3 pt-2 border-t flex justify-end" style={{ borderColor: 'var(--border-color)' }}>
              <button
                type="button"
                onClick={handleClearCache}
                className="text-[11px] hover:underline cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                Clear Cache / Reset Login
              </button>
            </div>
          </div>
        </motion.div>


        <p className="text-center text-xs mt-6" style={{ color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} LNV CAS · Secure System
        </p>
      </motion.div>
    </div>
  )
}
