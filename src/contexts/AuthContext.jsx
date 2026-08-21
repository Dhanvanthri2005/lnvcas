/**
 * AuthContext.jsx
 * Manages Supabase authentication state using signInWithPassword.
 * Auth sessions are persisted automatically by the Supabase SDK.
 */
import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/services/supabase'

const AuthContext = createContext(null)

// Allowed email — only this account can log in
const ALLOWED_EMAIL = 'lnvcas14@gmail.com'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth state changes (login, logout, token refresh)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email, password) => {
    // UI-level guard — only the college admin email is allowed
    if (email.toLowerCase() !== ALLOWED_EMAIL) {
      throw new Error('Invalid email or password')
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      // Provide a user-friendly error instead of Supabase's raw message
      throw new Error('Invalid email or password')
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
  }

  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    role: user?.user_metadata?.role || 'staff',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
