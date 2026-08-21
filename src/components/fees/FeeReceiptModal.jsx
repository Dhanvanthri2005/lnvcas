/**
 * FeeReceiptModal.jsx
 * View and print/download a payment receipt with LNV CAS college branding.
 */
import React from 'react'
import { motion } from 'framer-motion'
import { Printer, Download, X, GraduationCap } from 'lucide-react'
import Modal from '@/components/ui/Modal'
import Button from '@/components/ui/Button'
import { exportReceiptToPDF } from '@/utils/pdfUtils'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

function numberToWords(num) {
  if (num === 0) return 'Zero';
  const a = ['','One ','Two ','Three ','Four ', 'Five ','Six ','Seven ','Eight ','Nine ','Ten ','Eleven ','Twelve ','Thirteen ','Fourteen ','Fifteen ','Sixteen ','Seventeen ','Eighteen ','Nineteen '];
  const b = ['', '', 'Twenty','Thirty','Forty','Fifty', 'Sixty','Seventy','Eighty','Ninety'];
  if ((num = num.toString()).length > 9) return 'Overflow';
  let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Only' : 'Only';
  return str.trim();
}

const STATUS_COLORS = {
  paid: '#059669',
  partial: '#6366f1',
  pending: '#d97706',
  overdue: '#dc2626',
}

export default function FeeReceiptModal({ open, onClose, payment, feeCategory, student }) {
  if (!payment || !feeCategory || !student) return null

  const handlePrint = () => {
    window.print()
  }

  const handleDownload = async () => {
    await exportReceiptToPDF({ payment, feeCategory, student })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Payment Receipt"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button variant="secondary" icon={<Printer size={14} />} onClick={handlePrint}>Print</Button>
          <Button variant="primary" icon={<Download size={14} />} onClick={handleDownload}>Download PDF</Button>
        </>
      }
    >
      {/* Receipt */}
      <div id="fee-receipt" className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border-color)' }}>
        {/* College Header */}
        <div className="p-5 text-center text-white"
          style={{ background: 'linear-gradient(135deg, #1E3A8A 0%, #7C3AED 100%)' }}>
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden bg-white flex-shrink-0"
              style={{ border: '2px solid rgba(255,255,255,0.2)' }}>
              <img src="/6e101ed7-814a-4ddb-9ece-4da24a796e61.jfif" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div className="text-left">
              <div className="font-extrabold text-sm leading-tight">Lakshmi Narayanan Visalakshi</div>
              <div className="font-bold text-sm leading-tight">College of Arts and Science</div>
            </div>
          </div>
          <div className="text-xs opacity-80 mt-1">123 College Road, Coimbatore, Tamil Nadu, 641001</div>
          <div className="text-xs opacity-80">Phone: +91 98765 43210 | Email: info@lnvcas.edu.in</div>
          <div className="text-xs font-semibold uppercase tracking-wider mt-2 bg-white/20 inline-block px-2 py-0.5 rounded">
            Official Fee Receipt
          </div>
        </div>

        {/* Receipt Number Banner */}
        <div className="flex items-center justify-between px-5 py-2"
          style={{ background: 'rgba(6,182,212,0.08)', borderBottom: '1px solid var(--border-color)' }}>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>RECEIPT NUMBER</span>
          <span className="text-sm font-extrabold" style={{ color: '#06B6D4' }}>{payment.receipt_number}</span>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Student Info */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Student Name</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{student.name}</div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Roll Number</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{student.roll_number}</div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Department</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{student.department}</div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Year</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Year {student.year}</div>
            </div>
          </div>

          <div className="border-t" style={{ borderColor: 'var(--border-color)' }} />

          {/* Fee Details */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Fee Category</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{feeCategory.category_label}</div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Academic Year</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{feeCategory.academic_year}</div>
            </div>
            {feeCategory.semester && (
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Semester</div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>Semester {feeCategory.semester}</div>
              </div>
            )}
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Payment Mode</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{payment.payment_mode}</div>
            </div>
            {payment.transaction_ref && (
              <div>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Transaction Ref.</div>
                <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{payment.transaction_ref}</div>
              </div>
            )}
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Payment Date</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {new Date(payment.payment_date || payment.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Payment Time</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {new Date(payment.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            <div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Payment ID</div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{payment.id}</div>
            </div>
          </div>

          {/* Amount Highlight */}
          <div className="p-4 rounded-xl text-center"
            style={{ background: 'linear-gradient(135deg, rgba(30,58,138,0.08), rgba(124,58,237,0.08))', border: '1px solid rgba(124,58,237,0.2)' }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              {feeCategory.pending_amount > 0 ? 'Partial Payment Receipt' : 'Payment Receipt'}
            </div>
            <div className="text-3xl font-extrabold gradient-text">{fmt(payment.amount)}</div>
            <div className="text-xs mt-2 font-medium" style={{ color: 'var(--text-secondary)' }}>
              Amount in words: {numberToWords(payment.amount)}
            </div>
          </div>

          {/* Totals */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
            {[
              { label: 'Total Fee', value: fmt(feeCategory.total_amount) },
              { label: 'Previously Paid', value: fmt(payment.previous_paid !== undefined ? payment.previous_paid : (feeCategory.paid_amount - payment.amount)) },
              { label: 'Current Payment', value: fmt(payment.amount), color: '#059669' },
              { label: 'Total Paid', value: fmt(payment.total_paid_after !== undefined ? payment.total_paid_after : feeCategory.paid_amount), color: '#059669' },
              { label: 'Remaining Balance', value: fmt(payment.remaining_balance !== undefined ? payment.remaining_balance : feeCategory.pending_amount), color: (payment.remaining_balance !== undefined ? payment.remaining_balance : feeCategory.pending_amount) > 0 ? '#dc2626' : '#059669' },
              { label: 'Status', value: payment.payment_status_after !== undefined ? (payment.payment_status_after === 'paid' ? 'FULLY PAID' : payment.payment_status_after.toUpperCase()) : (feeCategory.pending_amount > 0 ? 'PARTIAL' : 'FULLY PAID'), color: (payment.remaining_balance !== undefined ? payment.remaining_balance : feeCategory.pending_amount) === 0 ? '#059669' : '#6366f1' },
            ].map(item => (
              <div key={item.label} className="p-2 rounded-lg" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-color)' }}>
                <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{item.label}</div>
                <div className="text-sm font-bold" style={{ color: item.color || 'var(--text-primary)' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {payment.remarks && (
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              <span className="font-semibold">Remarks: </span>{payment.remarks}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t flex items-center justify-between text-xs"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)', background: 'var(--bg-input)' }}>
          <span>Generated on {new Date().toLocaleDateString('en-IN')}</span>
          <span>LNV CAS · Official Receipt</span>
        </div>
      </div>
    </Modal>
  )
}
