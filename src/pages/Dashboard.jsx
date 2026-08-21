/**
 * Dashboard.jsx
 * Main admin dashboard with KPIs, charts, and activity feed.
 */
import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Users, CreditCard, AlertCircle, CheckCircle, TrendingUp, Clock, ArrowRight } from 'lucide-react'
import { useApp, DEPARTMENTS } from '@/contexts/AppContext'
import StatCard from '@/components/ui/StatCard'
import DepartmentChart from '@/charts/DepartmentChart'
import PendingFeeChart from '@/charts/PendingFeeChart'
import ActivityFeed from '@/components/ActivityFeed'

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

export default function Dashboard() {
  const { state } = useApp()
  const { students, feeCategories, logs } = state

  // KPI calculations
  const kpi = useMemo(() => {
    const totalStudents = students.length
    const totalFee = feeCategories.reduce((s, f) => s + (f.total_amount || 0), 0)
    const collected = feeCategories.reduce((s, f) => s + (f.paid_amount || 0), 0)
    const pending = feeCategories.reduce((s, f) => s + (f.pending_amount || 0), 0)
    const dueCount = feeCategories.filter(f => f.payment_status !== 'paid').length

    const byDept = DEPARTMENTS.map(dept => ({
      name: dept.replace('B.Sc ', '').replace('B.Com ', 'BCom '),
      fullName: dept,
      value: students.filter(s => s.department === dept).length,
    }))

    return { totalStudents, totalFee, collected, pending, dueCount, byDept }
  }, [students, feeCategories])

  const STATS = [
    { title: 'Total Students', value: kpi.totalStudents, subtitle: `Across ${DEPARTMENTS.length} departments`, icon: Users, trend: '+12%', gradientIndex: 0 },
    { title: 'Fees Collected', value: fmt(kpi.collected), subtitle: `of ${fmt(kpi.totalFee)} total`, icon: CheckCircle, trend: '+4%', gradientIndex: 1 },
    { title: 'Pending Fees', value: fmt(kpi.pending), subtitle: `${kpi.dueCount} students have dues`, icon: AlertCircle, gradientIndex: 2 },
    { title: 'Collection Rate', value: kpi.totalFee > 0 ? `${Math.round((kpi.collected / kpi.totalFee) * 100)}%` : '0%', subtitle: 'Overall fee collection', icon: TrendingUp, gradientIndex: 3 },
  ]

  return (
    <div className="space-y-6">
      {/* Page title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>Dashboard</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            Welcome to LNV CAS — Overview of your institution
          </p>
        </div>
        <Link 
          to="/activity" 
          className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
        >
          <Clock size={16} />
          <span>Daily Transactions & Logs</span>
        </Link>
      </div>

      {/* KPI Cards (Hierarchical) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 lg:gap-5">
        {STATS.map((stat, i) => (
          <div key={stat.title} className={stat.isPrimary ? "xl:col-span-1" : "xl:col-span-1"}>
            <StatCard {...stat} delay={i * 0.08} />
          </div>
        ))}
      </div>

      {/* Department breakdown mini cards */}
      <div>
        <h2 className="text-sm font-semibold mb-3 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Department Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {kpi.byDept.map((dept, i) => (
            <motion.div
              key={dept.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider mb-2">{dept.fullName}</div>
              <div className="flex items-end justify-between">
                <div className="text-xl font-bold text-slate-800 font-serif leading-none">{dept.value}</div>
                <Users size={14} className="text-slate-300" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold font-serif text-slate-800">Department Distribution</h3>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">Students per department</p>
            </div>
          </div>
          <div className="flex-1 min-h-[300px]">
            <DepartmentChart data={kpi.byDept} />
          </div>
        </motion.div>

        <motion.div
          className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold font-serif text-slate-800">Fee Status Overview</h3>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-0.5">Collection timeline</p>
            </div>
          </div>
          <div className="flex-1 min-h-[300px]">
            <PendingFeeChart fees={feeCategories} students={students} />
          </div>
        </motion.div>
      </div>

      {/* Activity Feed */}
      <div className="grid grid-cols-1 gap-4">
        <motion.div
          className="bg-white border border-slate-200 rounded-lg p-5"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
        >
          <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold font-serif text-slate-800 flex items-center gap-2">
              <Clock size={14} className="text-slate-400" />
              Recent Activity
            </h3>
            <Link 
              to="/activity" 
              className="text-xs font-semibold flex items-center gap-1 hover:opacity-80 transition-opacity"
              style={{ color: 'var(--primary)', border: '1px solid var(--primary)', padding: '4px 10px', borderRadius: '4px' }}
            >
              View Daily Logs <ArrowRight size={12} />
            </Link>
          </div>
          <ActivityFeed logs={logs.slice(0, 6)} />
        </motion.div>
      </div>
    </div>
  )
}
