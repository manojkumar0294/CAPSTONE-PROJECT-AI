import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Brain, MessageCircle, FileText, Search, ChevronRight,
  Upload, Cpu, Database, Sparkles, ArrowRight, Github,
  Zap, Shield, Globe, CheckCircle
} from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import Button from '../components/ui/Button'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: [0.21, 0.47, 0.32, 0.98] }
  })
}

const features = [
  {
    icon: MessageCircle, title: 'AI Document Chat',
    desc: 'Ask natural-language questions and get answers grounded in your uploaded documents.',
    color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50',
  },
  {
    icon: FileText, title: 'Smart Summaries',
    desc: 'Generate concise summaries from lengthy PDF documents within seconds.',
    color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50',
  },
  {
    icon: Brain, title: 'AI Quiz Generator',
    desc: 'Automatically generate multiple-choice questions from your document for effective learning.',
    color: 'from-purple-500 to-violet-600', bg: 'bg-purple-50',
  },
  {
    icon: Search, title: 'Semantic Search',
    desc: 'Find relevant information based on meaning instead of exact keyword matching.',
    color: 'from-amber-500 to-orange-600', bg: 'bg-amber-50',
  },
]

const steps = [
  { n: '01', icon: Upload, title: 'Upload PDF', desc: 'Upload any PDF document to the platform securely.' },
  { n: '02', icon: Cpu, title: 'Process Document', desc: 'Backend extracts and cleans text, then splits into chunks.' },
  { n: '03', icon: Brain, title: 'Create Embeddings', desc: 'HuggingFace converts chunks into vector representations.' },
  { n: '04', icon: Database, title: 'FAISS Index', desc: 'Vectors are stored in FAISS for lightning-fast retrieval.' },
  { n: '05', icon: Sparkles, title: 'Generate Answer', desc: 'Groq LLaMA uses retrieved context to generate grounded answers.' },
]

const ragFlow = [
  { label: 'User Question', icon: MessageCircle },
  { label: 'FAISS Semantic Search', icon: Database },
  { label: 'Relevant Chunks Retrieved', icon: FileText },
  { label: 'Context + Question', icon: Brain },
  { label: 'LLaMA via Groq', icon: Sparkles },
  { label: 'Grounded Answer', icon: CheckCircle },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 gradient-hero bg-mesh overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-200/30 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div>
            <motion.div
              className="inline-flex items-center gap-2 bg-primary-50 border border-primary-100 text-primary-700 rounded-full px-4 py-1.5 text-sm font-semibold mb-6"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            >
              <Sparkles size={14} />
              RAG-Powered PDF Intelligence
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 leading-tight text-balance"
              variants={fadeUp} initial="hidden" animate="visible" custom={1}
            >
              Turn Your PDFs Into an{' '}
              <span className="gradient-text">Intelligent AI</span>
              {' '}Assistant
            </motion.h1>

            <motion.p
              className="mt-6 text-lg text-slate-500 leading-relaxed max-w-lg"
              variants={fadeUp} initial="hidden" animate="visible" custom={2}
            >
              Upload any PDF, ask questions, generate summaries, and create quizzes using powerful RAG-based AI. Context-aware answers, every time.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-wrap gap-3"
              variants={fadeUp} initial="hidden" animate="visible" custom={3}
            >
              <Link to="/signup">
                <Button size="lg" iconRight={<ArrowRight size={18} />}>
                  Start Analyzing
                </Button>
              </Link>
              <a href="#features">
                <Button variant="secondary" size="lg">
                  Explore Features
                </Button>
              </a>
            </motion.div>

            <motion.div
              className="mt-10 flex flex-wrap items-center gap-4"
              variants={fadeUp} initial="hidden" animate="visible" custom={4}
            >
              {['RAG-Powered', 'Fast', 'Context-Aware', 'Intelligent'].map((tag) => (
                <span key={tag} className="flex items-center gap-1.5 text-sm text-slate-500 font-medium">
                  <span className="w-1.5 h-1.5 bg-primary-500 rounded-full" />
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right - Animated illustration */}
          <motion.div
            className="hidden lg:block"
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
          >
            <div className="relative">
              <motion.div
                animate={{ y: [-10, 10, -10] }}
                transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
              >
                {/* Main card */}
                <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 p-8 relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center">
                      <Brain size={20} className="text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">DocuMind AI</p>
                      <p className="text-xs text-slate-400">Analyzing your document…</p>
                    </div>
                    <div className="ml-auto flex gap-1">
                      <span className="w-2 h-2 bg-red-400 rounded-full" />
                      <span className="w-2 h-2 bg-amber-400 rounded-full" />
                      <span className="w-2 h-2 bg-emerald-400 rounded-full" />
                    </div>
                  </div>

                  {/* Chat preview */}
                  <div className="space-y-3">
                    <div className="flex justify-end">
                      <div className="bg-primary-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm max-w-[80%]">
                        What are the main benefits of machine learning?
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Brain size={13} className="text-white" />
                      </div>
                      <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm text-slate-700 max-w-[85%] leading-relaxed">
                        Based on the document, ML provides <strong>automation</strong>, <strong>pattern recognition</strong>, and <strong>predictive analytics</strong>...
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl text-xs text-slate-500 border border-slate-100">
                      <FileText size={12} className="text-primary-500" />
                      Sources: Page 4, Page 7, Page 12
                    </div>
                  </div>

                  {/* Processing steps */}
                  <div className="mt-5 pt-5 border-t border-slate-100 grid grid-cols-3 gap-3">
                    {['FAISS Search', 'Context', 'LLaMA'].map((step, i) => (
                      <div key={step} className="text-center">
                        <div className="w-6 h-6 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-1">
                          <span className="text-primary-700 text-xs font-bold">{i + 1}</span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating stats */}
                <motion.div
                  className="absolute -right-8 top-8 bg-white rounded-2xl shadow-lg border border-slate-100 px-4 py-3"
                  animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                >
                  <p className="text-xs text-slate-500 font-medium">Processing Speed</p>
                  <p className="text-xl font-black text-primary-600">~2.4s</p>
                </motion.div>

                <motion.div
                  className="absolute -left-8 bottom-8 bg-white rounded-2xl shadow-lg border border-slate-100 px-4 py-3"
                  animate={{ x: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
                >
                  <p className="text-xs text-slate-500 font-medium">Accuracy</p>
                  <p className="text-xl font-black text-emerald-600">98.6%</p>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────── */}
      <section id="features" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.6 }}
          >
            <span className="badge bg-primary-100 text-primary-700 mb-3">Core Features</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
              Everything you need to understand your documents
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              A complete AI toolkit for PDF intelligence — ask, summarize, quiz, and search.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <motion.div
                  key={f.title}
                  className="card-hover p-6"
                  initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                  whileHover={{ y: -6 }}
                >
                  <div className={`w-12 h-12 ${f.bg} rounded-2xl flex items-center justify-center mb-4`}>
                    <div className={`w-7 h-7 bg-gradient-to-br ${f.color} rounded-lg flex items-center justify-center`}>
                      <Icon size={15} className="text-white" />
                    </div>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge bg-indigo-100 text-indigo-700 mb-3">How It Works</span>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4">
              From PDF to AI Answer in 5 steps
            </h2>
          </motion.div>

          {/* Steps */}
          <div className="relative">
            {/* Connector line (desktop) */}
            <div className="hidden lg:block absolute top-16 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-primary-200 via-indigo-300 to-primary-200" />

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8">
              {steps.map((step, i) => {
                const Icon = step.icon
                return (
                  <motion.div
                    key={step.n}
                    className="flex flex-col items-center text-center"
                    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                  >
                    <div className="relative mb-4">
                      <div className="w-14 h-14 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-glow">
                        <Icon size={24} className="text-white" />
                      </div>
                      <span className="absolute -top-2 -right-2 w-6 h-6 bg-white border-2 border-primary-300 rounded-full flex items-center justify-center text-xs font-black text-primary-600">
                        {i + 1}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 mb-1.5 text-sm">{step.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── RAG Explanation ──────────────────────────────────── */}
      <section id="rag" className="py-24 bg-gradient-to-br from-slate-900 via-primary-950 to-indigo-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="badge bg-primary-900 text-primary-300 border border-primary-800 mb-3">RAG Technology</span>
            <h2 className="text-3xl sm:text-4xl font-black mb-4">
              Powered by{' '}
              <span className="gradient-text-dark">Retrieval-Augmented Generation</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-lg">
              RAG combines the power of semantic search with large language models — giving you answers grounded in your actual documents, not hallucinations.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Flow diagram */}
            <motion.div
              className="space-y-2"
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              {ragFlow.map((item, i) => {
                const Icon = item.icon
                const isLast = i === ragFlow.length - 1
                return (
                  <div key={item.label}>
                    <div className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                      isLast ? 'bg-emerald-900/40 border-emerald-700/50' : 'bg-white/5 border-white/10'
                    }`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        isLast ? 'bg-emerald-600' : 'bg-primary-700'
                      }`}>
                        <Icon size={18} className="text-white" />
                      </div>
                      <span className={`font-semibold text-sm ${isLast ? 'text-emerald-300' : 'text-slate-200'}`}>
                        {item.label}
                      </span>
                    </div>
                    {!isLast && (
                      <div className="flex justify-center py-1">
                        <div className="w-0.5 h-4 bg-primary-700" />
                      </div>
                    )}
                  </div>
                )
              })}
            </motion.div>

            {/* RAG explanation cards */}
            <motion.div
              className="space-y-6"
              initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              {[
                {
                  letter: 'R', color: 'from-blue-500 to-cyan-500',
                  title: 'Retrieval',
                  desc: 'Your question is converted into a vector embedding, then FAISS searches thousands of document chunks in milliseconds to find the most semantically similar content.',
                },
                {
                  letter: 'A', color: 'from-purple-500 to-violet-500',
                  title: 'Augmentation',
                  desc: 'The retrieved document chunks are combined with your question into a rich prompt. The AI is given precise context so it can answer accurately.',
                },
                {
                  letter: 'G', color: 'from-emerald-500 to-teal-500',
                  title: 'Generation',
                  desc: 'Groq\'s LLaMA model processes the augmented prompt and generates a grounded, coherent answer — citing only information present in your document.',
                },
              ].map((item) => (
                <div key={item.letter} className="flex gap-4">
                  <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center text-white font-black text-base flex-shrink-0`}>
                    {item.letter}
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-flex w-16 h-16 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-2xl items-center justify-center mb-6 shadow-glow">
              <Brain size={32} className="text-white" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-4 text-balance">
              Ready to make your PDFs intelligent?
            </h2>
            <p className="text-lg text-slate-500 mb-8">
              Start for free. Upload your first PDF and experience AI-powered document intelligence.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/signup">
                <Button size="lg" iconRight={<ArrowRight size={18} />}>
                  Get Started Free
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">Sign In</Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Brain size={19} className="text-white" />
                </div>
                <span className="font-bold text-white text-base">DocuMind AI</span>
              </div>
              <p className="text-sm leading-relaxed">
                Transform your documents into knowledge. Your Documents. Your Knowledge. Powered by AI.
              </p>
            </div>

            {[
              { title: 'Product', links: ['Features', 'How It Works', 'Pricing', 'Changelog'] },
              { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Security'] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-white font-semibold mb-4 text-sm">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm hover:text-white transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm">© 2026 DocuMind AI. All rights reserved.</p>
            <div className="flex items-center gap-2 text-sm">
              <Zap size={14} className="text-primary-500" />
              Built with RAG • FastAPI • React • HuggingFace
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
