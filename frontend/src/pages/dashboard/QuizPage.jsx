import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, FileText, ChevronDown, Trophy, RotateCcw, CheckCircle, XCircle } from 'lucide-react'
import { quizAPI } from '../../services/api'
import { useDocuments } from '../../hooks/useDocuments'
import { DEMO_QUIZ } from '../../services/mockData'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export default function QuizPage() {
  const { documentId } = useParams()
  const { documents } = useDocuments()
  const [selectedDocId, setSelectedDocId] = useState(documentId ? parseInt(documentId) : null)
  const [numQuestions, setNumQuestions] = useState(5)
  const [difficulty, setDifficulty] = useState('medium')
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState({})
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [answered, setAnswered] = useState(false)

  const readyDocs = documents.filter((d) => d.status === 'ready')

  useEffect(() => {
    if (documentId) setSelectedDocId(parseInt(documentId))
  }, [documentId])

  const handleGenerate = async () => {
    if (!selectedDocId) { toast.error('Please select a document first.'); return }
    setLoading(true)
    try {
      let qs
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 2000))
        qs = DEMO_QUIZ.slice(0, numQuestions)
      } else {
        const res = await quizAPI.generate({ document_id: selectedDocId, num_questions: numQuestions, difficulty })
        qs = res.data.questions
      }
      setQuestions(qs)
      setCurrentQ(0)
      setAnswers({})
      setSelectedAnswer(null)
      setAnswered(false)
      setShowResult(false)
      setQuizStarted(true)
      toast.success(`${qs.length} questions generated!`)
    } catch (err) {
      toast.error(err?.response?.data?.detail || 'Failed to generate quiz.')
    } finally {
      setLoading(false)
    }
  }

  const handleSelectAnswer = (key) => {
    if (answered) return
    setSelectedAnswer(key)
    setAnswered(true)
    setAnswers((prev) => ({ ...prev, [currentQ]: key }))
  }

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1)
      setSelectedAnswer(answers[currentQ + 1] || null)
      setAnswered(!!answers[currentQ + 1])
    } else {
      setShowResult(true)
    }
  }

  const handleReset = () => {
    setQuizStarted(false)
    setQuestions([])
    setAnswers({})
    setCurrentQ(0)
    setShowResult(false)
    setSelectedAnswer(null)
    setAnswered(false)
  }

  const score = Object.entries(answers).filter(([qi, ans]) => ans === questions[qi]?.correct_answer).length
  const currentQuestion = questions[currentQ]

  // Config screen
  if (!quizStarted) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-black text-slate-900">AI Quiz Generator</h1>
          <p className="text-slate-500 mt-1">Generate interactive multiple-choice quizzes from your documents.</p>
        </div>

        <div className="card p-6 space-y-6">
          {/* Document */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-2 block">Select Document</label>
            <div className="relative">
              <FileText size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <select
                className="input pl-9 appearance-none"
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
          </div>

          {/* Number of questions */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-3 block">Number of Questions</label>
            <div className="flex gap-3">
              {[5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  onClick={() => setNumQuestions(n)}
                  className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                    numQuestions === n ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-slate-200 text-slate-600 hover:border-primary-300'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-3 block">Difficulty Level</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { key: 'easy', label: 'Easy', color: 'emerald' },
                { key: 'medium', label: 'Medium', color: 'amber' },
                { key: 'hard', label: 'Hard', color: 'red' },
              ].map((d) => (
                <button
                  key={d.key}
                  onClick={() => setDifficulty(d.key)}
                  className={`py-2.5 rounded-xl border-2 text-sm font-semibold capitalize transition-all ${
                    difficulty === d.key
                      ? `border-${d.color}-500 bg-${d.color}-50 text-${d.color}-700`
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            loading={loading}
            disabled={!selectedDocId}
            size="lg"
            icon={<Brain size={18} />}
            className="w-full"
          >
            {loading ? 'Generating Quiz…' : 'Generate Quiz'}
          </Button>
        </div>
      </div>
    )
  }

  // Results screen
  if (showResult) {
    const pct = Math.round((score / questions.length) * 100)
    return (
      <div className="max-w-2xl">
        <motion.div className="card p-8 text-center" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg">
            <Trophy size={36} className="text-white" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-2">Quiz Complete!</h2>
          <p className="text-slate-500 mb-8">Here are your results</p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-emerald-50 rounded-2xl p-4">
              <p className="text-3xl font-black text-emerald-600">{score}</p>
              <p className="text-xs text-emerald-700 font-semibold mt-1">Correct</p>
            </div>
            <div className="bg-red-50 rounded-2xl p-4">
              <p className="text-3xl font-black text-red-500">{questions.length - score}</p>
              <p className="text-xs text-red-600 font-semibold mt-1">Incorrect</p>
            </div>
            <div className={`rounded-2xl p-4 ${pct >= 70 ? 'bg-primary-50' : 'bg-amber-50'}`}>
              <p className={`text-3xl font-black ${pct >= 70 ? 'text-primary-600' : 'text-amber-600'}`}>{pct}%</p>
              <p className={`text-xs font-semibold mt-1 ${pct >= 70 ? 'text-primary-700' : 'text-amber-700'}`}>Score</p>
            </div>
          </div>

          {/* Answer review */}
          <div className="text-left space-y-3 mb-8 max-h-60 overflow-y-auto">
            {questions.map((q, i) => {
              const userAns = answers[i]
              const correct = userAns === q.correct_answer
              return (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-xl text-sm ${correct ? 'bg-emerald-50' : 'bg-red-50'}`}>
                  {correct ? <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" /> : <XCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />}
                  <div>
                    <p className="font-medium text-slate-800 text-xs">{q.question}</p>
                    {!correct && (
                      <p className="text-xs text-emerald-700 mt-0.5">Correct: {q.correct_answer}. {q.options.find((o) => o.key === q.correct_answer)?.text}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          <div className="flex gap-3 justify-center">
            <Button onClick={handleReset} icon={<RotateCcw size={16} />} variant="secondary">
              Try Again
            </Button>
            <Button onClick={handleGenerate} icon={<Brain size={16} />} loading={loading}>
              New Quiz
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  // Quiz screen
  const progress = ((currentQ + 1) / questions.length) * 100
  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900">Quiz</h1>
        <span className="text-sm text-slate-500 font-medium">
          Question {currentQ + 1} of {questions.length}
        </span>
      </div>

      {/* Progress */}
      <div className="w-full bg-slate-100 rounded-full h-2">
        <motion.div
          className="bg-gradient-to-r from-primary-600 to-indigo-600 h-2 rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          className="card p-6 space-y-5"
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex items-start gap-3">
            <span className="w-7 h-7 bg-primary-100 text-primary-700 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0">
              {currentQ + 1}
            </span>
            <p className="font-bold text-slate-900 leading-relaxed">{currentQuestion?.question}</p>
          </div>

          <div className="space-y-2.5">
            {currentQuestion?.options.map((option) => {
              const isSelected = selectedAnswer === option.key
              const isCorrect = option.key === currentQuestion.correct_answer
              const showCorrect = answered && isCorrect
              const showWrong = answered && isSelected && !isCorrect

              return (
                <motion.button
                  key={option.key}
                  onClick={() => handleSelectAnswer(option.key)}
                  disabled={answered}
                  className={`w-full text-left flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
                    showCorrect ? 'border-emerald-500 bg-emerald-50' :
                    showWrong ? 'border-red-400 bg-red-50' :
                    isSelected ? 'border-primary-500 bg-primary-50' :
                    'border-slate-200 hover:border-primary-300 hover:bg-primary-50/50'
                  } ${answered ? 'cursor-default' : 'cursor-pointer'}`}
                  whileHover={!answered ? { scale: 1.01 } : {}}
                >
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    showCorrect ? 'bg-emerald-500 text-white' :
                    showWrong ? 'bg-red-400 text-white' :
                    isSelected ? 'bg-primary-600 text-white' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {option.key}
                  </span>
                  <span className={`text-sm font-medium flex-1 ${
                    showCorrect ? 'text-emerald-800' : showWrong ? 'text-red-800' : 'text-slate-700'
                  }`}>
                    {option.text}
                  </span>
                  {showCorrect && <CheckCircle size={16} className="text-emerald-500 flex-shrink-0" />}
                  {showWrong && <XCircle size={16} className="text-red-400 flex-shrink-0" />}
                </motion.button>
              )
            })}
          </div>

          {answered && currentQuestion?.explanation && (
            <motion.div
              className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-sm text-blue-800"
              initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
            >
              <strong>Explanation:</strong> {currentQuestion.explanation}
            </motion.div>
          )}

          {answered && (
            <Button onClick={handleNext} className="w-full" size="md">
              {currentQ < questions.length - 1 ? 'Next Question →' : 'See Results'}
            </Button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
