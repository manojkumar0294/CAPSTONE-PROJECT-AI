import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { History, MessageCircle, FileText, Clock, ChevronRight } from 'lucide-react'
import { chatAPI } from '../../services/api'
import { useDocuments } from '../../hooks/useDocuments'
import { Skeleton } from '../../components/ui/Skeleton'
import { formatDate } from '../../services/mockData'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const DEMO_HISTORY = [
  { id: 1, document_id: 1, question: 'What is Machine Learning?', answer: 'Machine Learning is a subset of AI that enables systems to learn and improve from experience without being explicitly programmed.', created_at: '2026-08-24T10:00:00Z' },
  { id: 2, document_id: 1, question: 'What are the types of Machine Learning?', answer: 'There are three main types: Supervised Learning, Unsupervised Learning, and Reinforcement Learning.', created_at: '2026-08-24T10:05:00Z' },
  { id: 3, document_id: 2, question: 'Explain Neural Networks', answer: 'Neural networks are computational models inspired by biological neural networks in human brains, consisting of interconnected neurons organized in layers.', created_at: '2026-08-23T15:30:00Z' },
  { id: 4, document_id: 1, question: 'What is overfitting?', answer: 'Overfitting occurs when a model learns the training data too well, including its noise and outliers, negatively impacting its generalization to unseen data.', created_at: '2026-08-22T09:15:00Z' },
]

export default function HistoryPage() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const { documents } = useDocuments()

  useEffect(() => {
    const load = async () => {
      try {
        if (isDemoMode) {
          await new Promise((r) => setTimeout(r, 500))
          setHistory(DEMO_HISTORY)
        } else {
          const res = await chatAPI.allHistory()
          setHistory(res.data)
        }
      } catch {
        toast.error('Failed to load history')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const getDocName = (docId) => {
    const doc = documents.find((d) => d.id === docId)
    return doc?.original_filename || `Document #${docId}`
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Chat History</h1>
        <p className="text-slate-500 mt-1">Review your past questions and AI responses.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className="card p-4">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="card p-16 text-center">
          <History size={40} className="text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 mb-1">No chat history yet</h3>
          <p className="text-slate-400 text-sm">Start chatting with your documents to see history here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item, i) => (
            <motion.div
              key={item.id}
              className="card overflow-hidden cursor-pointer hover:border-primary-100 transition-all"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setExpanded(expanded === item.id ? null : item.id)}
            >
              <div className="p-4 flex items-start gap-3">
                <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MessageCircle size={15} className="text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm">{item.question}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <FileText size={10} />
                      {getDocName(item.document_id)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={10} />
                      {formatDate(item.created_at)}
                    </span>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className={`text-slate-400 flex-shrink-0 transition-transform ${expanded === item.id ? 'rotate-90' : ''}`}
                />
              </div>
              {expanded === item.id && (
                <motion.div
                  className="px-4 pb-4 pt-0 border-t border-slate-100 ml-11"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                >
                  <p className="text-sm text-slate-600 leading-relaxed mt-3">{item.answer}</p>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
