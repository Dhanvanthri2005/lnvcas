/**
 * Search.jsx — Global search page with instant results and filters.
 */
import React, { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search as SearchIcon, Eye, Filter } from 'lucide-react'
import { useApp, DEPARTMENTS } from '@/contexts/AppContext'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import SearchBar from '@/components/ui/SearchBar'
import EmptyState from '@/components/ui/EmptyState'
import Button from '@/components/ui/Button'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') || '')
  const [dept, setDept] = useState('All')
  const [feeStatus, setFeeStatus] = useState('All')
  const navigate = useNavigate()
  const { state } = useApp()
  const { students, feeCategories } = state

  useEffect(() => {
    if (query) setSearchParams({ q: query })
    else setSearchParams({})
  }, [query])

  const getStudentFeeInfo = (studentId) => {
    const stuFees = feeCategories.filter(f => f.student_id === studentId)
    if (!stuFees.length) return null
    const pending = stuFees.reduce((s, f) => s + (f.pending_amount || 0), 0)
    const status = stuFees.every(f => f.payment_status === 'paid') ? 'paid'
      : stuFees.some(f => f.payment_status === 'overdue') ? 'overdue'
      : stuFees.some(f => f.payment_status === 'partial' || f.payment_status === 'paid') ? 'partial'
      : 'pending'
    return { pending_amount: pending, payment_status: status }
  }

  const results = useMemo(() => {
    const q = query.toLowerCase().trim()
    let list = students
    if (q) {
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.roll_number.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.phone?.includes(q) ||
        s.email?.toLowerCase().includes(q)
      )
    }
    if (dept !== 'All') list = list.filter(s => s.department === dept)
    if (feeStatus !== 'All') {
      list = list.filter(s => {
        const info = getStudentFeeInfo(s.id)
        return info?.payment_status === feeStatus
      })
    }
    return list
  }, [students, feeCategories, query, dept, feeStatus])

  return (
    <div className="space-y-5 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Search</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Search across all students instantly</p>
      </div>

      {/* Search Box */}
      <div className="card p-5">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by name, roll number, department, phone or email..."
          className="mb-4"
        />
        <div className="flex gap-3 flex-wrap">
          <select value={dept} onChange={e => setDept(e.target.value)} className="form-input w-auto text-sm">
            <option value="All">All Departments</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={feeStatus} onChange={e => setFeeStatus(e.target.value)} className="form-input w-auto text-sm">
            <option value="All">All Fee Status</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Results */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
            {query ? `${results.length} result${results.length !== 1 ? 's' : ''} for "${query}"` : `${results.length} students`}
          </h2>
        </div>

        {results.length === 0 ? (
          <EmptyState
            icon={SearchIcon}
            title={query ? 'No results found' : 'Start searching'}
            message={query ? `No students match "${query}". Try a different search term.` : 'Type a name, roll number or department above.'}
          />
        ) : (
          <div className="space-y-2">
            {results.map((student, i) => {
              const feeInfo = getStudentFeeInfo(student.id)
              return (
                <motion.div
                  key={student.id}
                  className="card p-4 flex items-center gap-4"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  <Avatar name={student.name} photoUrl={student.photo_url} size={44} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{student.name}</span>
                      <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{student.roll_number}</span>
                      {feeInfo && <Badge status={feeInfo.payment_status} />}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>{student.department}</span>
                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>Year {student.year}</span>
                      {student.phone && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{student.phone}</span>}
                    </div>
                  </div>
                  {feeInfo && (
                    <div className="hidden sm:block text-right">
                      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Pending</div>
                      <div className="text-sm font-bold" style={{ color: '#dc2626' }}>{fmt(feeInfo.pending_amount)}</div>
                    </div>
                  )}
                  <Button variant="ghost" size="sm" icon={<Eye size={14} />}
                    onClick={() => navigate(`/students/${student.id}`)}>
                    View
                  </Button>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
