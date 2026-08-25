import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Send, Trash2, FileText, ChevronDown, BookOpen, User } from 'lucide-react'
import { chatAPI, documentsAPI } from '../../services/api'
import { DEMO_DOCUMENTS, DEMO_CHAT_MESSAGES, formatFileSize } from '../../services/mockData'
import { useDocuments } from '../../hooks/useDocuments'
import { ChatMessageSkeleton } from '../../components/ui/Skeleton'
import Badge from '../../components/ui/Badge'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

function TypingIndicator() {
  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0">
        <Brain size={15} className="text-white" />
      </div>
      <div className="chat-ai px-4 py-3 flex items-center gap-1.5">
        <div className="typing-dot" />
        <div className="typing-dot" />
        <div className="typing-dot" />
      </div>
    </div>
  )
}

function ChatMessage({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
    >
      {!isUser && (
        <div className="w-8 h-8 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
          <Brain size={15} className="text-white" />
        </div>
      )}
      {isUser && (
        <div className="w-8 h-8 bg-slate-200 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
          <User size={15} className="text-slate-600" />
        </div>
      )}
      <div className={`flex flex-col gap-2 max-w-[75%] ${isUser ? 'items-end' : ''}`}>
        <div className={`px-4 py-3 text-sm leading-relaxed ${isUser ? 'chat-user' : 'chat-ai'}`}
          style={{ whiteSpace: 'pre-wrap' }}
        >
          {msg.content}
        </div>
        {/* Sources */}
        {!isUser && msg.sources && msg.sources.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-1">
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <BookOpen size={10} /> Sources:
            </span>
            {msg.sources.map((src, i) => (
              <span key={i} className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full font-medium">
                Page {src.page}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export default function ChatPage() {
  const { documentId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { documents } = useDocuments()

  const [selectedDocId, setSelectedDocId] = useState(() => {
    if (documentId) return parseInt(documentId) || documentId
    return null
  })
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const [showDocPicker, setShowDocPicker] = useState(false)
  const messagesEndRef = useRef(null)
  const textareaRef = useRef(null)

  const selectedDoc = documents.find((d) => d.id === selectedDocId || String(d.id) === String(selectedDocId))
  const readyDocs = documents.filter((d) => d.status === 'ready')

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  // Handle URL changes & query parameters
  useEffect(() => {
    if (documentId) {
      setSelectedDocId(parseInt(documentId) || documentId)
    } else if (readyDocs.length > 0 && !selectedDocId) {
      setSelectedDocId(readyDocs[0].id)
    }
  }, [documentId, readyDocs])

  useEffect(() => {
    const q = searchParams.get('q')
    if (q) {
      setInput(q)
    }
  }, [searchParams])

  useEffect(() => {
    if (isDemoMode && selectedDocId && messages.length === 0 && !searchParams.get('q')) {
      setTimeout(() => setMessages(DEMO_CHAT_MESSAGES), 250)
    }
  }, [selectedDocId, searchParams])

  const handleSend = async () => {
    const question = input.trim()
    if (!question || !selectedDocId || isThinking) return

    const userMsg = { id: Date.now(), role: 'user', content: question }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsThinking(true)

    try {
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 1500))
        const demoResponse = {
          id: Date.now() + 1,
          role: 'assistant',
          content: `Based on the uploaded document, here is a comprehensive answer to your question about "${question}":\n\nThe document provides detailed information on this topic. The key aspects mentioned include several important concepts and frameworks that are directly relevant to your query. The author discusses multiple perspectives and provides evidence-based conclusions throughout the relevant sections.\n\nFor more specific details, you can refer to the sections highlighted in the source pages below.`,
          sources: [{ page: 4, text: 'Relevant excerpt...' }, { page: 9, text: 'Supporting evidence...' }],
        }
        setMessages((prev) => [...prev, demoResponse])
      } else {
        const res = await chatAPI.ask({ document_id: selectedDocId, question })
        const aiMsg = {
          id: Date.now() + 1,
          role: 'assistant',
          content: res.data.answer,
          sources: res.data.sources,
        }
        setMessages((prev) => [...prev, aiMsg])
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || 'AI service unavailable. Please try again.'
      toast.error(msg)
      setMessages((prev) => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: `⚠️ ${msg}`,
        sources: [],
      }])
    } finally {
      setIsThinking(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex gap-6 h-[calc(100vh-8rem)]">
      {/* Left sidebar — document info */}
      <div className="hidden lg:flex flex-col w-64 flex-shrink-0">
        <div className="card p-4 flex-1 flex flex-col gap-4">
          <h3 className="font-bold text-slate-900 text-sm">Document</h3>

          {/* Document picker */}
          <div className="relative">
            <button
              onClick={() => setShowDocPicker(!showDocPicker)}
              className="w-full flex items-center gap-2 p-3 rounded-xl border border-slate-200 hover:border-primary-300 text-left transition-colors text-sm"
            >
              <FileText size={15} className="text-red-500 flex-shrink-0" />
              <span className="flex-1 truncate text-slate-700 font-medium">
                {selectedDoc ? selectedDoc.original_filename : 'Select a document'}
              </span>
              <ChevronDown size={14} className="text-slate-400 flex-shrink-0" />
            </button>

            <AnimatePresence>
              {showDocPicker && (
                <motion.div
                  className="absolute top-full mt-2 w-full bg-white border border-slate-200 rounded-xl shadow-lg z-20 overflow-hidden"
                  initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                >
                  {readyDocs.length === 0 ? (
                    <p className="text-sm text-slate-500 p-3">No ready documents.</p>
                  ) : readyDocs.map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => { setSelectedDocId(doc.id); setShowDocPicker(false); setMessages([]); navigate(`/dashboard/chat/${doc.id}`) }}
                      className={`w-full text-left px-3 py-2.5 text-sm flex items-center gap-2 hover:bg-primary-50 transition-colors ${
                        doc.id === selectedDocId ? 'bg-primary-50 text-primary-700 font-semibold' : 'text-slate-700'
                      }`}
                    >
                      <FileText size={14} className="text-red-400 flex-shrink-0" />
                      <span className="truncate">{doc.original_filename}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {selectedDoc && (
            <div className="space-y-2 text-xs text-slate-500">
              <div className="flex justify-between">
                <span>Status</span>
                <Badge status={selectedDoc.status} />
              </div>
              <div className="flex justify-between">
                <span>Pages</span>
                <span className="font-medium text-slate-700">{selectedDoc.page_count || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span>Size</span>
                <span className="font-medium text-slate-700">{formatFileSize(selectedDoc.file_size)}</span>
              </div>
              <div className="flex justify-between">
                <span>Chunks</span>
                <span className="font-medium text-slate-700">{selectedDoc.chunk_count || '—'}</span>
              </div>
            </div>
          )}

          {messages.length > 0 && (
            <button
              onClick={() => setMessages([])}
              className="flex items-center gap-2 text-xs text-red-500 hover:text-red-700 font-medium mt-auto transition-colors"
            >
              <Trash2 size={12} /> Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col card overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center">
            <Brain size={19} className="text-white" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-sm">AI Document Assistant</h2>
            <p className="text-xs text-slate-400">
              {selectedDoc ? `Chatting about: ${selectedDoc.original_filename}` : 'Select a document to start'}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {!selectedDocId ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
                <Brain size={28} className="text-primary-500" />
              </div>
              <h3 className="font-bold text-slate-700 mb-2">Select a Document</h3>
              <p className="text-slate-400 text-sm max-w-xs">Choose a processed PDF from the sidebar to start asking questions about it.</p>
            </div>
          ) : messages.length === 0 && !isThinking ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mb-4">
                <Brain size={24} className="text-primary-500" />
              </div>
              <h3 className="font-bold text-slate-700 mb-2">Ask anything about this document</h3>
              <div className="flex flex-wrap gap-2 mt-4 justify-center max-w-md">
                {['What is the main topic?', 'Summarize the key points', 'What are the conclusions?'].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-primary-50 hover:text-primary-700 text-slate-600 rounded-lg text-xs font-medium transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <ChatMessage key={msg.id} msg={msg} />
              ))}
              {isThinking && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input area */}
        <div className="p-4 border-t border-slate-100 flex-shrink-0">
          <div className="flex gap-3 items-end">
            <textarea
              ref={textareaRef}
              className="flex-1 resize-none input min-h-[44px] max-h-32 text-sm py-2.5"
              placeholder={selectedDocId ? 'Ask anything about this document…' : 'Select a document first…'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={!selectedDocId || isThinking}
            />
            <motion.button
              onClick={handleSend}
              disabled={!input.trim() || !selectedDocId || isThinking}
              className="w-11 h-11 bg-primary-600 text-white rounded-xl flex items-center justify-center hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex-shrink-0"
              whileTap={{ scale: 0.95 }}
            >
              <Send size={18} />
            </motion.button>
          </div>
          <p className="text-xs text-slate-400 mt-2 text-center">
            Answers are grounded in your document. Press Enter to send, Shift+Enter for new line.
          </p>
        </div>
      </div>
    </div>
  )
}
