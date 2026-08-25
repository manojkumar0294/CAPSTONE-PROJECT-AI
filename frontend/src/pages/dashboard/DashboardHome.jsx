import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, MessageCircle, Wand2, Brain, Upload, ArrowRight, TrendingUp, Clock } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useDocuments } from '../../hooks/useDocuments'
import { DEMO_STATS, formatFileSize, formatDate } from '../../services/mockData'
import { CardSkeleton } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const quickActions = [
  { to: '/dashboard/upload', icon: Upload, label: 'Upload PDF', color: 'from-primary-600 to-indigo-600', bg: 'bg-primary-50', text: 'text-primary-700' },
  { to: '/dashboard/chat', icon: MessageCircle, label: 'AI Chat', color: 'from-blue-600 to-cyan-600', bg: 'bg-blue-50', text: 'text-blue-700' },
  { to: '/dashboard/summarize', icon: Wand2, label: 'Summarize', color: 'from-emerald-600 to-teal-600', bg: 'bg-emerald-50', text: 'text-emerald-700' },
  { to: '/dashboard/quiz', icon: Brain, label: 'Quiz', color: 'from-purple-600 to-violet-600', bg: 'bg-purple-50', text: 'text-purple-700' },
]

export default function DashboardHome() {
  const { user } = useAuth()
  const { documents, loading, deleteDocument } = useDocuments()
  
  const stats = {
    total_documents: documents.length,
    questions_asked: isDemoMode ? DEMO_STATS.questions_asked : '—',
    summaries_generated: isDemoMode ? DEMO_STATS.summaries_generated : '—',
    quizzes_created: isDemoMode ? DEMO_STATS.quizzes_created : '—',
  }

  const statCards = [
    { label: 'Total Documents', value: stats.total_documents, icon: FileText, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Questions Asked', value: stats.questions_asked, icon: MessageCircle, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Summaries Generated', value: stats.summaries_generated, icon: Wand2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Quizzes Created', value: stats.quizzes_created, icon: Brain, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  const recentDocs = documents.slice(0, 5)
  const firstName = user?.name?.split(' ')[0] || 'there'

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Welcome back, {firstName}! 👋
        </h1>
        <p className="text-slate-500 mt-1">What would you like to understand today?</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => {
          const Icon = stat.icon
          return (
            <motion.div
              key={stat.label}
              className="card p-5"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 ${stat.bg} rounded-xl flex items-center justify-center`}>
                  <Icon size={17} className={stat.color} />
                </div>
                <TrendingUp size={14} className="text-emerald-500" />
              </div>
              <p className="text-2xl font-black text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">{stat.label}</p>
            </motion.div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-base font-bold text-slate-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map((action, i) => {
            const Icon = action.icon
            return (
              <motion.div
                key={action.to}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.07 }}
              >
                <Link to={action.to}>
                  <div className={`card-hover p-5 text-center group`}>
                    <div className={`w-12 h-12 mx-auto ${action.bg} rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <div className={`w-7 h-7 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center`}>
                        <Icon size={15} className="text-white" />
                      </div>
                    </div>
                    <p className={`text-sm font-semibold ${action.text}`}>{action.label}</p>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Recent Documents */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900">Recent Documents</h2>
          <Link to="/dashboard/documents">
            <Button variant="ghost" size="sm" iconRight={<ArrowRight size={14} />}>View All</Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((k) => <CardSkeleton key={k} />)}
          </div>
        ) : recentDocs.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText size={40} className="text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-slate-700 mb-1">No documents yet</h3>
            <p className="text-slate-400 text-sm mb-5">Upload your first PDF to start chatting with your documents.</p>
            <Link to="/dashboard/upload">
              <Button size="sm" icon={<Upload size={14} />}>Upload PDF</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentDocs.map((doc, i) => (
              <motion.div
                key={doc.id}
                className="card p-4 flex items-center gap-4 hover:border-primary-100 transition-colors"
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate">{doc.original_filename}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-slate-400">{formatFileSize(doc.file_size)}</span>
                    <span className="text-slate-200">•</span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock size={10} />
                      {formatDate(doc.created_at)}
                    </span>
                  </div>
                </div>
                <Badge status={doc.status} />
                {doc.status === 'ready' && (
                  <Link to={`/dashboard/chat/${doc.id}`}>
                    <Button variant="ghost" size="sm" iconRight={<MessageCircle size={14} />}>Chat</Button>
                  </Link>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
