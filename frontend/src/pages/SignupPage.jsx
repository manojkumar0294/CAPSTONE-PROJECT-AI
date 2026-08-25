import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, Mail, Lock, Eye, EyeOff, User, ArrowRight, AlertCircle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { authAPI } from '../services/api'
import { DEMO_USER } from '../services/mockData'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export default function SignupPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm_password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const validate = () => {
    const errs = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!form.email) errs.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email'
    if (!form.password) errs.password = 'Password is required'
    else if (form.password.length < 8) errs.password = 'Password must be at least 8 characters'
    if (!form.confirm_password) errs.confirm_password = 'Please confirm your password'
    else if (form.password !== form.confirm_password) errs.confirm_password = 'Passwords do not match'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      if (isDemoMode) {
        await new Promise((r) => setTimeout(r, 800))
        login('demo-token', { ...DEMO_USER, name: form.name, email: form.email })
        toast.success('Account created! Welcome to DocuMind AI')
        navigate('/dashboard')
      } else {
        const res = await authAPI.register(form)
        login(res.data.access_token, res.data.user)
        toast.success(`Welcome, ${res.data.user.name}! Your account is ready.`)
        navigate('/dashboard')
      }
    } catch (err) {
      const msg = err?.response?.data?.detail || 'Registration failed. Please try again.'
      toast.error(msg)
      setErrors({ general: msg })
    } finally {
      setLoading(false)
    }
  }

  const strength = form.password.length >= 12 ? 'strong' : form.password.length >= 8 ? 'medium' : 'weak'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50 flex items-center justify-center p-4">
      <div className="absolute top-0 left-0 w-80 h-80 bg-primary-200/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-200/20 rounded-full blur-3xl" />

      <motion.div
        className="relative w-full max-w-md"
        initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-3">
            <div className="w-14 h-14 bg-gradient-to-br from-primary-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-glow">
              <Brain size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Create Account</h1>
              <p className="text-slate-500 text-sm">Join DocuMind AI today</p>
            </div>
          </Link>
        </div>

        <div className="card p-8">
          {errors.general && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex gap-2 text-sm text-red-700">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              {errors.general}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Full Name"
              id="signup-name"
              type="text"
              placeholder="Alex Johnson"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
              icon={<User size={16} />}
              required
            />
            <Input
              label="Email Address"
              id="signup-email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              error={errors.email}
              icon={<Mail size={16} />}
              required
            />
            <div>
              <Input
                label="Password"
                id="signup-password"
                type={showPass ? 'text' : 'password'}
                placeholder="Min 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                error={errors.password}
                icon={<Lock size={16} />}
                iconRight={
                  <button type="button" onClick={() => setShowPass(!showPass)} className="hover:text-primary-600 transition-colors">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                }
                required
              />
              {form.password && (
                <div className="mt-2 flex gap-1">
                  {['weak', 'medium', 'strong'].map((level) => (
                    <div
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        (level === 'weak' && ['weak','medium','strong'].includes(strength)) ||
                        (level === 'medium' && ['medium','strong'].includes(strength)) ||
                        (level === 'strong' && strength === 'strong')
                          ? level === 'weak' ? 'bg-red-400'
                          : level === 'medium' ? 'bg-amber-400'
                          : 'bg-emerald-500'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
            <Input
              label="Confirm Password"
              id="signup-confirm"
              type="password"
              placeholder="Repeat your password"
              value={form.confirm_password}
              onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
              error={errors.confirm_password}
              icon={<Lock size={16} />}
              required
            />

            <Button type="submit" className="w-full" size="lg" loading={loading} iconRight={<ArrowRight size={18} />}>
              Create Account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign In</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
