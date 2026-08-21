/**
 * ProtectedRoute.jsx
 * Redirects unauthenticated users to the login page.
 */
import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '@/contexts/AuthContext'
import { useApp } from '@/contexts/AppContext'
import { motion } from 'framer-motion'

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center page-bg">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-lg">
          <div className="w-8 h-8 border-3 border-white border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading LNV CAS...</p>
      </div>
    </div>
  )
}

export default function ProtectedRoute() {
  const { isAuthenticated, loading: authLoading } = useAuth()
  const { state: appState } = useApp()
  const location = useLocation()

  if (authLoading || appState.loading) return <LoadingSpinner />

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Outlet />
    </motion.div>
  )
}
