/**
 * PendingFeeChart.jsx — Recharts stacked bar for paid vs pending fee overview.
 */
import React, { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm px-3 py-2 rounded text-sm">
        <p className="font-bold text-slate-800 mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.name} className="text-[12px] font-medium" style={{ color: p.color }}>
            {p.name}: ₹{Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export default function PendingFeeChart({ fees, students }) {
  const data = useMemo(() => {
    const byStatus = { paid: 0, partial: 0, pending: 0 }
    const byStatusPaid = { paid: 0, partial: 0, pending: 0 }
    fees.forEach(f => {
      byStatusPaid[f.payment_status] = (byStatusPaid[f.payment_status] || 0) + f.paid_amount
      byStatus[f.payment_status] = (byStatus[f.payment_status] || 0) + f.pending_amount
    })
    return [
      { name: 'Paid', collected: byStatusPaid.paid, pending: 0, count: fees.filter(f => f.payment_status === 'paid').length },
      { name: 'Partial', collected: byStatusPaid.partial, pending: byStatus.partial, count: fees.filter(f => f.payment_status === 'partial').length },
      { name: 'Pending', collected: 0, pending: byStatus.pending, count: fees.filter(f => f.payment_status === 'pending').length },
    ]
  }, [fees])

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} tickMargin={8} />
        <YAxis tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }} axisLine={false} tickLine={false}
          tickFormatter={v => v >= 1000 ? `₹${(v / 1000).toFixed(0)}K` : `₹${v}`} tickMargin={8} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
        <Legend iconType="circle" iconSize={6} formatter={v => <span className="text-[11px] font-medium text-slate-500 ml-1">{v}</span>} />
        <Bar dataKey="collected" name="Collected" fill="#10b981" radius={[2, 2, 0, 0]} maxBarSize={40} stackId="a" />
        <Bar dataKey="pending" name="Pending" fill="#f43f5e" radius={[2, 2, 0, 0]} maxBarSize={40} stackId="a" />
      </BarChart>
    </ResponsiveContainer>
  )
}
