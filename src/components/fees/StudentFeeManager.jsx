/**
 * StudentFeeManager.jsx
 * Comprehensive fee management dashboard for a single student profile.
 * Admins: full CRUD + record payments + view receipts
 * Staff/Students: read-only view
 */
import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Plus, Edit2, Trash2, IndianRupee, Receipt, ChevronDown,
  ChevronUp, AlertTriangle, CheckCircle2, Clock, TrendingUp,
  BookOpen, FileText, Home, Utensils, Bus, MoreHorizontal, ClipboardList,
  Search, Filter, CreditCard,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useApp } from '@/contexts/AppContext'
import { useAuth } from '@/contexts/AuthContext'
import { FEE_CATEGORIES, getFeeCategory, computeStatus } from '@/services/feeService'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { ConfirmModal } from '@/components/ui/Modal'
import AddEditFeeModal from './AddEditFeeModal'
import RecordPaymentModal from './RecordPaymentModal'
import FeeReceiptModal from './FeeReceiptModal'
import FeeBillModal from './FeeBillModal'

/* ─── Helpers ──────────────────────────────────────── */
const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

const LUCIDE_ICONS = {
  'book-open': BookOpen,
  'file-text': FileText,
  'home': Home,
  'utensils': Utensils,
  'bus': Bus,
  'more-horizontal': MoreHorizontal,
  'clipboard-list': ClipboardList,
}

const STATUS_CONFIGS = {
  paid:     { icon: CheckCircle2, color: '#059669', bg: 'rgba(5,150,105,0.1)',   border: 'rgba(5,150,105,0.25)',   label: 'Paid' },
  partial:  { icon: Clock,        color: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.25)', label: 'Partial' },
  pending:  { icon: Clock,        color: '#d97706', bg: 'rgba(217,119,6,0.1)',   border: 'rgba(217,119,6,0.25)',   label: 'Pending' },
  overdue:  { icon: AlertTriangle,color: '#dc2626', bg: 'rgba(220,38,38,0.1)',   border: 'rgba(220,38,38,0.25)',   label: 'Overdue' },
}

/* ─── Fee Status Badge ──────────────────────────────── */
function FeeStatusBadge({ status }) {
  const cfg = STATUS_CONFIGS[status] || STATUS_CONFIGS.pending
  const Icon = cfg.icon
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>
      <Icon size={11} />
      {cfg.label}
    </span>
  )
}

/* ─── Progress Bar ──────────────────────────────────── */
function ProgressBar({ value, total, color = '#059669', height = 6 }) {
  const pct = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0
  return (
    <div className="relative rounded-full overflow-hidden" style={{ height, background: 'var(--border-color)' }}>
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        style={{ background: color }}
      />
    </div>
  )
}

/* ─── Payment History Row ───────────────────────────── */
function PaymentHistoryPanel({ payments, feeCategory, student, isAdmin }) {
  const [viewReceipt, setViewReceipt] = useState(null)
  if (!payments?.length) {
    return <div className="text-xs py-3 text-center" style={{ color: 'var(--text-muted)' }}>No payments recorded yet</div>
  }
  return (
    <div className="space-y-2">
      {payments.map((p, i) => (
        <div key={p.id || i} className="flex items-center justify-between p-3 rounded-xl"
          style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(5,150,105,0.1)' }}>
              <IndianRupee size={13} style={{ color: '#059669' }} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{fmt(p.amount)}</div>
              <div className="text-xs flex items-center gap-2 flex-wrap" style={{ color: 'var(--text-muted)' }}>
                <span>{p.payment_mode}</span>
                {p.transaction_ref && <span className="font-mono">#{p.transaction_ref}</span>}
                {p.remarks && <span>· {p.remarks}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="text-right">
              <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                {new Date(p.payment_date || p.date).toLocaleDateString('en-IN')}
              </div>
              {p.receipt_number && (
                <div className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>{p.receipt_number}</div>
              )}
            </div>
            {p.receipt_number && (
              <button
                onClick={() => setViewReceipt(p)}
                className="p-1.5 rounded-lg transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                style={{ color: '#1E3A8A' }} title="View Receipt"
              >
                <Receipt size={13} />
              </button>
            )}
          </div>
        </div>
      ))}

      <FeeReceiptModal
        open={!!viewReceipt}
        onClose={() => setViewReceipt(null)}
        payment={viewReceipt}
        feeCategory={feeCategory}
        student={student}
      />
    </div>
  )
}

/* ─── Fee Category Row ──────────────────────────────── */
function FeeCategoryRow({ fee, student, isAdmin, onEdit, onDelete, onPay, onBill }) {
  const [expanded, setExpanded] = useState(false)
  const catDef = getFeeCategory(fee.category)
  const Icon = LUCIDE_ICONS[catDef.icon] || CreditCard
  const pct = fee.total_amount > 0 ? Math.min(100, Math.round((fee.paid_amount / fee.total_amount) * 100)) : 0
  const status = computeStatus(fee)
  const isOverdue = status === 'overdue'

  return (
    <motion.div
      className="rounded-xl overflow-hidden"
      style={{ border: `1px solid ${isOverdue ? 'rgba(220,38,38,0.3)' : 'var(--border-color)'}` }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Main row */}
      <div
        className="flex items-center gap-3 p-4 cursor-pointer transition-colors"
        style={{ background: isOverdue ? 'rgba(220,38,38,0.03)' : 'var(--bg-card)' }}
        onClick={() => setExpanded(v => !v)}
      >
        {/* Category icon */}
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${catDef.color}18`, border: `1px solid ${catDef.color}30` }}>
          <Icon size={16} style={{ color: catDef.color }} />
        </div>

        {/* Category info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{fee.category_label}</span>
            <FeeStatusBadge status={status} />
            {fee.academic_year && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>AY {fee.academic_year}</span>
            )}
            {fee.semester && (
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>· Sem {fee.semester}</span>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-2">
            <ProgressBar value={fee.paid_amount} total={fee.total_amount} color={catDef.color} height={5} />
          </div>
        </div>

        {/* Amounts */}
        <div className="hidden sm:grid grid-cols-3 gap-4 text-right flex-shrink-0">
          <div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Total</div>
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{fmt(fee.total_amount)}</div>
          </div>
          <div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Paid</div>
            <div className="text-sm font-semibold" style={{ color: '#059669' }}>{fmt(fee.paid_amount)}</div>
          </div>
          <div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Pending</div>
            <div className="text-sm font-semibold" style={{ color: fee.pending_amount > 0 ? '#dc2626' : '#059669' }}>
              {fmt(fee.pending_amount)}
            </div>
          </div>
        </div>

        {/* Due date */}
        <div className="hidden md:block text-right flex-shrink-0 w-24">
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Due Date</div>
          <div className="text-xs font-medium" style={{ color: isOverdue ? '#dc2626' : 'var(--text-secondary)' }}>
            {fee.due_date ? new Date(fee.due_date).toLocaleDateString('en-IN') : '—'}
          </div>
        </div>

        {/* Actions */}
        {isAdmin && (
          <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
            {status !== 'paid' && (
              <>
                <button onClick={() => onBill(fee)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20"
                  style={{ color: '#2563eb' }} title="Generate Bill">
                  <FileText size={14} />
                </button>
                <button onClick={() => onPay(fee)}
                  className="p-1.5 rounded-lg transition-colors hover:bg-green-50 dark:hover:bg-green-900/20"
                  style={{ color: '#059669' }} title="Record Payment">
                  <IndianRupee size={14} />
                </button>
              </>
            )}
            <button onClick={() => onEdit(fee)}
              className="p-1.5 rounded-lg transition-colors hover:bg-purple-50 dark:hover:bg-purple-900/20"
              style={{ color: '#7C3AED' }} title="Edit">
              <Edit2 size={14} />
            </button>
            <button onClick={() => onDelete(fee)}
              className="p-1.5 rounded-lg transition-colors hover:bg-red-50 dark:hover:bg-red-900/20"
              style={{ color: '#dc2626' }} title="Delete">
              <Trash2 size={14} />
            </button>
          </div>
        )}

        <button className="flex-shrink-0" style={{ color: 'var(--text-muted)' }}>
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {/* Expanded — mobile amounts + payment history */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3" style={{ borderTop: '1px solid var(--border-color)' }}>
              {/* Mobile amounts */}
              <div className="sm:hidden grid grid-cols-3 gap-2 pt-3 text-center">
                {[
                  { l: 'Total', v: fmt(fee.total_amount), c: 'var(--text-primary)' },
                  { l: 'Paid', v: fmt(fee.paid_amount), c: '#059669' },
                  { l: 'Pending', v: fmt(fee.pending_amount), c: '#dc2626' },
                ].map(i => (
                  <div key={i.l} className="p-2 rounded-lg" style={{ background: 'var(--bg-input)' }}>
                    <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{i.l}</div>
                    <div className="text-sm font-bold" style={{ color: i.c }}>{i.v}</div>
                  </div>
                ))}
              </div>

              {/* Due date on mobile */}
              {fee.due_date && (
                <div className="md:hidden text-xs" style={{ color: isOverdue ? '#dc2626' : 'var(--text-muted)' }}>
                  Due: {new Date(fee.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                </div>
              )}

              {/* Payment History */}
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>
                  Payment History ({fee.payment_history?.length || 0})
                </div>
                <PaymentHistoryPanel
                  payments={fee.payment_history}
                  feeCategory={fee}
                  student={student}
                  isAdmin={isAdmin}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ─── Main Component ────────────────────────────────── */
export default function StudentFeeManager({ student }) {
  const { state, dispatch } = useApp()
  const { role } = useAuth()
  const isAdmin = role === 'admin' || role === 'staff'

  // Get this student's fee categories
  const studentFees = useMemo(
    () => state.feeCategories.filter(f => f.student_id === student.id),
    [state.feeCategories, student.id]
  )

  // Search & filter
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredFees = useMemo(() => {
    let list = studentFees.map(f => ({ ...f, payment_status: computeStatus(f) }))
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(f => f.category_label.toLowerCase().includes(q) || f.academic_year?.includes(q))
    }
    if (statusFilter !== 'all') list = list.filter(f => f.payment_status === statusFilter)
    return list
  }, [studentFees, search, statusFilter])

  // Modal state
  const [showAdd, setShowAdd] = useState(false)
  const [editFee, setEditFee] = useState(null)
  const [payFee, setPayFee] = useState(null)
  const [billFee, setBillFee] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Get existing category keys to prevent duplicates
  const usedCategories = useMemo(() => new Set(studentFees.map(f => `${f.category}|${f.academic_year}|${f.semester}`)), [studentFees])

  // Aggregate totals
  const totals = useMemo(() => {
    const all = studentFees.map(f => ({ ...f, status: computeStatus(f) }))
    return {
      total:    all.reduce((s, f) => s + (f.total_amount || 0), 0),
      paid:     all.reduce((s, f) => s + (f.paid_amount || 0), 0),
      pending:  all.reduce((s, f) => s + (f.pending_amount || 0), 0),
      overdue:  all.filter(f => f.status === 'overdue').reduce((s, f) => s + (f.pending_amount || 0), 0),
      overdueCount: all.filter(f => f.status === 'overdue').length,
      paidCount: all.filter(f => f.status === 'paid').length,
      categories: all.length,
    }
  }, [studentFees])

  const overallPct = totals.total > 0 ? Math.min(100, Math.round((totals.paid / totals.total) * 100)) : 0

  /* ─ Handlers ─ */
  const handleSaveFee = async (record, isEdit) => {
    if (isEdit) {
      dispatch({ type: 'UPDATE_FEE_CATEGORY', feeCategory: record, by: 'admin' })
      toast.success('Fee category updated')
    } else {
      dispatch({ type: 'ADD_FEE_CATEGORY', feeCategory: record, by: 'admin' })
      toast.success('Fee category added')
    }
  }

  const handleRecordPayment = async (paymentEntry) => {
    dispatch({ type: 'RECORD_PAYMENT', feeId: payFee.id, paymentEntry, by: 'admin' })
    toast.success(`Payment of ${fmt(paymentEntry.amount)} recorded`)
  }

  const handleDelete = async () => {
    setDeleting(true)
    dispatch({ type: 'DELETE_FEE_CATEGORY', id: deleteTarget.id, studentId: student.id, by: 'admin' })
    toast.success('Fee category removed')
    setDeleteTarget(null)
    setDeleting(false)
  }

  /* ─ Summary KPI Cards ─ */
  const KPI_CARDS = [
    { label: 'Total Fees', value: fmt(totals.total), gradient: 'linear-gradient(135deg, #1E3A8A, #2563eb)', desc: `${totals.categories} categories` },
    { label: 'Collected', value: fmt(totals.paid), gradient: 'linear-gradient(135deg, #059669, #06B6D4)', desc: `${totals.paidCount} fully paid` },
    { label: 'Pending', value: fmt(totals.pending), gradient: 'linear-gradient(135deg, #d97706, #7C3AED)', desc: `Balance remaining` },
    { label: 'Overdue', value: fmt(totals.overdue), gradient: 'linear-gradient(135deg, #dc2626, #d97706)', desc: `${totals.overdueCount} overdue items` },
  ]

  return (
    <div className="space-y-5">
      {/* Section Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #06B6D4, #7C3AED)' }}>
            <CreditCard size={16} color="white" />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>Fee Management</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {totals.categories} fee categories · {overallPct}% collected
            </p>
          </div>
        </div>
        {isAdmin && (
          <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setShowAdd(true)} id="add-fee-category-btn">
            Add Fee Category
          </Button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KPI_CARDS.map((card, i) => (
          <motion.div
            key={card.label}
            className="relative overflow-hidden rounded-xl p-4"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl" style={{ background: card.gradient }} />
            <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              {card.label}
            </div>
            <div className="text-xl font-extrabold" style={{ color: 'var(--text-primary)' }}>{card.value}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{card.desc}</div>
          </motion.div>
        ))}
      </div>

      {/* Overall Progress */}
      <motion.div
        className="card p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp size={14} style={{ color: '#7C3AED' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Overall Collection Progress</span>
          </div>
          <span className="text-lg font-extrabold gradient-text">{overallPct}%</span>
        </div>
        <ProgressBar value={totals.paid} total={totals.total} color="linear-gradient(90deg, #1E3A8A, #7C3AED, #06B6D4)" height={10} />
        <div className="flex justify-between mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <span>Paid: {fmt(totals.paid)}</span>
          <span>Remaining: {fmt(totals.pending)}</span>
          <span>Total: {fmt(totals.total)}</span>
        </div>
      </motion.div>

      {/* Search + Filter */}
      {studentFees.length > 0 && (
        <div className="flex gap-3 flex-wrap items-center">
          <div className="relative flex-1 min-w-40">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-muted)' }} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search fee categories..."
              className="form-input pl-9 text-xs"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="form-input w-auto text-xs"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="partial">Partial</option>
            <option value="pending">Pending</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>
      )}

      {/* Fee Categories List */}
      {filteredFees.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title={studentFees.length === 0 ? 'No fee categories added' : 'No results match your filters'}
          message={isAdmin && studentFees.length === 0
            ? 'Add fee categories like Semester Fees, Exam Fees, Hostel Fees and more.'
            : undefined}
          action={isAdmin && studentFees.length === 0 ? (
            <Button variant="primary" size="sm" icon={<Plus size={14} />} onClick={() => setShowAdd(true)}>
              Add Fee Category
            </Button>
          ) : undefined}
        />
      ) : (
        <div className="space-y-2">
          {filteredFees.map((fee, i) => (
            <FeeCategoryRow
              key={fee.id}
              fee={fee}
              student={student}
              isAdmin={isAdmin}
              onEdit={(f) => setEditFee(f)}
              onDelete={(f) => setDeleteTarget(f)}
              onPay={(f) => setPayFee(f)}
              onBill={(f) => setBillFee(f)}
            />
          ))}
        </div>
      )}

      {/* Category coverage hint for admins */}
      {isAdmin && studentFees.length > 0 && studentFees.length < FEE_CATEGORIES.length && (
        <div className="text-xs p-3 rounded-xl flex items-center gap-2"
          style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.2)', color: 'var(--text-muted)' }}>
          <Plus size={12} style={{ color: '#06B6D4' }} />
          {FEE_CATEGORIES.length - studentFees.length} fee categories not yet added. Click "Add Fee Category" to set them up.
        </div>
      )}

      {/* ── Modals ── */}
      <AddEditFeeModal
        open={showAdd || !!editFee}
        onClose={() => { setShowAdd(false); setEditFee(null) }}
        studentId={student.id}
        studentName={student.name}
        existingFee={editFee}
        onSave={handleSaveFee}
      />

      <RecordPaymentModal
        open={!!payFee}
        onClose={() => setPayFee(null)}
        feeCategory={payFee}
        studentName={student.name}
        onRecord={handleRecordPayment}
      />

      <FeeBillModal
        open={!!billFee}
        onClose={() => setBillFee(null)}
        feeCategory={billFee}
        student={student}
      />

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Fee Category"
        message={`Are you sure you want to delete "${deleteTarget?.category_label}" for ${student.name}? All payment history will be lost.`}
        confirmLabel="Delete"
      />
    </div>
  )
}
