import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, MessageCircle, Wand2, Brain, Trash2, Search, Eye, Clock, HardDrive, MoreVertical } from 'lucide-react'
import { useDocuments } from '../../hooks/useDocuments'
import { documentsAPI } from '../../services/api'
import { formatFileSize, formatDate } from '../../services/mockData'
import { CardSkeleton } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export default function DocumentsPage() {
  const { documents, loading, deleteDocument } = useDocuments()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [deleteModal, setDeleteModal] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const navigate = useNavigate()

  const filtered = documents.filter((doc) => {
    const matchSearch = doc.original_filename.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || doc.status === filter
    return matchSearch && matchFilter
  })

  const handleDelete = async () => {
    if (!deleteModal) return
    setDeleting(true)
    try {
      await deleteDocument(deleteModal.id)
      toast.success('Document deleted successfully')
    } catch {
      toast.error('Failed to delete document')
    } finally {
      setDeleting(false)
      setDeleteModal(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">My Documents</h1>
        <p className="text-slate-500 mt-1">Manage and interact with your uploaded PDFs.</p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-10"
            placeholder="Search documents…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'ready', 'processing', 'pending', 'failed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold capitalize transition-colors ${
                filter === f ? 'bg-primary-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4].map((k) => <CardSkeleton key={k} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <FileText size={44} className="text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-slate-700 mb-1">No documents found</h3>
          <p className="text-slate-400 text-sm mb-5">
            {search ? 'Try a different search term.' : 'Upload your first PDF to get started.'}
          </p>
          <Link to="/dashboard/upload">
            <Button size="sm">Upload PDF</Button>
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc, i) => (
            <motion.div
              key={doc.id}
              className="card p-5 flex flex-col gap-4 hover:border-primary-100 transition-all"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              {/* Header */}
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-red-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 text-sm truncate leading-tight">
                    {doc.original_filename}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge status={doc.status} />
                  </div>
                </div>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <HardDrive size={11} />
                  {formatFileSize(doc.file_size)}
                </div>
                <div className="flex items-center gap-1.5">
                  <Eye size={11} />
                  {doc.page_count ? `${doc.page_count} pages` : '—'}
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <Clock size={11} />
                  {formatDate(doc.created_at)}
                </div>
              </div>

              {/* Actions */}
              {doc.status === 'ready' ? (
                <div className="flex flex-wrap gap-2 pt-1 border-t border-slate-50">
                  <Link to={`/dashboard/chat/${doc.id}`} className="flex-1">
                    <button className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-primary-50 text-primary-700 text-xs font-semibold hover:bg-primary-100 transition-colors">
                      <MessageCircle size={12} /> Chat
                    </button>
                  </Link>
                  <Link to={`/dashboard/summarize/${doc.id}`} className="flex-1">
                    <button className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100 transition-colors">
                      <Wand2 size={12} /> Summarize
                    </button>
                  </Link>
                  <Link to={`/dashboard/quiz/${doc.id}`} className="flex-1">
                    <button className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 text-xs font-semibold hover:bg-purple-100 transition-colors">
                      <Brain size={12} /> Quiz
                    </button>
                  </Link>
                  <button
                    onClick={() => setDeleteModal(doc)}
                    className="flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex justify-between items-center pt-1 border-t border-slate-50">
                  {doc.status === 'processing' && (
                    <span className="text-xs text-amber-600 font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
                      Processing…
                    </span>
                  )}
                  <button
                    onClick={() => setDeleteModal(doc)}
                    className="ml-auto flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-red-500 hover:bg-red-50 transition-colors font-medium"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!deleteModal}
        onClose={() => setDeleteModal(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete Document"
        message={`Are you sure you want to delete "${deleteModal?.original_filename}"? This action cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  )
}
