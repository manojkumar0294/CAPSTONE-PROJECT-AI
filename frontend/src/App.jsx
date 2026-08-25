import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardLayout from './components/layout/DashboardLayout'
import { DocumentsProvider } from './contexts/DocumentsContext'
import DashboardHome from './pages/dashboard/DashboardHome'
import UploadPage from './pages/dashboard/UploadPage'
import DocumentsPage from './pages/dashboard/DocumentsPage'
import ChatPage from './pages/dashboard/ChatPage'
import SummarizerPage from './pages/dashboard/SummarizerPage'
import QuizPage from './pages/dashboard/QuizPage'
import HistoryPage from './pages/dashboard/HistoryPage'
import SettingsPage from './pages/dashboard/SettingsPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm font-medium">Loading…</p>
      </div>
    </div>
  )
  return user ? children : <Navigate to="/login" replace />
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return user ? <Navigate to="/dashboard" replace /> : children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DocumentsProvider>
              <DashboardLayout />
            </DocumentsProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHome />} />
        <Route path="upload" element={<UploadPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="chat" element={<ChatPage />} />
        <Route path="chat/:documentId" element={<ChatPage />} />
        <Route path="summarize" element={<SummarizerPage />} />
        <Route path="summarize/:documentId" element={<SummarizerPage />} />
        <Route path="quiz" element={<QuizPage />} />
        <Route path="quiz/:documentId" element={<QuizPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
