/**
 * AddEditFeeModal.jsx
 * Admin modal to add or edit a fee category for a student.
 */
import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { FEE_CATEGORIES } from '@/services/feeService'

const ACADEMIC_YEARS = ['2023-24', '2024-25', '2025-26', '2026-27']
const SEMESTERS = ['1', '2', '3', '4', '5', '6']

const schema = z.object({
  category: z.string().min(1, 'Select a fee category'),
  total_amount: z.coerce.number().min(1, 'Amount must be greater than 0'),
  due_date: z.string().min(1, 'Due date is required'),
  academic_year: z.string().min(1, 'Select academic year'),
  semester: z.string().optional(),
  notes: z.string().max(200).optional(),
})

function Field({ label, error, children, required }) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

export default function AddEditFeeModal({ open, onClose, studentId, studentName, existingFee, onSave }) {
  const isEdit = !!existingFee

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      category: existingFee?.category || '',
      total_amount: existingFee?.total_amount || '',
      due_date: existingFee?.due_date ? existingFee.due_date.slice(0, 10) : '',
      academic_year: existingFee?.academic_year || '2025-26',
      semester: existingFee?.semester || '1',
      notes: existingFee?.notes || '',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        category: existingFee?.category || '',
        total_amount: existingFee?.total_amount || '',
        due_date: existingFee?.due_date ? existingFee.due_date.slice(0, 10) : '',
        academic_year: existingFee?.academic_year || '2025-26',
        semester: existingFee?.semester || '1',
        notes: existingFee?.notes || '',
      })
    }
  }, [open, existingFee, reset])

  const onSubmit = async (data) => {
    const categoryDef = FEE_CATEGORIES.find(c => c.key === data.category)
    const record = {
      ...(isEdit ? existingFee : {}),
      // For new records: omit id — Supabase generates a valid UUID
      // For edits: existingFee already has the real UUID
      ...(existingFee?.id ? { id: existingFee.id } : {}),
      student_id: studentId,
      category: data.category,
      category_label: categoryDef?.label || data.category,
      total_amount: parseFloat(data.total_amount),
      paid_amount: existingFee?.paid_amount || 0,
      pending_amount: parseFloat(data.total_amount) - (existingFee?.paid_amount || 0),
      due_date: data.due_date,
      academic_year: data.academic_year,
      semester: data.semester || '',
      notes: data.notes || '',
      payment_history: existingFee?.payment_history || [],
      created_at: existingFee?.created_at || new Date().toISOString(),
    }
    await onSave(record, isEdit)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Fee Category' : 'Add Fee Category'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" loading={isSubmitting} onClick={handleSubmit(onSubmit)}>
            {isEdit ? 'Save Changes' : 'Add Fee Category'}
          </Button>
        </>
      }
    >
      <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: 'rgba(124,58,237,0.07)', border: '1px solid rgba(124,58,237,0.15)' }}>
        <span style={{ color: 'var(--text-muted)' }}>Student: </span>
        <span className="font-semibold" style={{ color: '#7C3AED' }}>{studentName}</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Fee Category" error={errors.category?.message} required>
            <select {...register('category')} className="form-input" disabled={isEdit}>
              <option value="">Select category...</option>
              {FEE_CATEGORIES.map(c => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>
          </Field>

          <Field label="Total Amount (₹)" error={errors.total_amount?.message} required>
            <input {...register('total_amount')} type="number" min="1" step="0.01"
              placeholder="e.g. 25000" className="form-input" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Due Date" error={errors.due_date?.message} required>
            <input {...register('due_date')} type="date" className="form-input" />
          </Field>

          <Field label="Academic Year" error={errors.academic_year?.message} required>
            <select {...register('academic_year')} className="form-input">
              {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Semester" error={errors.semester?.message}>
            <select {...register('semester')} className="form-input">
              <option value="">N/A</option>
              {SEMESTERS.map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </Field>

          <Field label="Notes" error={errors.notes?.message}>
            <input {...register('notes')} placeholder="Optional notes..." className="form-input" />
          </Field>
        </div>

        {isEdit && existingFee?.paid_amount > 0 && (
          <div className="p-3 rounded-xl text-xs" style={{ background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)' }}>
            <span style={{ color: '#059669' }}>
              ₹{existingFee.paid_amount.toLocaleString('en-IN')} already paid — only the total amount and due date can affect the pending balance.
            </span>
          </div>
        )}
      </form>
    </Modal>
  )
}
