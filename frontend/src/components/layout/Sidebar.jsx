import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, LayoutDashboard, FileText, MessageCircle, Wand2, Brain as QuizIcon, History, Settings, LogOut, Upload, ChevronRight, Menu, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { path: '/dashboard/documents', icon: FileText, label: 'My Documents' },
  { path: '/dashboard/upload', icon: Upload, label: 'Upload PDF' },
  { path: '/dashboard/chat', icon: MessageCircle, label: 'AI Chat' },
  { path: '/dashboard/summarize', icon: Wand2, label: 'Summarizer' },
  { path: '/dashboard/quiz', icon: QuizIcon, label: 'Quiz Generator' },
  { path: '/dashboard/history', icon: History, label: 'History' },
  { path: '/dashboard/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar({ currentPath, mobile, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const isActive = (item) => {
    if (item.exact) return currentPath === item.path
    return currentPath.startsWith(item.path)
  }

  const initial = user?.name?.[0]?.toUpperCase() || 'U'

  return (
    <aside className={`flex flex-col h-full bg-white border-r border-slate-100 ${mobile ? 'w-72' : 'w-64'}`}>
      {/* Logo */}
      <div className="flex items-center justify-between p-5 border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-sm">
            <Brain size={19} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-slate-900 text-sm leading-none">DocuMind AI</p>
            <p className="text-xs text-slate-400 mt-0.5">Document Platform</p>
          </div>
        </Link>
        {mobile && (
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item)
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={mobile ? onClose : undefined}
              className={`nav-item ${active ? 'nav-item-active' : ''}`}
            >
              <Icon size={18} className={active ? 'text-primary-600' : 'text-slate-400'} />
              {item.label}
              {active && (
                <ChevronRight size={14} className="ml-auto text-primary-500" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-slate-100 space-y-2">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-50">
          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 text-sm font-medium transition-colors"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}
