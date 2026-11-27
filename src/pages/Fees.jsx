/**
 * Fees.jsx
 * Global fee management overview — all students, all categories.
 * Aggregates fee_categories data with search, filters, and overdue alerts.
 */
import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { IndianRupee, Download, Upload, Filter, AlertTriangle, CheckCircle2, Eye, Search as SearchIcon, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp, DEPARTMENTS } from '@/contexts/AppContext'
import { useAuth } from '@/contexts/AuthContext'
import { FEE_CATEGORIES, computeStatus } from '@/services/feeService'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import SearchBar from '@/components/ui/SearchBar'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import ExcelUploadModal from '@/components/ExcelUploadModal'
import { exportFeesToExcel, importStudentsFromExcel } from '@/utils/excelUtils'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)
const PAGE_SIZE = 12

const STATUS_COLORS = {
  paid:     { bg: 'rgba(5,150,105,0.1)',   text: '#059669', border: 'rgba(5,150,105,0.25)' },
  partial:  { bg: 'rgba(99,102,241,0.1)', text: '#6366f1', border: 'rgba(99,102,241,0.25)' },
  pending:  { bg: 'rgba(217,119,6,0.1)',   text: '#d97706', border: 'rgba(217,119,6,0.25)' },
  overdue:  { bg: 'rgba(220,38,38,0.1)',   text: '#dc2626', border: 'rgba(220,38,38,0.25)' },
}

function ProgressBar({ value, total }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0
  return (
    <div className="relative h-1.5 rounded-full overflow-hidden w-full" style={{ background: 'var(--border-color)' }}>
      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #1E3A8A, #7C3AED)' }} />
    </div>
  )
}

export default function Fees() {
  const { state } = useApp()
  const { role } = useAuth()
  const navigate = useNavigate()
  const { students, feeCategories } = state

  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [showFilters, setShowFilters] = useState(false)
  const [page, setPage] = useState(1)
  const [viewMode, setViewMode] = useState('students') // 'students' | 'categories'
  const [showUploadModal, setShowUploadModal] = useState(false)

  /* ── Build enriched student list ── */
  const enrichedStudents = useMemo(() => {
    return students.map(student => {
      const fees = feeCategories.filter(f => f.student_id === student.id)
        .map(f => ({ ...f, status: computeStatus(f) }))
      const total   = fees.reduce((s, f) => s + (f.total_amount || 0), 0)
      const paid    = fees.reduce((s, f) => s + (f.paid_amount || 0), 0)
      const pending = fees.reduce((s, f) => s + (f.pending_amount || 0), 0)
      const overdue = fees.filter(f => f.status === 'overdue').length
      const overallStatus = fees.length === 0 ? 'pending'
        : fees.every(f => f.status === 'paid') ? 'paid'
        : fees.some(f => f.status === 'overdue') ? 'overdue'
        : fees.some(f => f.status === 'partial' || f.status === 'paid') ? 'partial'
        : 'pending'

      return { student, fees, total, paid, pending, overdue, overallStatus }
    })
  }, [students, feeCategories])

  /* ── Build flat category view ── */
  const allCategories = useMemo(() => {
    return feeCategories.map(fc => {
      const student = students.find(s => s.id === fc.student_id)
      return { ...fc, student, status: computeStatus(fc) }
    })
  }, [feeCategories, students])

  /* ── Filtered lists ── */
  const filteredStudents = useMemo(() => {
    let list = enrichedStudents
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(({ student }) =>
        student.name.toLowerCase().includes(q) ||
        student.roll_number.toLowerCase().includes(q) ||
        student.department.toLowerCase().includes(q)
      )
    }
    if (deptFilter !== 'All') list = list.filter(({ student }) => student.department === deptFilter)
    if (statusFilter !== 'All') list = list.filter(r => r.overallStatus === statusFilter)
    return list
  }, [enrichedStudents, search, deptFilter, statusFilter])

  const filteredCategories = useMemo(() => {
    let list = allCategories
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(fc =>
        fc.student?.name?.toLowerCase().includes(q) ||
        fc.student?.roll_number?.toLowerCase().includes(q) ||
        fc.category_label?.toLowerCase().includes(q)
      )
    }
    if (deptFilter !== 'All') list = list.filter(fc => fc.student?.department === deptFilter)
    if (statusFilter !== 'All') list = list.filter(fc => fc.status === statusFilter)
    if (categoryFilter !== 'All') list = list.filter(fc => fc.category === categoryFilter)
    return list
  }, [allCategories, search, deptFilter, statusFilter, categoryFilter])

  const activeList = viewMode === 'students' ? filteredStudents : filteredCategories
  const totalPages = Math.ceil(activeList.length / PAGE_SIZE)
  const paged = activeList.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  /* ── Global totals ── */
  const globalTotals = useMemo(() => ({
    total:    feeCategories.reduce((s, f) => s + (f.total_amount || 0), 0),
    paid:     feeCategories.reduce((s, f) => s + (f.paid_amount || 0), 0),
    pending:  feeCategories.reduce((s, f) => s + (f.pending_amount || 0), 0),
    overdue:  feeCategories.filter(f => computeStatus(f) === 'overdue').length,
    students: students.length,
  }), [feeCategories, students])

  const pct = globalTotals.total > 0 ? Math.round((globalTotals.paid / globalTotals.total) * 100) : 0

  const handleExport = () => {
    const enriched = students.map(s => ({ student: s, fee: { total_fee: 0, paid_amount: 0, pending_amount: 0, ...{} } }))
    exportFeesToExcel(enriched)
    toast.success('Fee report exported')
  }

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const imported = await importStudentsFromExcel(file)
      if (imported && imported.length > 0) {
        if (imported.feeCategories && imported.feeCategories.length > 0) {
          dispatch({ type: 'IMPORT_FEES_BULK', feeCategories: imported.feeCategories, by: user?.email })
        }
        dispatch({ type: 'ADD_STUDENTS_BULK', students: imported, by: user?.email })
        toast.success(`Imported ${imported.length} students & ${imported.feeCategories?.length || 0} fee records`)
      }
    } catch (err) {
      toast.error('Import failed: ' + err.message)
    }
    e.target.value = ''
  }

  const handleLoadBCom = () => {
    dispatch({ type: 'LOAD_BCOM_DATA', by: user?.email })
    toast.success('Synchronized 29 II B.Com CA student & fee schedules')
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Fee Management</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {globalTotals.students} students · {feeCategories.length} fee categories tracked
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" size="sm" onClick={handleLoadBCom}>
            Sync II B.Com CA Sheet
          </Button>
          <Button variant="secondary" size="sm" icon={<Upload size={14} />} onClick={() => setShowUploadModal(true)}>
            Import Excel
          </Button>
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={handleExport}>
            Export Report
          </Button>
        </div>
      </div>

      {/* Global Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
        {[
          { label: 'Total Fees', value: fmt(globalTotals.total), isPrimary: true },
          { label: 'Collected', value: fmt(globalTotals.paid), isPrimary: true },
          { label: 'Pending', value: fmt(globalTotals.pending), isPrimary: false },
          { label: 'Overdue Items', value: globalTotals.overdue, isPrimary: false },
        ].map((card, i) => (
          <motion.div key={card.label} className={`bg-white border rounded-lg p-5 flex flex-col justify-between transition-shadow hover:shadow-md ${card.isPrimary ? 'border-indigo-500 shadow-sm' : 'border-slate-200 hover:border-slate-300'}`}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500 mb-2">{card.label}</div>
            <div className={`font-serif font-bold ${card.isPrimary ? 'text-3xl text-slate-900' : 'text-2xl text-slate-800'}`}>{card.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Overall progress */}
      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp size={14} className="text-slate-400" />
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">Institution-wide Collection Progress</span>
          </div>
          <span className="text-lg font-bold font-serif text-indigo-600">{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden bg-slate-100">
          <motion.div className="h-full rounded-full bg-indigo-500"
            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }} />
        </div>
      </div>

      {/* View Toggle + Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-3">
        <div className="flex gap-3 flex-wrap items-center justify-between">
          <div className="flex gap-3 flex-wrap items-center">
            <SearchBar value={search} onChange={v => { setSearch(v); setPage(1) }}
              placeholder="Search students..." className="flex-1 min-w-[240px]" />

            <Button variant="secondary" size="sm" icon={<Filter size={14} />} onClick={() => setShowFilters(v => !v)}>
              Filters {showFilters ? '▲' : '▼'}
            </Button>
          </div>
          
          {/* View mode toggle */}
          <div className="flex gap-1 p-1 rounded-md bg-slate-100 border border-slate-200">
            {[
              { id: 'students', label: 'By Student' },
              { id: 'categories', label: 'By Category' },
            ].map(v => (
              <button key={v.id} onClick={() => { setViewMode(v.id); setPage(1) }}
                className={`px-3 py-1.5 rounded flex-1 text-[11px] font-bold uppercase tracking-wider transition-all ${
                  viewMode === v.id ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'
                }`}>
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {showFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            className="flex gap-3 flex-wrap pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
            <select value={deptFilter} onChange={e => { setDeptFilter(e.target.value); setPage(1) }} className="form-input w-auto text-xs">
              <option value="All">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }} className="form-input w-auto text-xs">
              <option value="All">All Status</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
            {viewMode === 'categories' && (
              <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1) }} className="form-input w-auto text-xs">
                <option value="All">All Categories</option>
                {FEE_CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
            )}
          </motion.div>
        )}
      </div>

      {/* Results info */}
      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
        Showing {activeList.length} {viewMode === 'students' ? 'student' : 'fee categor'}{activeList.length !== 1 ? (viewMode === 'students' ? 's' : 'ies') : (viewMode === 'students' ? '' : 'y')}
      </div>

      {/* ── Student View ── */}
      {viewMode === 'students' && (
        <div className="card overflow-hidden" style={{ padding: 0 }}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="table-header">
                  {['Student', 'Department', 'Total', 'Paid', 'Pending', 'Overdue', 'Status', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={8}><EmptyState icon={IndianRupee} title="No students found" /></td></tr>
                ) : (
                  paged.map(({ student, total, paid, pending, overdue, overallStatus }, i) => {
                    const cfg = STATUS_COLORS[overallStatus] || STATUS_COLORS.pending
                    return (
                      <motion.tr key={student.id} className="table-row group hover:bg-slate-50 cursor-default"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            <Avatar name={student.name} size={32} />
                            <div>
                              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{student.name}</div>
                              <div className="text-[11px] font-mono" style={{ color: 'var(--text-muted)' }}>{student.roll_number}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="text-[11px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-600 font-medium">
                            {student.department}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(total)}</td>
                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#059669' }}>{fmt(paid)}</td>
                        <td className="px-4 py-3">
                          <div className="space-y-1">
                            <div className="text-sm font-semibold" style={{ color: pending > 0 ? '#dc2626' : '#059669' }}>
                              {fmt(pending)}
                            </div>
                            <ProgressBar value={paid} total={total} />
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {overdue > 0 ? (
                            <span className="flex items-center gap-1 text-xs font-semibold" style={{ color: '#dc2626' }}>
                              <AlertTriangle size={12} /> {overdue}
                            </span>
                          ) : (
                            <CheckCircle2 size={14} style={{ color: '#059669' }} />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                            style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}>
                            {overallStatus.charAt(0).toUpperCase() + overallStatus.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="transition-opacity">
                            <button className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              onClick={() => navigate(`/students/${student.id}`)} title="View profile">
                              <Eye size={14} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-color)' }}>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, activeList.length)} of {activeList.length}
              </span>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </div>
      )}

      {/* ── Category View ── */}
      {viewMode === 'categories' && (
        <div className="card overflow-hidden" style={{ padding: 0 }}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="table-header">
                  {['Student', 'Category', 'Academic Year', 'Due Date', 'Total', 'Paid', 'Pending', 'Status', ''].map(h => (
                    <th key={h} className="px-4 py-3 text-left whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paged.length === 0 ? (
                  <tr><td colSpan={9}><EmptyState icon={IndianRupee} title="No fee records found" /></td></tr>
                ) : (
                  paged.map((fc, i) => {
                    const cfg = STATUS_COLORS[fc.status] || STATUS_COLORS.pending
                    const isOverdue = fc.status === 'overdue'
                    return (
                      <motion.tr key={fc.id} className="table-row"
                        style={{ background: isOverdue ? 'rgba(220,38,38,0.02)' : undefined }}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar name={fc.student?.name || '?'} size={28} />
                            <div>
                              <div className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>{fc.student?.name}</div>
                              <div className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{fc.student?.roll_number}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{fc.category_label}</td>
                        <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{fc.academic_year}</td>
                        <td className="px-4 py-3 text-xs font-medium" style={{ color: isOverdue ? '#dc2626' : 'var(--text-secondary)' }}>
                          {fc.due_date ? new Date(fc.due_date).toLocaleDateString('en-IN') : '—'}
                          {isOverdue && <span className="ml-1 text-xs">⚠</span>}
                        </td>
                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(fc.total_amount)}</td>
                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: '#059669' }}>{fmt(fc.paid_amount)}</td>
                        <td className="px-4 py-3 text-sm font-semibold" style={{ color: fc.pending_amount > 0 ? '#dc2626' : '#059669' }}>{fmt(fc.pending_amount)}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold"
                            style={{ background: cfg.bg, color: cfg.text, border: `1px solid ${cfg.border}` }}>
                            {fc.status.charAt(0).toUpperCase() + fc.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="transition-opacity">
                            <button className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              onClick={() => navigate(`/students/${fc.student_id}`)} title="View profile">
                              <Eye size={14} />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-color)' }}>
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, activeList.length)} of {activeList.length}
              </span>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </div>
      )}

      {/* Excel Upload & Preview Modal */}
      <ExcelUploadModal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
      />
    </div>
  )
}
