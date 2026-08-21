/**
 * ActivityFeed.jsx — Timeline component for recent activity logs.
 */
import React from 'react'
import { motion } from 'framer-motion'
import { UserPlus, UserMinus, UserCog, IndianRupee, LogIn, Activity } from 'lucide-react'

const ICON_MAP = {
  'user-plus': UserPlus,
  'user-minus': UserMinus,
  'user-pen': UserCog,
  'indian-rupee': IndianRupee,
  'log-in': LogIn,
  activity: Activity,
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h`
  const d = Math.floor(h / 24)
  return `${d}d`
}

export default function ActivityFeed({ logs = [] }) {
  if (!logs.length) return (
    <div className="text-sm text-center py-10 text-slate-400 font-medium">No recent activity</div>
  )

  return (
    <div className="space-y-0 pl-1 pt-1">
      {logs.map((log, i) => {
        const Icon = ICON_MAP[log.icon] || Activity
        const isLast = i === logs.length - 1

        return (
          <motion.div
            key={log.id}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex gap-4 relative"
          >
            {/* Timeline Line */}
            {!isLast && (
              <div className="absolute left-[11px] top-6 bottom-[-8px] w-[2px] bg-slate-100" />
            )}
            
            {/* Timeline Icon Badge */}
            <div className="relative z-10 flex flex-col items-center mt-1">
              <div className="w-6 h-6 rounded-full flex items-center justify-center bg-white border-2 border-slate-200 text-slate-400">
                <Icon size={10} strokeWidth={3} />
              </div>
            </div>

            {/* Content */}
            <div className={`pb-5 flex-1 min-w-0 flex justify-between items-start gap-2 ${isLast ? 'pb-0' : ''}`}>
              <p className="text-[13px] text-slate-700 leading-snug">
                {log.description}
              </p>
              <p className="text-[11px] font-semibold text-slate-400 whitespace-nowrap mt-0.5">
                {timeAgo(log.timestamp)}
              </p>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
