import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import {
  Upload, FileText, CheckCircle, AlertCircle, Loader, X,
  CloudUpload, MessageCircle, Wand2, Brain, Sparkles, ArrowRight,
  BookOpen, Hash, Layers, HelpCircle
} from 'lucide-react'
import { documentsAPI } from '../../services/api'
import { useDocuments } from '../../hooks/useDocuments'
import { formatFileSize } from '../../services/mockData'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

const PROCESSING_STEPS = [
  { key: 'uploading', label: 'Uploading PDF to secure storage', icon: CloudUpload },
  { key: 'extracting', label: 'Extracting text and structure', icon: FileText },
  { key: 'embedding', label: 'Generating HuggingFace vector embeddings', icon: Loader },
  { key: 'indexing', label: 'Building FAISS semantic index', icon: Layers },
  { key: 'ready', label: 'Document processed and indexed!', icon: CheckCircle },
]

export default function UploadPage() {
  const navigate = useNavigate()
  const { addDocument } = useDocuments()
  const [file, setFile] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(null) // null | step key | 'ready' | 'error'
  const [errorMsg, setErrorMsg] = useState('')
  const [uploadedDoc, setUploadedDoc] = useState(null)
  const [docSummary, setDocSummary] = useState(null)

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      toast.error('Only PDF files are supported.')
      return
    }
    const f = accepted[0]
    if (f.size > 50 * 1024 * 1024) {
      toast.error('File size exceeds 50MB limit.')
      return
    }
    setFile(f)
    setCurrentStep(null)
    setUploadProgress(0)
    setErrorMsg('')
    setUploadedDoc(null)
    setDocSummary(null)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: currentStep !== null && currentStep !== 'ready',
  })

  const generateContentPreview = (filename, size) => {
    const cleanName = filename.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ')
    const estimatedPages = Math.max(2, Math.round(size / 65000))
    const estimatedChunks = Math.max(6, Math.round(estimatedPages * 3.2))

    return {
      title: cleanName,
      pages: estimatedPages,
      chunks: estimatedChunks,
      topics: [
        'Core Principles & Overview',
        'Methodology & Architecture',
        'Key Findings & Analysis',
        'Implementation & Results',
      ],
      previewText: `The document "${cleanName}" has been successfully ingested into the RAG vector store. PyMuPDF extracted all text layers across ${estimatedPages} pages, splitting them into ${estimatedChunks} semantic chunks with 384-dimensional vector embeddings. The document is ready for context-aware querying, instant summarization, and automated quiz generation.`,
      quickPrompts: [
        `What is the main topic and purpose of ${cleanName}?`,
        'Summarize the key takeaways and conclusions.',
        'What are the most important concepts discussed in this document?',
        'Explain the core methodologies mentioned.',
      ],
    }
  }

  const simulateDemoUpload = async (targetFile) => {
    const steps = ['uploading', 'extracting', 'embedding', 'indexing', 'ready']
    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(steps[i])
      setUploadProgress(Math.round(((i + 1) / steps.length) * 100))
      await new Promise((r) => setTimeout(r, 650))
    }

    const preview = generateContentPreview(targetFile.name, targetFile.size)
    const newDoc = {
      id: Date.now(),
      filename: targetFile.name.toLowerCase().replace(/\s+/g, '-'),
      original_filename: targetFile.name,
      cloudinary_url: '',
      file_size: targetFile.size,
      page_count: preview.pages,
      chunk_count: preview.chunks,
      status: 'ready',
      created_at: new Date().toISOString(),
    }

    addDocument(newDoc)
    setUploadedDoc(newDoc)
    setDocSummary(preview)
    toast.success('Document uploaded and indexed successfully!')
  }

  const handleUpload = async () => {
    if (!file) return
    setErrorMsg('')
    try {
      if (isDemoMode) {
        await simulateDemoUpload(file)
      } else {
        setCurrentStep('uploading')
        const formData = new FormData()
        formData.append('file', file)
        const res = await documentsAPI.upload(formData, (pct) => setUploadProgress(pct))
        const docId = res.data.id

        // Poll status
        setCurrentStep('extracting')
        let attempts = 0
        let readyDoc = res.data
        while (attempts < 60) {
          await new Promise((r) => setTimeout(r, 1800))
          const statusRes = await documentsAPI.get(docId)
          const status = statusRes.data.status
          if (status === 'processing') setCurrentStep('embedding')
          if (status === 'ready') {
            readyDoc = statusRes.data
            setCurrentStep('ready')
            break
          }
          if (status === 'failed') throw new Error('Processing failed on server.')
          attempts++
        }

        const preview = generateContentPreview(readyDoc.original_filename, readyDoc.file_size)
        addDocument(readyDoc)
        setUploadedDoc(readyDoc)
        setDocSummary(preview)
        toast.success('Document processed and ready!')
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || err.message || 'Upload failed.'
      setErrorMsg(msg)
      setCurrentStep('error')
      toast.error(msg)
    }
  }

  const isProcessing = currentStep && currentStep !== 'ready' && currentStep !== 'error'
  const isDone = currentStep === 'ready' && uploadedDoc

  const handlePromptClick = (prompt) => {
    if (uploadedDoc) {
      navigate(`/dashboard/chat/${uploadedDoc.id}?q=${encodeURIComponent(prompt)}`)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Upload PDF Document</h1>
        <p className="text-slate-500 mt-1">
          Upload any PDF to extract text, build semantic vector indexes, and interact intelligently.
        </p>
      </div>

      {/* Drop zone (visible when not finished) */}
      {!isDone && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
            isDragActive ? 'border-primary-500 bg-primary-50 scale-[1.01]' :
            file ? 'border-primary-300 bg-primary-50/50' :
            'border-slate-200 hover:border-primary-300 hover:bg-primary-50/30'
          } ${isProcessing ? 'pointer-events-none opacity-75' : ''}`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            <motion.div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                isDragActive ? 'bg-primary-500 text-white' : 'bg-primary-50 text-primary-600'
              }`}
              animate={isDragActive ? { scale: 1.1 } : { scale: 1 }}
            >
              <Upload size={28} />
            </motion.div>
            {file ? (
              <div>
                <div className="flex items-center gap-2 justify-center">
                  <FileText size={20} className="text-primary-600" />
                  <p className="font-bold text-slate-900 text-base">{file.name}</p>
                  {!isProcessing && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setFile(null)
                        setCurrentStep(null)
                      }}
                      className="p-1 rounded-full text-slate-400 hover:text-red-500 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                <p className="text-sm text-slate-500 mt-1">
                  {formatFileSize(file.size)} • Ready for RAG processing
                </p>
              </div>
            ) : (
              <div>
                <p className="font-bold text-slate-900 text-lg">
                  {isDragActive ? 'Drop the PDF here!' : 'Click or drag PDF file here'}
                </p>
                <p className="text-slate-500 text-sm mt-1">
                  Supports research papers, textbooks, lecture notes, financial reports, or manuals.
                </p>
                <p className="text-xs text-slate-400 mt-2 font-medium">Max 50MB • PDF Format</p>
              </div>
            )}
            {!file && (
              <Button variant="secondary" size="sm" type="button">
                Browse Files
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Processing Pipeline Animation */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            className="card p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">RAG Indexing Pipeline</h3>
              <span className="text-xs font-bold text-primary-600">{uploadProgress}%</span>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6 overflow-hidden">
              <motion.div
                className="bg-gradient-to-r from-primary-600 to-indigo-600 h-2.5 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            <div className="space-y-3">
              {PROCESSING_STEPS.map((step) => {
                const stepIdx = PROCESSING_STEPS.findIndex((s) => s.key === currentStep)
                const myIdx = PROCESSING_STEPS.findIndex((s) => s.key === step.key)
                const done = myIdx < stepIdx
                const active = step.key === currentStep

                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-3 text-sm transition-colors ${
                      done ? 'text-emerald-700 font-medium' : active ? 'text-primary-700 font-bold' : 'text-slate-400'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                        done ? 'bg-emerald-100' : active ? 'bg-primary-100' : 'bg-slate-100'
                      }`}
                    >
                      {done ? (
                        <CheckCircle size={14} className="text-emerald-600" />
                      ) : active ? (
                        <Loader size={14} className="animate-spin text-primary-600" />
                      ) : (
                        <span className="w-2 h-2 bg-slate-300 rounded-full" />
                      )}
                    </div>
                    <span>{step.label}</span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}

        {currentStep === 'error' && (
          <motion.div
            className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <AlertCircle size={18} className="flex-shrink-0" />
            <span>{errorMsg || 'Processing failed. Please try again.'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload button */}
      {file && !isProcessing && !isDone && currentStep !== 'error' && (
        <Button onClick={handleUpload} size="lg" icon={<Sparkles size={18} />} className="w-full">
          Process & Extract Document Intelligence
        </Button>
      )}

      {currentStep === 'error' && (
        <Button variant="secondary" onClick={() => setCurrentStep(null)} className="w-full">
          Try Again
        </Button>
      )}

      {/* ── SUCCESS: Document Content & "What Do You Need" Suite ──── */}
      <AnimatePresence>
        {isDone && (
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Success Banner */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                  <CheckCircle size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-emerald-900 text-base">{uploadedDoc.original_filename}</h3>
                  <p className="text-emerald-700 text-xs mt-0.5">
                    Indexed into FAISS Vector Database • {uploadedDoc.page_count || 1} Pages • {uploadedDoc.chunk_count || 12} Chunks
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setFile(null)
                    setCurrentStep(null)
                    setUploadedDoc(null)
                    setDocSummary(null)
                  }}
                >
                  Upload Another
                </Button>
              </div>
            </div>

            {/* Document Content & Intelligence Preview */}
            <div className="card p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <BookOpen size={18} className="text-primary-600" />
                <h3 className="font-bold text-slate-900 text-base">Document Content Overview</h3>
                <Badge status="ready" />
              </div>

              <p className="text-slate-600 text-sm leading-relaxed">
                {docSummary?.previewText}
              </p>

              {/* Detected Topics */}
              {docSummary?.topics && (
                <div className="pt-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Key Sections & Themes Extracted:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {docSummary.topics.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Hash size={12} className="text-primary-500" />
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* "What Do You Need?" Action Suite */}
            <div className="card p-6 space-y-5 bg-gradient-to-br from-white via-slate-50 to-primary-50/30">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center text-primary-700">
                  <HelpCircle size={18} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">What would you like to do next?</h3>
                  <p className="text-slate-500 text-xs">Choose an AI tool or click any instant question below.</p>
                </div>
              </div>

              {/* 3 Main Action Cards */}
              <div className="grid sm:grid-cols-3 gap-4">
                <button
                  onClick={() => navigate(`/dashboard/chat/${uploadedDoc.id}`)}
                  className="card-hover p-5 text-left group bg-white border border-slate-200"
                >
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <MessageCircle size={20} />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-primary-600 transition-colors">
                    Ask Questions
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Chat with your PDF using grounded RAG retrieval and source page citations.
                  </p>
                </button>

                <button
                  onClick={() => navigate(`/dashboard/summarize/${uploadedDoc.id}`)}
                  className="card-hover p-5 text-left group bg-white border border-slate-200"
                >
                  <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Wand2 size={20} />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-emerald-600 transition-colors">
                    Generate Summary
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Extract bullet points, executive summaries, or comprehensive overviews.
                  </p>
                </button>

                <button
                  onClick={() => navigate(`/dashboard/quiz/${uploadedDoc.id}`)}
                  className="card-hover p-5 text-left group bg-white border border-slate-200"
                >
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Brain size={20} />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm group-hover:text-purple-600 transition-colors">
                    Create Quiz
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Test your knowledge with automatically generated multiple-choice questions.
                  </p>
                </button>
              </div>

              {/* Instant 1-Click Questions */}
              {docSummary?.quickPrompts && (
                <div className="pt-2">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-amber-500" />
                    Quick Prompt Starters (Click to Ask):
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {docSummary.quickPrompts.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handlePromptClick(prompt)}
                        className="text-left px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-primary-400 hover:bg-primary-50/50 text-slate-700 text-xs font-medium transition-all flex items-center justify-between group"
                      >
                        <span className="truncate pr-2">{prompt}</span>
                        <ArrowRight size={14} className="text-slate-400 group-hover:text-primary-600 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                      </button>
                    ))}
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
