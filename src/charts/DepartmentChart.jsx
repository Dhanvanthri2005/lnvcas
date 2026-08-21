/**
 * DepartmentChart.jsx — Recharts Pie chart for department student distribution.
 */
import React from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6']

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-slate-200 shadow-sm px-3 py-2 rounded text-sm">
        <p className="font-bold text-slate-800 mb-0.5">{payload[0].name}</p>
        <p className="font-medium" style={{ color: payload[0].payload.fill }}>{payload[0].value} students</p>
      </div>
    )
  }
  return null
}

const RADIAN = Math.PI / 180
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

export default function DepartmentChart({ data }) {
  const filtered = data.filter(d => d.value > 0)
  if (!filtered.length) return <div className="h-48 flex items-center justify-center text-sm" style={{ color: 'var(--text-muted)' }}>No student data</div>

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={filtered}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={renderCustomLabel}
          outerRadius={85}
          innerRadius={40}
          dataKey="value"
          stroke="none"
        >
          {filtered.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          iconType="circle"
          iconSize={6}
          formatter={(value) => <span className="text-[11px] font-medium text-slate-500 ml-1">{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  )
}
