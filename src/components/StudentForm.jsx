/**
 * StudentForm.jsx — Add/Edit student modal with React Hook Form.
 */
import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { useApp, DEPARTMENTS } from '@/contexts/AppContext'
import { useAuth } from '@/contexts/AuthContext'

const YEARS = ['1', '2', '3']

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  roll_number: z.string().min(2, 'Roll number required').max(30),
  department: z.string().min(1, 'Select a department'),
  year: z.string().min(1, 'Select a year'),
  phone: z.string().min(10, 'Enter a valid 10-digit phone').max(15),
  email: z.string().email('Enter a valid email').or(z.literal('')).optional(),
  address: z.string().max(200).optional(),
  photo_url: z.string().url('Enter a valid URL').or(z.literal('')).optional(),
})

function Field({ label, error, children, required }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

export default function StudentForm({ open, onClose, student }) {
  const { dispatch, state } = useApp()
  const { user } = useAuth()
  const isEdit = !!student

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: student || { name: '', roll_number: '', department: DEPARTMENTS[0], year: '1', phone: '', email: '', address: '', photo_url: '' },
  })

  // Reset form when student changes
  React.useEffect(() => {
    reset(student || { name: '', roll_number: '', department: DEPARTMENTS[0], year: '1', phone: '', email: '', address: '', photo_url: '' })
  }, [student, reset])

  const onSubmit = async (data) => {
    // Check duplicate roll number
    const exists = state.students.find(s => s.roll_number === data.roll_number && s.id !== student?.id)
    if (exists) {
      toast.error('Roll number already exists')
      return
    }

    if (isEdit) {
      dispatch({ type: 'UPDATE_STUDENT', student: { ...student, ...data }, by: user?.email })
      toast.success('Student updated successfully')
    } else {
      const newStudent = {
        ...data,
        created_at: new Date().toISOString(),
      }
      dispatch({ type: 'ADD_STUDENT', student: newStudent, by: user?.email })
      toast.success('Student added successfully')
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Student' : 'Add New Student'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" loading={isSubmitting} onClick={handleSubmit(onSubmit)}>
            {isEdit ? 'Save Changes' : 'Add Student'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Full Name" error={errors.name?.message} required>
            <input {...register('name')} placeholder="e.g. Priya Sharma" className="form-input" />
          </Field>
          <Field label="Roll Number" error={errors.roll_number?.message} required>
            <input {...register('roll_number')} placeholder="e.g. BCom001" className="form-input" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Department" error={errors.department?.message} required>
            <select {...register('department')} className="form-input">
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>
          <Field label="Year" error={errors.year?.message} required>
            <select {...register('year')} className="form-input">
              {YEARS.map(y => <option key={y} value={y}>Year {y}</option>)}
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Phone Number" error={errors.phone?.message} required>
            <input {...register('phone')} placeholder="9876543210" className="form-input" type="tel" />
          </Field>
          <Field label="Email Address" error={errors.email?.message}>
            <input {...register('email')} placeholder="student@email.com" className="form-input" type="email" />
          </Field>
        </div>

        <Field label="Address" error={errors.address?.message}>
          <textarea {...register('address')} placeholder="Student address..." className="form-input resize-none" rows={2} />
        </Field>

        <Field label="Photo URL" error={errors.photo_url?.message}>
          <input {...register('photo_url')} placeholder="https://example.com/photo.jpg (optional)" className="form-input" />
        </Field>
      </form>
    </Modal>
  )
}
