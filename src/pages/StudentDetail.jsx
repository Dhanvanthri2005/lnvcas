/**
 * StudentDetail.jsx
 * Student profile page with personal info + comprehensive fee management.
 */
import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Edit2, Phone, Mail, MapPin, Calendar, GraduationCap, User } from 'lucide-react'
import { useApp } from '@/contexts/AppContext'
import { useAuth } from '@/contexts/AuthContext'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import StudentForm from '@/components/StudentForm'
import StudentFeeManager from '@/components/fees/StudentFeeManager'

export default function StudentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { state } = useApp()
  const { role } = useAuth()
  const [showEdit, setShowEdit] = useState(false)
  const [activeTab, setActiveTab] = useState('fees') // 'info' | 'fees'

  const student = state.students.find(s => s.id === id)
  const isAdmin = role === 'admin' || role === 'staff'

  if (!student) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(124,58,237,0.1)' }}>
          <User size={32} style={{ color: '#7C3AED' }} />
        </div>
        <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Student not found</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>This student record may have been deleted.</p>
        <Button variant="secondary" onClick={() => navigate('/students')} icon={<ArrowLeft size={14} />}>
          Back to Students
        </Button>
      </div>
    )
  }

  const InfoItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3">
      <div className="w-6 h-6 rounded flex items-center justify-center flex-shrink-0 bg-slate-50 border border-slate-200">
        <Icon size={12} className="text-slate-500" />
      </div>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</div>
        <div className="text-sm font-medium" style={{ color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}>{value || '—'}</div>
      </div>
    </div>
  )

  const TABS = [
    { id: 'fees', label: 'Fee Management' },
    { id: 'info', label: 'Student Info' },
  ]

  return (
    <div className="space-y-5 max-w-5xl">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm transition-colors"
        style={{ color: 'var(--text-secondary)' }}>
        <ArrowLeft size={15} /> Back to Students
      </button>

      {/* Student Header Card */}
      <motion.div className="bg-white border border-slate-200 rounded-lg p-6" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start gap-5">
          <Avatar name={student.name} photoUrl={student.photo_url} size={64} />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
              <div>
                <h1 className="text-2xl font-serif font-bold text-slate-900">{student.name}</h1>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-[13px] font-mono font-medium text-slate-500">{student.roll_number}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-600 font-medium">
                    {student.department}
                  </span>
                  <span className="text-[11px] px-2 py-0.5 rounded border border-indigo-100 bg-indigo-50 text-indigo-700 font-medium">
                    Year {student.year}
                  </span>
                </div>
              </div>
              {isAdmin && (
                <Button variant="secondary" size="sm" icon={<Edit2 size={13} />} onClick={() => setShowEdit(true)}>
                  Edit Profile
                </Button>
              )}
            </div>

            {/* Quick info row */}
            <div className="flex items-center gap-4 flex-wrap pt-3 border-t border-slate-100">
              {student.phone && (
                <div className="flex items-center gap-1.5 text-[13px] text-slate-500 font-medium">
                  <Phone size={13} className="text-slate-400" />
                  {student.phone}
                </div>
              )}
              {student.email && (
                <div className="flex items-center gap-1.5 text-[13px] text-slate-500 font-medium">
                  <Mail size={13} className="text-slate-400" />
                  {student.email}
                </div>
              )}
              {student.created_at && (
                <div className="flex items-center gap-1.5 text-[13px] text-slate-400 font-medium ml-auto">
                  <Calendar size={13} />
                  Enrolled {new Date(student.created_at).toLocaleDateString('en-IN')}
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-md bg-slate-100 border border-slate-200 w-fit">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-1.5 rounded text-[11px] font-bold uppercase tracking-wider transition-all ${
              activeTab === tab.id ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatedTabPanel active={activeTab === 'fees'}>
        <StudentFeeManager student={student} />
      </AnimatedTabPanel>

      <AnimatedTabPanel active={activeTab === 'info'}>
        <motion.div className="bg-white border border-slate-200 rounded-lg p-6" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
            <GraduationCap size={16} className="text-slate-400" />
            <h2 className="text-sm font-bold font-serif text-slate-800">Personal Information</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
            <InfoItem icon={Phone} label="Phone Number" value={student.phone} />
            <InfoItem icon={Mail} label="Email Address" value={student.email} />
            <InfoItem icon={MapPin} label="Address" value={student.address} />
            <InfoItem icon={Calendar} label="Enrolled On" value={student.created_at ? new Date(student.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : null} />
            <InfoItem icon={GraduationCap} label="Department" value={student.department} />
            <InfoItem icon={User} label="Academic Year" value={`Year ${student.year}`} />
          </div>
        </motion.div>
      </AnimatedTabPanel>

      <StudentForm open={showEdit} onClose={() => setShowEdit(false)} student={student} />
    </div>
  )
}

function AnimatedTabPanel({ active, children }) {
  if (!active) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  )
}
