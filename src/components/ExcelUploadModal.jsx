/**
 * ExcelUploadModal.jsx
 * Upload, preview, and import student fee Excel spreadsheets (like II B.COM CA FEES DETAILS.xlsx).
 */
import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, X, Sparkles, Database, Users, IndianRupee } from 'lucide-react'
import toast from 'react-hot-toast'
import { useApp } from '@/contexts/AppContext'
import { useAuth } from '@/contexts/AuthContext'
import { importStudentsFromExcel } from '@/utils/excelUtils'
import { BCOM_CA_STUDENTS, BCOM_CA_FEES } from '@/data/bcomCaFeesData'
import Button from '@/components/ui/Button'

export default function ExcelUploadModal({ open, onClose }) {
  const { dispatch } = useApp()
  const { user } = useAuth()
  const fileInputRef = useRef(null)

  const [dragActive, setDragActive] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [parsedData, setParsedData] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  if (!open) return null

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const processFile = async (file) => {
    if (!file) return
    setParsing(true)
    setErrorMsg('')
    try {
      const result = await importStudentsFromExcel(file)
      const students = Array.isArray(result) ? result : result.students || []
      const feeCategories = result.feeCategories || []

      const semTotal = feeCategories.filter(f => f.category === 'semester').reduce((s, f) => s + (f.total_amount || 0), 0)
      const busTotal = feeCategories.filter(f => f.category === 'bus').reduce((s, f) => s + (f.total_amount || 0), 0)
      const examTotal = feeCategories.filter(f => f.category === 'exam').reduce((s, f) => s + (f.total_amount || 0), 0)

      setParsedData({
        fileName: file.name,
        fileSize: (file.size / 1024).toFixed(1) + ' KB',
        students,
        feeCategories,
        stats: {
          semTotal,
          busTotal,
          examTotal,
          totalStudents: students.length,
          activeStudents: students.filter(s => s.status !== 'Long Absent').length,
          longAbsent: students.filter(s => s.status === 'Long Absent').length,
        }
      })
    } catch (err) {
      console.error(err)
      setErrorMsg(err.message || 'Failed to parse Excel file. Please ensure it is a valid format.')
    } finally {
      setParsing(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer?.files?.[0]) {
      processFile(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e) => {
    if (e.target.files?.[0]) {
      processFile(e.target.files[0])
    }
  }

  // Pre-load bundled II B.Com CA file
  const handleLoadBundled = () => {
    setParsing(true)
    setErrorMsg('')
    setTimeout(() => {
      const students = BCOM_CA_STUDENTS
      const feeCategories = BCOM_CA_FEES

      const semTotal = feeCategories.filter(f => f.category === 'semester').reduce((s, f) => s + (f.total_amount || 0), 0)
      const busTotal = feeCategories.filter(f => f.category === 'bus').reduce((s, f) => s + (f.total_amount || 0), 0)
      const examTotal = feeCategories.filter(f => f.category === 'exam').reduce((s, f) => s + (f.total_amount || 0), 0)

      setParsedData({
        fileName: 'II B.COM CA FEES DETAILS.xlsx',
        fileSize: '18.4 KB',
        students,
        feeCategories,
        stats: {
          semTotal,
          busTotal,
          examTotal,
          totalStudents: students.length,
          activeStudents: students.filter(s => s.status !== 'Long Absent').length,
          longAbsent: students.filter(s => s.status === 'Long Absent').length,
        }
      })
      setParsing(false)
    }, 200)
  }

  // Commit to App state
  const handleCommitUpload = () => {
    if (!parsedData) return
    try {
      if (parsedData.feeCategories?.length > 0) {
        dispatch({ type: 'IMPORT_FEES_BULK', feeCategories: parsedData.feeCategories, by: user?.email })
      }
      dispatch({ type: 'ADD_STUDENTS_BULK', students: parsedData.students, by: user?.email })

      toast.success(
        `Successfully uploaded ${parsedData.students.length} students & ${parsedData.feeCategories.length} fee records!`,
        { duration: 4000 }
      )
      onClose()
    } catch (err) {
      toast.error('Failed to commit records: ' + err.message)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center">
              <FileSpreadsheet size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">Upload Excel Fee Spreadsheet</h2>
              <p className="text-xs text-slate-500">Import student roster and semester / bus / exam fee records</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Dropzone */}
          {!parsedData && (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 bg-slate-50/50 dark:bg-slate-800/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileSelect}
                className="hidden"
              />
              <div className="w-12 h-12 mx-auto rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 flex items-center justify-center mb-3">
                <Upload size={20} />
              </div>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Click to browse or drag & drop Excel sheet
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports .xlsx or .xls files (e.g. II B.COM CA FEES DETAILS.xlsx)
              </p>

              {parsing && (
                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-indigo-600 font-medium">
                  <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Analyzing spreadsheet structure...
                </div>
              )}
            </div>
          )}

          {/* Quick Action: Auto-load project spreadsheet */}
          {!parsedData && (
            <div className="p-4 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} className="text-indigo-600 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                    Use Included Spreadsheet: II B.COM CA FEES DETAILS.xlsx
                  </div>
                  <div className="text-[11px] text-indigo-700/80 dark:text-indigo-300/70">
                    Contains 29 student profiles, semester installments, bus fees & exam arrears
                  </div>
                </div>
              </div>
              <Button size="sm" variant="primary" onClick={handleLoadBundled} disabled={parsing}>
                Load &amp; Preview
              </Button>
            </div>
          )}

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 text-red-700 border border-red-200 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              {errorMsg}
            </div>
          )}

          {/* Preview State */}
          {parsedData && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet size={16} className="text-emerald-600" />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{parsedData.fileName}</span>
                  <span className="text-xs text-slate-400">({parsedData.fileSize})</span>
                </div>
                <button
                  onClick={() => setParsedData(null)}
                  className="text-xs text-indigo-600 hover:underline cursor-pointer"
                >
                  Choose another file
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Total Students</div>
                  <div className="text-lg font-bold text-slate-800 dark:text-white mt-0.5">
                    {parsedData.stats.totalStudents}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {parsedData.stats.activeStudents} active · {parsedData.stats.longAbsent} absent
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Fee Categories</div>
                  <div className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    {parsedData.feeCategories.length}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Sem, Bus, Exam &amp; Att.</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Semester Total</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                    ₹{parsedData.stats.semTotal.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">With bill installments</div>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Exam &amp; Bus</div>
                  <div className="text-lg font-bold text-slate-800 dark:text-white mt-0.5">
                    ₹{(parsedData.stats.busTotal + parsedData.stats.examTotal).toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Integrated accounts</div>
                </div>
              </div>

              {/* Student Sample Preview Table */}
              <div>
                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Student Roster Preview ({parsedData.students.length} Records)
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden max-h-48 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-semibold sticky top-0">
                      <tr>
                        <th className="py-2 px-3">Roll No</th>
                        <th className="py-2 px-3">Student Name</th>
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Phone</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {parsedData.students.slice(0, 10).map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <td className="py-2 px-3 font-mono font-medium text-indigo-600">{s.roll_number}</td>
                          <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-200">{s.name}</td>
                          <td className="py-2 px-3 text-slate-500">{s.address || 'Day Scholar'}</td>
                          <td className="py-2 px-3 text-slate-500">{s.phone || '—'}</td>
                          <td className="py-2 px-3">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                              s.status === 'Long Absent'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}>
                              {s.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {parsedData.students.length > 10 && (
                  <div className="text-[11px] text-slate-400 mt-1 text-center">
                    + {parsedData.students.length - 10} more students will be uploaded
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>

          {parsedData && (
            <Button
              variant="primary"
              size="sm"
              icon={<CheckCircle2 size={15} />}
              onClick={handleCommitUpload}
            >
              Upload &amp; Save {parsedData.students.length} Records to Portal
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  )
}
