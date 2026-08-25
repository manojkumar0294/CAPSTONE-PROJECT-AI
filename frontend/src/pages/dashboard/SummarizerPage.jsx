import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Wand2, FileText, Copy, Download, RotateCcw, CheckCircle, ChevronDown } from 'lucide-react'
import { summaryAPI } from '../../services/api'
import { useDocuments } from '../../hooks/useDocuments'
import { DEMO_SUMMARY } from '../../services/mockData'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const SUMMARY_TYPES = [
  { key: 'short', label: 'Short Summary', desc: '2-3 paragraph overview' },
  { key: 'detailed', label: 'Detailed Summary', desc: 'Comprehensive with headers' },
  { key: 'key_points', label: 'Key Points', desc: 'Numbered bullet list' },
  { key: 'section', label: 'Section Summary', desc: 'Chapter-by-chapter breakdown' },
]

export default function SummarizerPage() {
  const { documentId } = useParams()
  const { documents } = useDocuments()
  const [selectedDocId, setSelectedDocId] = useState(documentId ? parseInt(documentId) : null)
  const [summaryType, setSummaryType] = useState('short')
  const [summary, setSummary] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const readyDocs = documents.filter((d) => d.status === 'ready')
  const selectedDoc = documents.find((d) => d.id === selectedDocId)

  useEffect(() => {
    if (documentId) setSelectedDocId(parseInt(documentId))
  }, [documentId])

  const handleGenerate = async () => {
    if (!selectedDocId) { toast.error('Please select a document first.'); return }
    setLoading(true)
    setSummary('')
    try {
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 2000))
        setSummary(DEMO_SUMMARY)
      } else {
        const res = await summaryAPI.generate({ document_id: selectedDocId, summary_type: summaryType })
        setSummary(res.data.summary)
      }
      toast.success('Summary generated!')
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to generate summary.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(summary)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([summary], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `summary-${selectedDoc?.original_filename || 'document'}.txt`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Summary downloaded')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Smart Summarizer</h1>
        <p className="text-slate-500 mt-1">Generate intelligent summaries from your PDF documents using AI.</p>
      </div>

      <div className="card p-6 space-y-5">
        {/* Document selector */}
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-2 block">Select Document</label>
          <div className="relative">
            <FileText size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <select
              className="input pl-9 appearance-none pr-8"
              value={selectedDocId || ''}
              onChange={(e) => setSelectedDocId(Number(e.target.value))}
            >
              <option value="">Choose a processed PDF…</option>
              {readyDocs.map((doc) => (
                <option key={doc.id} value={doc.id}>{doc.original_filename}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
          {readyDocs.length === 0 && (
            <p className="text-xs text-slate-400 mt-1.5">No ready documents found. Upload and process a PDF first.</p>
          )}
        </div>

        {/* Summary type */}
        <div>
          <label className="text-sm font-semibold text-slate-700 mb-3 block">Summary Type</label>
          <div className="grid grid-cols-2 gap-2">
            {SUMMARY_TYPES.map((type) => (
              <button
                key={type.key}
                onClick={() => setSummaryType(type.key)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${
                  summaryType === type.key
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-200 hover:border-primary-200'
                }`}
              >
                <p className={`text-sm font-semibold ${summaryType === type.key ? 'text-primary-700' : 'text-slate-700'}`}>
                  {type.label}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{type.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          loading={loading}
          disabled={!selectedDocId}
          size="lg"
          icon={<Wand2 size={18} />}
          className="w-full"
        >
          {loading ? 'Generating Summary…' : 'Generate Summary'}
        </Button>
      </div>

      {/* Summary result */}
      <AnimatePresence>
        {(summary || loading) && (
          <motion.div
            className="card overflow-hidden"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
          >
            {/* Result header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <Wand2 size={14} className="text-emerald-600" />
                </div>
                <span className="font-bold text-slate-900 text-sm">
                  {SUMMARY_TYPES.find((t) => t.key === summaryType)?.label}
                </span>
                {selectedDoc && (
                  <span className="text-xs text-slate-400">— {selectedDoc.original_filename}</span>
                )}
              </div>
              {summary && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    {copied ? <CheckCircle size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <Download size={14} /> Download
                  </button>
                  <button
                    onClick={handleGenerate}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-600 hover:bg-primary-50 transition-colors"
                  >
                    <RotateCcw size={14} /> Regenerate
                  </button>
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              {loading ? (
                <div className="space-y-3 animate-pulse">
                  {[100, 90, 95, 80, 85, 70, 75].map((w, i) => (
                    <div key={i} className={`h-4 bg-slate-200 rounded`} style={{ width: `${w}%` }} />
                  ))}
                </div>
              ) : (
                <div className="prose prose-slate max-w-none">
                  <div className="text-slate-700 leading-relaxed text-sm whitespace-pre-wrap">
                    {summary}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
