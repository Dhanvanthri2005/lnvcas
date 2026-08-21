/**
 * SupabaseConfigError.jsx
 * Full-screen error shown when Supabase credentials are not configured.
 * Prevents the app from crashing silently.
 */
import React from 'react'
import { AlertTriangle, ExternalLink } from 'lucide-react'

export default function SupabaseConfigError({ message }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f0f0f',
        padding: '2rem',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: '520px',
          width: '100%',
          background: '#1a1a1a',
          border: '1px solid #333',
          borderRadius: '8px',
          padding: '2.5rem',
        }}
      >
        {/* Icon */}
        <div
          style={{
            width: '48px',
            height: '48px',
            background: 'rgba(239,68,68,0.12)',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.25rem',
          }}
        >
          <AlertTriangle size={24} color="#ef4444" />
        </div>

        <h1 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
          Supabase Not Configured
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          The application requires Supabase credentials to run. Please create a{' '}
          <code style={{ background: '#262626', padding: '2px 6px', borderRadius: '4px', color: '#e5e7eb' }}>
            .env
          </code>{' '}
          file in the project root with the following variables:
        </p>

        {/* Code block */}
        <div
          style={{
            background: '#0d0d0d',
            border: '1px solid #2a2a2a',
            borderRadius: '6px',
            padding: '1rem 1.25rem',
            fontFamily: 'monospace',
            fontSize: '0.8rem',
            color: '#86efac',
            marginBottom: '1.5rem',
            lineHeight: 1.8,
          }}
        >
          <div style={{ color: '#6b7280' }}># .env</div>
          <div>VITE_SUPABASE_URL=https://your-project.supabase.co</div>
          <div>VITE_SUPABASE_ANON_KEY=your-anon-key</div>
        </div>

        {/* Steps */}
        <div style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: '#9ca3af', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Where to find them
          </p>
          <ol style={{ color: '#d1d5db', fontSize: '0.875rem', lineHeight: 1.8, paddingLeft: '1.25rem', margin: 0 }}>
            <li>Go to your Supabase Dashboard</li>
            <li>Select your project</li>
            <li>Navigate to <strong style={{ color: '#fff' }}>Project Settings → API</strong></li>
            <li>Copy the <strong style={{ color: '#fff' }}>Project URL</strong> and <strong style={{ color: '#fff' }}>anon/public key</strong></li>
          </ol>
        </div>

        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: '#1c4532',
            color: '#86efac',
            border: '1px solid #166534',
            padding: '0.625rem 1rem',
            borderRadius: '6px',
            fontSize: '0.875rem',
            fontWeight: 500,
            textDecoration: 'none',
          }}
        >
          Open Supabase Dashboard <ExternalLink size={14} />
        </a>

        {message && (
          <p style={{ marginTop: '1.25rem', color: '#6b7280', fontSize: '0.75rem', fontFamily: 'monospace' }}>
            Error: {message}
          </p>
        )}
      </div>
    </div>
  )
}
