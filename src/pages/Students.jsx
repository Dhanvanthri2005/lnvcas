/**
 * Students.jsx
 * Full student management page with CRUD, search, filter, sort, and pagination.
 */
import React, { useState, useMemo, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit2, Trash2, Eye, Download, Upload, ChevronUp, ChevronDown, Filter } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp, DEPARTMENTS } from '@/contexts/AppContext'
import { useAuth } from '@/contexts/AuthContext'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import SearchBar from '@/components/ui/SearchBar'
import Pagination from '@/components/ui/Pagination'
import EmptyState from '@/components/ui/EmptyState'
import { ConfirmModal } from '@/components/ui/Modal'
import StudentForm from '@/components/StudentForm'
import AccessKeyModal from '@/components/AccessKeyModal'
import ExcelUploadModal from '@/components/ExcelUploadModal'
import { exportStudentsToExcel, importStudentsFromExcel } from '@/utils/excelUtils'

const PAGE_SIZE = 10
const YEARS = ['1', '2', '3']

function SortIcon({ col, sortCol, sortDir }) {
  if (sortCol !== col) return <ChevronUp size={12} className="opacity-30 text-slate-400" />
  return sortDir === 'asc' ? <ChevronUp size={12} className="text-indigo-600" /> : <ChevronDown size={12} className="text-indigo-600" />
}

export default function Students() {
  const { state, dispatch } = useApp()
  const { user } = useAuth()
  const navigate = useNavigate()

  const { students, feeCategories } = state

  // UI state
  const [search, setSearch] = useState('')
  const [deptFilter, setDeptFilter] = useState('All')
  const [yearFilter, setYearFilter] = useState('All')
  const [feeFilter, setFeeFilter] = useState('All')
  const [sortCol, setSortCol] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [showForm, setShowForm] = useState(false)
  const [editStudent, setEditStudent] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showFilters, setShowFilters] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)

  // ── Access-key gate ──────────────────────────────────────────────────────────
  // pendingAction: { type: 'add'|'edit'|'delete', payload?: any }
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [pendingAction, setPendingAction] = useState(null)

  /** Call this instead of opening the form / delete confirm directly */
  const requestAction = (type, payload = null) => {
    if (type === 'add') {
      setEditStudent(null)
      setShowForm(true)
      return
    }
    setPendingAction({ type, payload })
    setShowKeyModal(true)
  }

  /** Called when correct key is entered */
  const onKeyVerified = () => {
    setShowKeyModal(false)
    if (!pendingAction) return
    const { type, payload } = pendingAction
    if (type === 'add')    { setEditStudent(null);    setShowForm(true) }
    if (type === 'edit')   { setEditStudent(payload); setShowForm(true) }
    if (type === 'delete') { setDeleteTarget(payload) }
    setPendingAction(null)
  }

  const getFeeStatus = useCallback((studentId) => {
    const stuFees = feeCategories.filter(f => f.student_id === studentId)
    if (!stuFees.length) return 'pending'
    if (stuFees.every(f => f.payment_status === 'paid')) return 'paid'
    if (stuFees.some(f => f.payment_status === 'overdue')) return 'overdue'
    if (stuFees.some(f => f.payment_status === 'partial' || f.payment_status === 'paid')) return 'partial'
    return 'pending'
  }, [feeCategories])

  // Filtered + sorted data
  const filtered = useMemo(() => {
    let list = [...students]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.roll_number.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q) ||
        s.phone?.includes(q)
      )
    }
    if (deptFilter !== 'All') list = list.filter(s => s.department === deptFilter)
    if (yearFilter !== 'All') list = list.filter(s => s.year === yearFilter)
    if (feeFilter !== 'All') list = list.filter(s => getFeeStatus(s.id) === feeFilter)

    list.sort((a, b) => {
      let va = a[sortCol] || ''
      let vb = b[sortCol] || ''
      if (sortCol === 'fee_status') { va = getFeeStatus(a.id); vb = getFeeStatus(b.id) }
      const cmp = String(va).localeCompare(String(vb))
      return sortDir === 'asc' ? cmp : -cmp
    })
    return list
  }, [students, search, deptFilter, yearFilter, feeFilter, sortCol, sortDir, getFeeStatus])

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE)
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('asc') }
  }

  const handleDelete = () => {
    dispatch({ type: 'DELETE_STUDENT', id: deleteTarget.id, by: user?.email })
    toast.success(`${deleteTarget.name} removed successfully`)
    setDeleteTarget(null)
  }

  const handleExport = () => {
    exportStudentsToExcel(filtered)
    toast.success('Student data exported to Excel')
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
        toast.success(`${imported.length} students ${imported.feeCategories ? `and ${imported.feeCategories.length} fee records ` : ''}imported successfully`)
      }
    } catch (err) {
      toast.error('Import failed: ' + err.message)
    }
    e.target.value = ''
  }

  const handleLoadBCom = () => {
    dispatch({ type: 'LOAD_BCOM_DATA', by: user?.email })
    toast.success('Loaded 29 II B.Com CA records & fee details')
  }

  const COL_HEADERS = [
    { key: 'name', label: 'Student' },
    { key: 'roll_number', label: 'Roll No.' },
    { key: 'department', label: 'Department' },
    { key: 'year', label: 'Year' },
    { key: 'phone', label: 'Phone' },
    { key: 'fee_status', label: 'Fee Status' },
    { key: null, label: 'Actions' },
  ]

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Students</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {filtered.length} of {students.length} students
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
            Export
          </Button>
          <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => requestAction('add')}
            id="add-student-btn">
            Add Student
          </Button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-3">
        <div className="flex gap-3 flex-wrap items-center">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1) }}
            placeholder="Search by name, roll number, department..."
            className="flex-1 min-w-[300px]"
          />
          <Button variant="secondary" size="sm" icon={<Filter size={14} />} onClick={() => setShowFilters(v => !v)}>
            Filters {showFilters ? '▲' : '▼'}
          </Button>
        </div>

        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="flex gap-3 flex-wrap pt-2 border-t"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <select
              value={deptFilter}
              onChange={e => { setDeptFilter(e.target.value); setPage(1) }}
              className="form-input w-auto text-xs"
            >
              <option value="All">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select
              value={yearFilter}
              onChange={e => { setYearFilter(e.target.value); setPage(1) }}
              className="form-input w-auto text-xs"
            >
              <option value="All">All Years</option>
              {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
            <select
              value={feeFilter}
              onChange={e => { setFeeFilter(e.target.value); setPage(1) }}
              className="form-input w-auto text-xs"
            >
              <option value="All">All Fee Status</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
              <option value="pending">Pending</option>
            </select>
          </motion.div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden" style={{ padding: 0 }}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="table-header">
                {COL_HEADERS.map(({ key, label }) => (
                  <th
                    key={label}
                    className="px-4 py-3 text-left whitespace-nowrap"
                    onClick={() => key && handleSort(key)}
                    style={{ cursor: key ? 'pointer' : 'default' }}
                  >
                    <div className="flex items-center gap-1">
                      {label}
                      {key && <SortIcon col={key} sortCol={sortCol} sortDir={sortDir} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={COL_HEADERS.length}>
                    <EmptyState
                      title="No students found"
                      message={search ? 'Try adjusting your search or filters.' : 'Add your first student to get started.'}
                      action={
                        !search && (
                          <Button variant="primary" size="sm" icon={<Plus size={14} />}
                            onClick={() => requestAction('add')}>
                            Add Student
                          </Button>
                        )
                      }
                    />
                  </td>
                </tr>
              ) : (
                paged.map((student, i) => (
                  <motion.tr
                    key={student.id}
                    className="table-row group hover:bg-slate-50 cursor-default"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    {/* Student name + avatar */}
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} photoUrl={student.photo_url} size={32} />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{student.name}</div>
                          <div className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>{student.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>{student.roll_number}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-[11px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-600 font-medium">
                        {student.department}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>Year {student.year}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{student.phone}</td>
                    <td className="px-4 py-3">
                      <Badge status={getFeeStatus(student.id)} />
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1 transition-opacity">
                        <button
                          onClick={() => navigate(`/students/${student.id}`)}
                          className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="View profile"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => requestAction('edit', student)}
                          className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Edit student"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => requestAction('delete', student)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete student"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-color)' }}>
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </span>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        )}
      </div>

      {/* Student Form Modal */}
      <StudentForm
        open={showForm}
        onClose={() => setShowForm(false)}
        student={editStudent}
      />

      {/* Delete Confirmation */}
      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Student"
        message={`Are you sure you want to permanently delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete Student"
      />

      {/* Access Key Gate */}
      <AccessKeyModal
        open={showKeyModal}
        operation={pendingAction?.type ?? 'add'}
        onVerified={onKeyVerified}
        onClose={() => { setShowKeyModal(false); setPendingAction(null) }}
      />

      {/* Excel Upload & Preview Modal */}
      <ExcelUploadModal
        open={showUploadModal}
        onClose={() => setShowUploadModal(false)}
      />
    </div>
  )
}
