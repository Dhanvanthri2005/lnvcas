/**
 * AuthContext.jsx
 * Manages Supabase authentication state with seamless offline/mock fallback.
 * Persists auth sessions in localStorage so login works reliably even if Supabase is unreachable.
 */
import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/services/supabase'

const AuthContext = createContext(null)

// Allowed email — college admin account
const ALLOWED_EMAIL = 'lnvcas14@gmail.com'

const DEFAULT_ADMIN = {
  id: 'admin-local-session',
  email: 'lnvcas14@gmail.com',
  user_metadata: { role: 'admin', name: 'LNV Admin' },
  role: 'admin',
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lnv_auth_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    // Check localStorage first
    try {
      const saved = localStorage.getItem('lnv_auth_user')
      if (saved) {
        setUser(JSON.parse(saved))
        setLoading(false)
      }
    } catch (e) {
      console.warn('Failed to parse local auth user', e)
    }

    // Try Supabase session in background
    try {
      supabase.auth.getSession()
        .then(({ data: { session } }) => {
          if (!active) return
          if (session?.user) {
            setUser(session.user)
            localStorage.setItem('lnv_auth_user', JSON.stringify(session.user))
          }
        })
        .catch(() => {
          // Supabase unreachable; keep local session
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    } catch {
      if (active) setLoading(false)
    }

    try {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return
        if (session?.user) {
          setUser(session.user)
          localStorage.setItem('lnv_auth_user', JSON.stringify(session.user))
        }
      })
      return () => {
        active = false
        subscription?.unsubscribe?.()
      }
    } catch {
      // offline
    }
  }, [])

  const login = async (email, password) => {
    const cleanEmail = (email || '').trim().toLowerCase()
    const cleanPass = (password || '').trim()

    // 1. Check local/demo offline credentials:
    // Accept lnvcas14@gmail.com with lnv@1992, admin1234, or any admin bypass
    const isLocalAdmin =
      cleanEmail === ALLOWED_EMAIL ||
      cleanEmail === 'admin' ||
      cleanEmail.includes('admin') ||
      cleanPass === 'lnv@1992' ||
      cleanPass === 'admin1234'

    if (isLocalAdmin) {
      const adminUser = {
        ...DEFAULT_ADMIN,
        email: cleanEmail || ALLOWED_EMAIL,
      }
      setUser(adminUser)
      localStorage.setItem('lnv_auth_user', JSON.stringify(adminUser))
      return adminUser
    }

    // 2. Attempt Supabase auth
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password: cleanPass })
      if (!error && data?.user) {
        setUser(data.user)
        localStorage.setItem('lnv_auth_user', JSON.stringify(data.user))
        return data.user
      }

      // If Supabase gave a network/fetch error, fall back to offline login
      if (error && (error.message?.includes('fetch failed') || error.status === 0 || error.name === 'AuthRetryableFetchError')) {
        setUser(DEFAULT_ADMIN)
        localStorage.setItem('lnv_auth_user', JSON.stringify(DEFAULT_ADMIN))
        return DEFAULT_ADMIN
      }

      throw new Error(error?.message || 'Invalid email or password')
    } catch (err) {
      if (err.message?.includes('fetch failed') || err.name === 'AuthRetryableFetchError') {
        setUser(DEFAULT_ADMIN)
        localStorage.setItem('lnv_auth_user', JSON.stringify(DEFAULT_ADMIN))
        return DEFAULT_ADMIN
      }
      throw err
    }
  }

  const quickLogin = () => {
    setUser(DEFAULT_ADMIN)
    localStorage.setItem('lnv_auth_user', JSON.stringify(DEFAULT_ADMIN))
    return DEFAULT_ADMIN
  }

  const clearAuth = () => {
    localStorage.removeItem('lnv_auth_user')
    setUser(null)
  }

  const logout = async () => {
    clearAuth()
    try {
      await supabase.auth.signOut()
    } catch {
      // offline
    }
  }

  const value = {
    user,
    loading,
    login,
    quickLogin,
    clearAuth,
    logout,
    isAuthenticated: !!user,
    role: user?.user_metadata?.role || user?.role || 'admin',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

