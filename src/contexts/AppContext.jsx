/**
 * AppContext.jsx
 * Global application state using React Context + useReducer.
 * Manages students, fee categories, and activity logs.
 * Uses Supabase when configured, localStorage otherwise.
 * NO demo/seed data — works with actual records only.
 */
import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import { fetchStudents, addStudent, updateStudent, deleteStudent, fetchActivityLogs, addActivityLog } from '@/services/studentService'
import { fetchAllFeeCategories, addFeeCategory, updateFeeCategory, deleteFeeCategory, deleteStudentFees, computeStatus } from '@/services/feeService'

export const DEPARTMENTS = ['B.Com', 'B.Com CA', 'B.Sc Computer Science', 'B.Sc Information Technology', 'BCA']

/* ─── Initial State ──────────────────────────────────── */
const initialState = {
  students: [],
  feeCategories: [],
  logs: [],
  loading: true,
  error: null,
}

/* ─── Log Helpers ────────────────────────────────────── */
const ACTION_ICONS = {
  STUDENT_ADDED: 'user-plus',
  STUDENT_UPDATED: 'user-pen',
  STUDENT_DELETED: 'user-minus',
  FEE_ADDED: 'plus-circle',
  FEE_UPDATED: 'edit',
  FEE_DELETED: 'trash-2',
  FEE_PAID: 'indian-rupee',
  LOGIN: 'log-in',
}

export function createLog(action, description, performed_by = 'system') {
  return {
    id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    action,
    description,
    performed_by,
    timestamp: new Date().toISOString(),
    icon: ACTION_ICONS[action] || 'activity',
  }
}

/* ─── Pure Reducer ───────────────────────────────────── */
function appReducer(state, action) {
  switch (action.type) {

    case 'INIT':
      return {
        ...state,
        students: action.students || [],
        feeCategories: action.feeCategories || [],
        logs: action.logs || [],
        loading: false,
        error: null,
      }

    case 'SET_LOADING':
      return { ...state, loading: action.value }

    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false }

    /* ── Students ── */
    case 'ADD_STUDENT':
      return {
        ...state,
        students: [action.student, ...state.students],
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'REPLACE_STUDENT':
      return {
        ...state,
        students: state.students.map(s =>
          s === action.tempStudent || (s.name === action.tempStudent.name && s.roll_number === action.tempStudent.roll_number && !s.id)
            ? action.realStudent
            : s
        ),
      }

    case 'ADD_STUDENTS_BULK':
      return {
        ...state,
        students: [...action.students, ...state.students],
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'UPDATE_STUDENT':
      return {
        ...state,
        students: state.students.map(s => s.id === action.student.id ? action.student : s),
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'DELETE_STUDENT':
      return {
        ...state,
        students: state.students.filter(s => s.id !== action.id),
        feeCategories: state.feeCategories.filter(f => f.student_id !== action.id),
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    /* ── Fee Categories ── */
    case 'ADD_FEE_CATEGORY':
      return {
        ...state,
        feeCategories: [...state.feeCategories, action.feeCategory],
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'UPDATE_FEE_CATEGORY':
      return {
        ...state,
        feeCategories: state.feeCategories.map(f => f.id === action.feeCategory.id ? action.feeCategory : f),
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'DELETE_FEE_CATEGORY':
      return {
        ...state,
        feeCategories: state.feeCategories.filter(f => f.id !== action.id),
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'ADD_LOG':
      return { ...state, logs: [action.log, ...state.logs] }

    default:
      return state
  }
}

/* ─── Context ────────────────────────────────────────── */
const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  /* ── Initial data fetch ── */
  useEffect(() => {
    async function loadData() {
      try {
        dispatch({ type: 'SET_LOADING', value: true })
        const [students, feeCategories, logs] = await Promise.all([
          fetchStudents(),
          fetchAllFeeCategories(),
          fetchActivityLogs(),
        ])
        dispatch({ type: 'INIT', students, feeCategories, logs })
      } catch (err) {
        console.error('Failed to load app data:', err)
        dispatch({ type: 'INIT', students: [], feeCategories: [], logs: [] })
      }
    }
    loadData()
  }, [])

  /* ── Dispatch wrapper with service calls ── */
  const appDispatch = useCallback(async (action) => {
    switch (action.type) {

      /* ── Students ── */
      case 'ADD_STUDENT': {
        const log = createLog('STUDENT_ADDED', `New student ${action.student.name} added to ${action.student.department}`, action.by)
        action.log = log
        dispatch(action)
        try {
          const saved = await addStudent(action.student)
          if (saved && saved.id !== action.student.id) {
            // Replace optimistic record with the real DB record (correct UUID)
            dispatch({ type: 'REPLACE_STUDENT', tempStudent: action.student, realStudent: saved })
          }
          await addActivityLog(log)
        } catch (err) { console.error('ADD_STUDENT error:', err) }
        break
      }

      case 'ADD_STUDENTS_BULK': {
        const log = createLog('STUDENT_ADDED', `Bulk imported ${action.students.length} students`, action.by)
        action.log = log
        dispatch(action)
        try {
          for (const s of action.students) await addStudent(s)
          await addActivityLog(log)
        } catch (err) { console.error(err) }
        break
      }

      case 'UPDATE_STUDENT': {
        const log = createLog('STUDENT_UPDATED', `Student details updated for ${action.student.name}`, action.by)
        action.log = log
        dispatch(action)
        try { await updateStudent(action.student.id, action.student); await addActivityLog(log) } catch (err) { console.error(err) }
        break
      }

      case 'DELETE_STUDENT': {
        const studentToDelete = state.students.find(s => s.id === action.id)
        const log = createLog('STUDENT_DELETED', `Student ${studentToDelete?.name || ''} removed from records`, action.by)
        action.log = log
        dispatch(action)
        try {
          await deleteStudent(action.id)
          await deleteStudentFees(action.id)
          await addActivityLog(log)
        } catch (err) { console.error(err) }
        break
      }

      /* ── Fee Categories ── */
      case 'ADD_FEE_CATEGORY': {
        const student = state.students.find(s => s.id === action.feeCategory.student_id)
        const log = createLog('FEE_ADDED', `Fee category "${action.feeCategory.category_label}" added for ${student?.name || ''}`, action.by)
        try {
          const saved = await addFeeCategory(action.feeCategory)
          // Dispatch the real DB record (with Supabase-generated UUID)
          dispatch({ type: 'ADD_FEE_CATEGORY', feeCategory: saved, log })
          await addActivityLog(log)
        } catch (err) {
          console.error('ADD_FEE_CATEGORY error:', err)
        }
        break
      }

      case 'UPDATE_FEE_CATEGORY': {
        const student = state.students.find(s => s.id === action.feeCategory.student_id)
        const log = action.log || createLog('FEE_UPDATED', `Fee updated for ${student?.name || ''}`, action.by)
        if (!action.log) action.log = log
        dispatch(action)
        try {
          await updateFeeCategory(action.feeCategory.id, action.feeCategory)
          if (!action.silentLog) await addActivityLog(log)
        } catch (err) { console.error(err) }
        break
      }

      case 'DELETE_FEE_CATEGORY': {
        const student = state.students.find(s => s.id === action.studentId)
        const log = createLog('FEE_DELETED', `Fee category deleted for ${student?.name || ''}`, action.by)
        action.log = log
        dispatch(action)
        try { await deleteFeeCategory(action.id); await addActivityLog(log) } catch (err) { console.error(err) }
        break
      }

      case 'RECORD_PAYMENT': {
        const current = state.feeCategories.find(f => f.id === action.feeId)
        if (!current) break

        const newPaid = (current.paid_amount || 0) + action.paymentEntry.amount
        const newPending = Math.max(0, (current.total_amount || 0) - newPaid)
        const updatedFee = {
          ...current,
          paid_amount: newPaid,
          pending_amount: newPending,
          payment_history: [...(current.payment_history || []), action.paymentEntry],
          payment_status: computeStatus({ ...current, paid_amount: newPaid }),
          updated_at: new Date().toISOString(),
        }
        const student = state.students.find(s => s.id === current.student_id)
        const log = createLog('FEE_PAID',
          `Payment ₹${action.paymentEntry.amount.toLocaleString('en-IN')} recorded for ${student?.name || ''} (${current.category_label})`,
          action.by)

        dispatch({ type: 'UPDATE_FEE_CATEGORY', feeCategory: updatedFee, log, silentLog: true })
        try {
          await updateFeeCategory(action.feeId, updatedFee)
          await addActivityLog(log)
        } catch (err) { console.error(err) }
        break
      }

      case 'ADD_LOG': {
        dispatch(action)
        try { await addActivityLog(action.log) } catch {}
        break
      }

      default:
        dispatch(action)
    }
  }, [state.students, state.feeCategories])

  return (
    <AppContext.Provider value={{ state, dispatch: appDispatch, DEPARTMENTS }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
