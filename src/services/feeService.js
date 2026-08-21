/**
 * feeService.js
 * CRUD service for fee_categories using Supabase.
 */
import { supabase } from './supabase'

/* ─── Fee Category Definitions ───────────────────────── */
export const FEE_CATEGORIES = [
  { key: 'semester',      label: 'Semester Fees',      icon: 'book-open',      color: '#1E3A8A' },
  { key: 'exam',          label: 'Exam Fees',           icon: 'file-text',      color: '#7C3AED' },
  { key: 'hostel',        label: 'Hostel Fees',         icon: 'home',           color: '#06B6D4' },
  { key: 'mess',          label: 'Mess Fees',           icon: 'utensils',       color: '#059669' },
  { key: 'bus',           label: 'Bus Fees',            icon: 'bus',            color: '#d97706' },
  { key: 'miscellaneous', label: 'Miscellaneous Fees',  icon: 'more-horizontal',color: '#6366f1' },
  { key: 'attendance',    label: 'Attendance Fees',     icon: 'clipboard-list', color: '#dc2626' },
]

export const getFeeCategory = (key) =>
  FEE_CATEGORIES.find((c) => c.key === key) || { key, label: key, color: '#7C3AED' }

/* ─── Status Computation ─────────────────────────────── */
export function computeStatus(record) {
  const { paid_amount, total_amount, due_date } = record
  if (!total_amount || total_amount === 0) return 'pending'
  if (paid_amount >= total_amount) return 'paid'
  const isOverdue = due_date && new Date(due_date) < new Date()
  if (isOverdue) return 'overdue'
  if (paid_amount > 0) return 'partial'
  return 'pending'
}

/* ─── Fetch all fee categories for a student ─────────── */
export async function fetchStudentFees(studentId) {
  const { data, error } = await supabase
    .from('fee_categories')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: true })
  if (error) throw error
  return data || []
}

/* ─── Fetch all fee categories (all students) ────────── */
export async function fetchAllFeeCategories() {
  const { data, error } = await supabase
    .from('fee_categories')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

/* ─── Add fee category ───────────────────────────────── */
export async function addFeeCategory(record) {
  const withStatus = {
    ...record,
    payment_status: computeStatus(record),
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await supabase
    .from('fee_categories')
    .insert(withStatus)
    .select()
    .single()
  if (error) throw error
  return data
}

/* ─── Update fee category ────────────────────────────── */
export async function updateFeeCategory(id, updates) {
  const withStatus = {
    ...updates,
    payment_status: computeStatus({ ...updates }),
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await supabase
    .from('fee_categories')
    .update(withStatus)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

/* ─── Delete fee category ────────────────────────────── */
export async function deleteFeeCategory(id) {
  const { error } = await supabase.from('fee_categories').delete().eq('id', id)
  if (error) throw error
}

/* ─── Record payment to a fee category ──────────────── */
export async function recordPayment(feeId, paymentEntry) {
  const { data: current, error: fetchError } = await supabase
    .from('fee_categories')
    .select('*')
    .eq('id', feeId)
    .single()
  if (fetchError) throw fetchError
  if (!current) throw new Error('Fee category not found')

  const newPaid = (current.paid_amount || 0) + paymentEntry.amount
  const newPending = Math.max(0, (current.total_amount || 0) - newPaid)
  const newStatus = computeStatus({ ...current, paid_amount: newPaid })

  const enrichedPaymentEntry = {
    ...paymentEntry,
    previous_paid: current.paid_amount || 0,
    total_paid_after: newPaid,
    remaining_balance: newPending,
    payment_status_after: newStatus,
  }

  const newHistory = [...(current.payment_history || []), enrichedPaymentEntry]
  const updated = {
    ...current,
    paid_amount: newPaid,
    pending_amount: newPending,
    payment_history: newHistory,
    payment_status: newStatus,
    updated_at: new Date().toISOString(),
  }

  return updateFeeCategory(feeId, updated)
}

/* ─── Delete all fee categories for a student ────────── */
export async function deleteStudentFees(studentId) {
  const { error } = await supabase
    .from('fee_categories')
    .delete()
    .eq('student_id', studentId)
  if (error) throw error
}
