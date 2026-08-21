/**
 * App.jsx — Root application with routing and context providers.
 * Uses react-router-dom internally; mounted inside a TanStack Start shell.
 */
import React, { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { AppProvider } from '@/contexts/AppContext'
import ProtectedRoute from '@/lib/ProtectedRoute'
import DashboardLayout from '@/layouts/DashboardLayout'

import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Students from '@/pages/Students'
import StudentDetail from '@/pages/StudentDetail'
import Fees from '@/pages/Fees'
import Search from '@/pages/Search'
import Reports from '@/pages/Reports'
import ActivityLogs from '@/pages/ActivityLogs'

function LoadingFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center page-bg">
      <div className="flex items-center gap-3">
        <div className="w-4 h-4 rounded-full border-2 border-primary-500 border-t-transparent animate-spin" />
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Loading…</span>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppProvider>
          <BrowserRouter>
            <Suspense fallback={<LoadingFallback />}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route element={<ProtectedRoute />}>
                  <Route element={<DashboardLayout />}>
                    <Route index element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/students" element={<Students />} />
                    <Route path="/students/:id" element={<StudentDetail />} />
                    <Route path="/fees" element={<Fees />} />
                    <Route path="/search" element={<Search />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/activity" element={<ActivityLogs />} />
                  </Route>
                </Route>
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </Suspense>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3500,
                style: {
                  borderRadius: '10px',
                  fontSize: '13px',
                  fontFamily: 'Inter Tight, Inter, sans-serif',
                  fontWeight: 500,
                  background: '#ffffff',
                  color: '#1f2937',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 8px 16px -4px rgba(16,24,40,0.08)',
                },
                success: { iconTheme: { primary: '#4274d9', secondary: '#ffffff' } },
                error: { iconTheme: { primary: '#d90000', secondary: '#ffffff' } },
              }}
            />
          </BrowserRouter>
        </AppProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
