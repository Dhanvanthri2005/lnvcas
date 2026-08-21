/**
 * Reports.jsx — Generate and export department, fee, and summary reports.
 */
import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { FileBarChart, Download, FileText, Users, CreditCard, AlertCircle, Printer } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApp, DEPARTMENTS } from '@/contexts/AppContext'
import Badge from '@/components/ui/Badge'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import { exportStudentsToExcel, exportFeesToExcel } from '@/utils/excelUtils'
import { exportToPDF, exportBillToPDF } from '@/utils/pdfUtils'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0)

const REPORT_TYPES = [
  { id: 'dept-students', label: 'Department-wise Students', icon: Users, description: 'Student count per department' },
  { id: 'fee-collection', label: 'Fee Collection Report', icon: CreditCard, description: 'Full fee payment details' },
  { id: 'pending-fee', label: 'Pending Fee Report', icon: AlertCircle, description: 'Students with outstanding dues' },
  { id: 'student-summary', label: 'Student Summary', icon: FileText, description: 'Complete student listing' },
]

export default function Reports() {
  const { state } = useApp()
  const { students, feeCategories } = state
  const [reportType, setReportType] = useState('dept-students')

  const data = useMemo(() => {
    // Helper: aggregate fee totals per student
    const getStudentFeeAgg = (studentId) => {
      const stuFees = feeCategories.filter(f => f.student_id === studentId)
      return {
        total_fee: stuFees.reduce((s, f) => s + (f.total_amount || 0), 0),
        paid_amount: stuFees.reduce((s, f) => s + (f.paid_amount || 0), 0),
        pending_amount: stuFees.reduce((s, f) => s + (f.pending_amount || 0), 0),
        payment_status: stuFees.length === 0 ? 'pending'
          : stuFees.every(f => f.payment_status === 'paid') ? 'paid'
          : stuFees.some(f => f.payment_status === 'overdue') ? 'overdue'
          : stuFees.some(f => f.payment_status === 'partial' || f.payment_status === 'paid') ? 'partial'
          : 'pending',
        fees: stuFees
      }
    }

    switch (reportType) {
      case 'dept-students':
        return DEPARTMENTS.map(dept => ({
          department: dept,
          count: students.filter(s => s.department === dept).length,
          year1: students.filter(s => s.department === dept && s.year === '1').length,
          year2: students.filter(s => s.department === dept && s.year === '2').length,
          year3: students.filter(s => s.department === dept && s.year === '3').length,
        }))

      case 'fee-collection':
        return students.map(student => {
          const agg = getStudentFeeAgg(student.id)
          return { name: student.name, roll_number: student.roll_number, department: student.department,
            year: student.year, student, fees: agg.fees, ...agg }
        }).filter(r => r.total_fee > 0)

      case 'pending-fee':
        return students
          .map(student => {
            const agg = getStudentFeeAgg(student.id)
            return { name: student.name, roll_number: student.roll_number, department: student.department,
              year: student.year, phone: student.phone, ...agg }
          })
          .filter(r => r.payment_status !== 'paid')
          .sort((a, b) => b.pending_amount - a.pending_amount)

      case 'student-summary':
        return students.map(s => {
          const agg = getStudentFeeAgg(s.id)
          return { name: s.name, roll_number: s.roll_number, department: s.department,
            year: s.year, phone: s.phone, email: s.email, fee_status: agg.payment_status }
        })

      default: return []
    }
  }, [reportType, students, feeCategories])

  const handleExportExcel = () => {
    const enriched = students.map(s => {
      const stuFees = feeCategories.filter(f => f.student_id === s.id)
      return { student: s, fee: {
        total_fee: stuFees.reduce((sum, f) => sum + (f.total_amount || 0), 0),
        paid_amount: stuFees.reduce((sum, f) => sum + (f.paid_amount || 0), 0),
        pending_amount: stuFees.reduce((sum, f) => sum + (f.pending_amount || 0), 0),
      }}
    })
    if (reportType === 'fee-collection' || reportType === 'pending-fee') {
      exportFeesToExcel(enriched, reportType)
    } else {
      exportStudentsToExcel(students)
    }
    toast.success('Report exported to Excel')
  }

  const handleExportPDF = () => {
    exportToPDF(reportType, data)
    toast.success('Report exported to PDF')
  }

  const selectedReport = REPORT_TYPES.find(r => r.id === reportType)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Reports</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Generate and export institutional reports</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={<Download size={14} />} onClick={handleExportExcel}>Excel</Button>
          <Button variant="primary" size="sm" icon={<FileText size={14} />} onClick={handleExportPDF}>PDF</Button>
        </div>
      </div>

      {/* Report type selector */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {REPORT_TYPES.map(({ id, label, icon: Icon, description }) => {
          const isSelected = reportType === id
          return (
            <motion.button
              key={id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setReportType(id)}
              className={`bg-white border text-left p-4 rounded-lg transition-all ${
                isSelected 
                  ? 'border-indigo-600 shadow-[0_0_0_1px_rgba(79,70,229,1)] bg-indigo-50/30' 
                  : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <Icon size={16} className={isSelected ? 'text-indigo-600' : 'text-slate-400'} />
                {isSelected && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
              </div>
              <div className={`text-[13px] font-bold ${isSelected ? 'text-indigo-900' : 'text-slate-700'}`}>{label}</div>
              <div className="text-[11px] font-medium text-slate-500 mt-1">{description}</div>
            </motion.button>
          )
        })}
      </div>

      {/* Report Preview */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold font-serif text-slate-800">{selectedReport?.label}</h2>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">{data.length} records · Generated {new Date().toLocaleDateString('en-IN')}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-widest">
              LNV CAS
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          {reportType === 'dept-students' && (
            <table className="w-full">
              <thead><tr className="table-header">
                {['Department', 'Total', 'Year 1', 'Year 2', 'Year 3'].map(h => (
                  <th key={h} className="px-5 py-3 text-left">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="table-row">
                    <td className="px-5 py-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{row.department}</td>
                    <td className="px-5 py-3 text-sm font-bold" style={{ color: '#7C3AED' }}>{row.count}</td>
                    <td className="px-5 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.year1}</td>
                    <td className="px-5 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.year2}</td>
                    <td className="px-5 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.year3}</td>
                  </tr>
                ))}
                <tr style={{ background: 'rgba(124,58,237,0.04)', borderTop: '2px solid var(--border-color)' }}>
                  <td className="px-5 py-3 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Total</td>
                  <td className="px-5 py-3 text-sm font-bold gradient-text">{data.reduce((s, r) => s + r.count, 0)}</td>
                  <td className="px-5 py-3 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>{data.reduce((s, r) => s + r.year1, 0)}</td>
                  <td className="px-5 py-3 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>{data.reduce((s, r) => s + r.year2, 0)}</td>
                  <td className="px-5 py-3 text-sm font-bold" style={{ color: 'var(--text-secondary)' }}>{data.reduce((s, r) => s + r.year3, 0)}</td>
                </tr>
              </tbody>
            </table>
          )}

          {(reportType === 'fee-collection') && (
            <table className="w-full min-w-[800px]">
              <thead><tr className="table-header">
                {['Name', 'Roll No.', 'Department', 'Year', 'Total Fee', 'Paid', 'Pending', 'Status', 'Bill'].map(h => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="table-row group hover:bg-slate-50">
                    <td className="px-4 py-2.5 text-[13px] font-medium text-slate-800">{row.name}</td>
                    <td className="px-4 py-2.5 text-[12px] font-mono text-slate-500">{row.roll_number}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-[11px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-600 font-medium">
                        {row.department}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[12px] text-slate-500">{row.year}</td>
                    <td className="px-4 py-2.5 text-[13px] font-semibold text-slate-800">{fmt(row.total_fee)}</td>
                    <td className="px-4 py-2.5 text-[13px] font-semibold text-emerald-600">{fmt(row.paid_amount)}</td>
                    <td className="px-4 py-2.5 text-[13px] font-semibold text-rose-600">{fmt(row.pending_amount)}</td>
                    <td className="px-4 py-2.5"><Badge status={row.payment_status} /></td>
                    <td className="px-4 py-2.5">
                      {row.payment_status === 'paid' ? (
                        <button 
                          className="flex items-center gap-1.5 px-2 py-1 rounded border border-slate-200 bg-white text-[11px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                          onClick={() => exportBillToPDF({ student: row.student, fees: row.fees })}
                        >
                          <Printer size={12} /> Bill
                        </button>
                      ) : (
                        <button className="flex items-center gap-1.5 px-2 py-1 rounded border border-slate-100 bg-slate-50 text-[11px] font-bold text-slate-300 cursor-not-allowed" disabled>
                          <Printer size={12} /> Bill
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'pending-fee' && (
            <table className="w-full min-w-[700px]">
              <thead><tr className="table-header">
                {['Name', 'Roll No.', 'Department', 'Year', 'Phone', 'Pending Amount', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="table-row">
                    <td className="px-4 py-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{row.name}</td>
                    <td className="px-4 py-3 text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>{row.roll_number}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{row.department}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.year}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.phone}</td>
                    <td className="px-4 py-3 text-sm font-bold" style={{ color: '#dc2626' }}>{fmt(row.pending_amount)}</td>
                    <td className="px-4 py-3"><Badge status={row.payment_status} /></td>
                  </tr>
                ))}
                <tr style={{ background: 'rgba(220,38,38,0.04)', borderTop: '2px solid var(--border-color)' }}>
                  <td colSpan={5} className="px-4 py-3 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>Total Pending</td>
                  <td className="px-4 py-3 text-sm font-bold" style={{ color: '#dc2626' }}>
                    {fmt(data.reduce((s, r) => s + r.pending_amount, 0))}
                  </td>
                  <td />
                </tr>
              </tbody>
            </table>
          )}

          {reportType === 'student-summary' && (
            <table className="w-full min-w-[700px]">
              <thead><tr className="table-header">
                {['Name', 'Roll No.', 'Department', 'Year', 'Phone', 'Email', 'Fee Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left">{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {data.map((row, i) => (
                  <tr key={i} className="table-row">
                    <td className="px-4 py-3 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{row.name}</td>
                    <td className="px-4 py-3 text-sm font-mono" style={{ color: 'var(--text-secondary)' }}>{row.roll_number}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-secondary)' }}>{row.department}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.year}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--text-secondary)' }}>{row.phone}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>{row.email}</td>
                    <td className="px-4 py-3"><Badge status={row.fee_status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
