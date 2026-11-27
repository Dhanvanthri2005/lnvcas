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
import { BCOM_CA_STUDENTS, BCOM_CA_FEES, BCOM_CA_LOGS } from '@/data/bcomCaFeesData'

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

    case 'IMPORT_FEES_BULK':
      return {
        ...state,
        feeCategories: [...action.feeCategories, ...state.feeCategories.filter(f => !action.feeCategories.some(n => n.id === f.id))],
        logs: action.log ? [action.log, ...state.logs] : state.logs,
      }

    case 'LOAD_BCOM_DATA':
      return {
        ...state,
        students: BCOM_CA_STUDENTS,
        feeCategories: BCOM_CA_FEES,
        logs: [
          createLog('STUDENT_ADDED', 'Loaded 29 student records and 70 fee categories from II B.Com CA Excel sheet', action.by || 'system'),
          ...state.logs,
        ],
      }

    case 'ADD_LOG':
      return { ...state, logs: [action.log, ...state.logs] }

    default:
      return state
  }
}

/* ─── Starter Offline Data (II B.COM CA) ─────────────── */
const STARTER_STUDENTS = BCOM_CA_STUDENTS
const STARTER_FEES = BCOM_CA_FEES
const STARTER_LOGS = BCOM_CA_LOGS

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
        console.warn('Supabase fetch failed, loading local/starter data:', err)
        try {
          const localStudents = localStorage.getItem('lnv_students')
          const localFees = localStorage.getItem('lnv_fee_categories')
          const localLogs = localStorage.getItem('lnv_logs')

          const parsedStudents = localStudents ? JSON.parse(localStudents) : null
          const parsedFees = localFees ? JSON.parse(localFees) : null
          const parsedLogs = localLogs ? JSON.parse(localLogs) : null

          // If local storage is empty or contains old dummy students, upgrade to II B.Com CA dataset
          const hasFullData = parsedStudents && parsedStudents.length >= 10
          const students = hasFullData ? parsedStudents : BCOM_CA_STUDENTS
          const feeCategories = hasFullData && parsedFees ? parsedFees : BCOM_CA_FEES
          const logs = parsedLogs || BCOM_CA_LOGS

          dispatch({ type: 'INIT', students, feeCategories, logs })
        } catch {
          dispatch({ type: 'INIT', students: BCOM_CA_STUDENTS, feeCategories: BCOM_CA_FEES, logs: BCOM_CA_LOGS })
        }
      }
    }
    loadData()
  }, [])

  /* ── Save to localStorage on state changes ── */
  useEffect(() => {
    if (!state.loading) {
      try {
        localStorage.setItem('lnv_students', JSON.stringify(state.students))
        localStorage.setItem('lnv_fee_categories', JSON.stringify(state.feeCategories))
        localStorage.setItem('lnv_logs', JSON.stringify(state.logs))
      } catch (e) {
        console.warn('Failed saving state to localStorage', e)
      }
    }
  }, [state.students, state.feeCategories, state.logs, state.loading])

  /* ── Dispatch wrapper with service calls ── */
  const appDispatch = useCallback(async (action) => {
    switch (action.type) {

      /* ── Students ── */
      case 'ADD_STUDENT': {
        const studentWithId = {
          ...action.student,
          id: action.student.id || `std_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          created_at: action.student.created_at || new Date().toISOString(),
        }
        const log = createLog('STUDENT_ADDED', `New student ${studentWithId.name} added to ${studentWithId.department}`, action.by)
        action.log = log
        action.student = studentWithId
        dispatch(action)
        try {
          const saved = await addStudent(studentWithId)
          if (saved && saved.id !== studentWithId.id) {
            // Replace optimistic record with the real DB record (correct UUID)
            dispatch({ type: 'REPLACE_STUDENT', tempStudent: studentWithId, realStudent: saved })
          }
          await addActivityLog(log)
        } catch (err) {
          console.warn('ADD_STUDENT offline mode used:', err?.message)
        }
        break
      }

      case 'ADD_STUDENTS_BULK': {
        const studentsWithIds = action.students.map((s, idx) => ({
          ...s,
          id: s.id || `std_${Date.now()}_${idx}_${Math.random().toString(36).substr(2, 4)}`,
          created_at: s.created_at || new Date().toISOString(),
        }))
        const log = createLog('STUDENT_ADDED', `Bulk imported ${studentsWithIds.length} students`, action.by)
        action.log = log
        action.students = studentsWithIds
        dispatch(action)
        try {
          for (const s of studentsWithIds) await addStudent(s)
          await addActivityLog(log)
        } catch (err) {
          console.warn('ADD_STUDENTS_BULK offline mode used:', err?.message)
        }
        break
      }

      case 'UPDATE_STUDENT': {
        const log = createLog('STUDENT_UPDATED', `Student details updated for ${action.student.name}`, action.by)
        action.log = log
        dispatch(action)
        try {
          await updateStudent(action.student.id, action.student)
          await addActivityLog(log)
        } catch (err) {
          console.warn('UPDATE_STUDENT offline mode used:', err?.message)
        }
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
        } catch (err) {
          console.warn('DELETE_STUDENT offline mode used:', err?.message)
        }
        break
      }

      /* ── Fee Categories ── */
      case 'ADD_FEE_CATEGORY': {
        const feeWithId = {
          ...action.feeCategory,
          id: action.feeCategory.id || `fee_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          payment_status: computeStatus(action.feeCategory),
          pending_amount: Math.max(0, (action.feeCategory.total_amount || 0) - (action.feeCategory.paid_amount || 0)),
          created_at: action.feeCategory.created_at || new Date().toISOString(),
        }
        const student = state.students.find(s => s.id === feeWithId.student_id)
        const log = createLog('FEE_ADDED', `Fee category "${feeWithId.category_label}" added for ${student?.name || ''}`, action.by)
        dispatch({ type: 'ADD_FEE_CATEGORY', feeCategory: feeWithId, log })
        try {
          await addFeeCategory(feeWithId)
          await addActivityLog(log)
        } catch (err) {
          console.warn('ADD_FEE_CATEGORY offline mode used:', err?.message)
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
