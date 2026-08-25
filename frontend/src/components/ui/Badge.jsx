import { motion } from 'framer-motion'

export function Badge({ status }) {
  const cfg = {
    ready: { cls: 'badge-ready', label: 'Ready' },
    processing: { cls: 'badge-processing', label: 'Processing' },
    pending: { cls: 'badge-pending', label: 'Pending' },
    failed: { cls: 'badge-failed', label: 'Failed' },
  }
  const { cls, label } = cfg[status] || cfg['pending']
  return (
    <span className={`badge ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === 'ready' ? 'bg-emerald-500' :
        status === 'processing' ? 'bg-amber-500 animate-pulse' :
        status === 'failed' ? 'bg-red-500' : 'bg-slate-400'
      }`} />
      {label}
    </span>
  )
}

export function StatusBadge({ children, color = 'default' }) {
  const colors = {
    default: 'bg-slate-100 text-slate-600',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-emerald-100 text-emerald-700',
    amber: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    purple: 'bg-purple-100 text-purple-700',
    indigo: 'bg-indigo-100 text-indigo-700',
  }
  return (
    <span className={`badge ${colors[color] || colors.default}`}>
      {children}
    </span>
  )
}

export default Badge
