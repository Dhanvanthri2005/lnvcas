/**
 * RecordPaymentModal.jsx
 * Admin modal to record a payment against a specific fee category.
 * Auto-generates a receipt number.
 */
import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { IndianRupee, Receipt } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

const PAYMENT_MODES = ['Cash', 'UPI', 'NEFT/RTGS', 'Cheque', 'Demand Draft', 'Online Portal']

function generateReceiptNumber() {
  const d = new Date()
  const prefix = `LNVCAS/${d.getFullYear()}-${String(d.getFullYear() + 1).slice(-2)}`
  const seq = String(Date.now()).slice(-6)
  return `${prefix}/${seq}`
}

export default function RecordPaymentModal({ open, onClose, feeCategory, studentName, onRecord }) {
  const pending = feeCategory ? (feeCategory.pending_amount || 0) : 0

  const schema = React.useMemo(() => z.object({
    amount: z.coerce.number()
      .min(1, 'Amount must be > 0')
      .max(pending || 999999, `Cannot exceed pending amount of ${fmt(pending)}`),
    payment_mode: z.string().min(1, 'Select payment mode'),
    transaction_ref: z.string().max(50).optional(),
    remarks: z.string().max(200).optional(),
    payment_date: z.string().min(1, 'Payment date is required'),
  }), [pending])

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: '',
      payment_mode: 'Cash',
      transaction_ref: '',
      remarks: '',
      payment_date: new Date().toISOString().slice(0, 10),
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        amount: pending || '',
        payment_mode: 'Cash',
        transaction_ref: '',
        remarks: '',
        payment_date: new Date().toISOString().slice(0, 10),
      })
    }
  }, [open, reset, pending])

  const onSubmit = async (data) => {
    const receiptNumber = generateReceiptNumber()
    const paymentEntry = {
      id: `pay_${Date.now()}`,
      amount: parseFloat(data.amount),
      payment_mode: data.payment_mode,
      transaction_ref: data.transaction_ref || '',
      remarks: data.remarks || '',
      payment_date: data.payment_date,
      date: new Date().toISOString(),
      receipt_number: receiptNumber,
    }
    await onRecord(paymentEntry)
    onClose()
  }

  if (!feeCategory) return null

  const paidPercent = feeCategory.total_amount > 0
    ? Math.min(100, Math.round((feeCategory.paid_amount / feeCategory.total_amount) * 100))
    : 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Record Payment"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="success" loading={isSubmitting} icon={<IndianRupee size={14} />}
            onClick={handleSubmit(onSubmit)}>
            Record Payment
          </Button>
        </>
      }
    >
      {/* Fee summary */}
      <div className="p-4 rounded-xl mb-4 space-y-3" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide mb-0.5" style={{ color: 'var(--text-muted)' }}>
              {feeCategory.category_label}
            </div>
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{studentName}</div>
          </div>
          <Badge status={feeCategory.payment_status} />
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Total', value: fmt(feeCategory.total_amount), color: 'var(--text-primary)' },
            { label: 'Paid', value: fmt(feeCategory.paid_amount), color: '#059669' },
            { label: 'Pending', value: fmt(pending), color: '#dc2626' },
          ].map(item => (
            <div key={item.label} className="p-2 rounded-lg" style={{ background: 'var(--bg-card)' }}>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.label}</div>
              <div className="text-sm font-bold" style={{ color: item.color }}>{item.value}</div>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            <span>Progress</span>
            <span>{paidPercent}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border-color)' }}>
            <div className="h-full rounded-full transition-all"
              style={{ width: `${paidPercent}%`, background: 'linear-gradient(90deg, #059669, #06B6D4)' }} />
          </div>
        </div>
      </div>

      {/* Payment form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Amount (₹) <span className="text-red-500">*</span>
            </label>
            <input {...register('amount')} type="number" min="1" max={pending} step="0.01"
              placeholder={`Max: ${fmt(pending)}`} className="form-input" />
            {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Payment Date <span className="text-red-500">*</span>
            </label>
            <input {...register('payment_date')} type="date" className="form-input" />
            {errors.payment_date && <p className="mt-1 text-xs text-red-500">{errors.payment_date.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Payment Mode <span className="text-red-500">*</span>
            </label>
            <select {...register('payment_mode')} className="form-input">
              {PAYMENT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            {errors.payment_mode && <p className="mt-1 text-xs text-red-500">{errors.payment_mode.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
              Transaction / Ref. No.
            </label>
            <input {...register('transaction_ref')} placeholder="Optional" className="form-input" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
            Remarks
          </label>
          <input {...register('remarks')} placeholder="e.g. First installment" className="form-input" />
        </div>

        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Receipt size={12} />
          A receipt number will be auto-generated upon confirmation.
        </div>
      </form>
    </Modal>
  )
}
