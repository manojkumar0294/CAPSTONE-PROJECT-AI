import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, User, Lock, Eye, EyeOff, Save, Zap, Info } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import toast from 'react-hot-toast'

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true'

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', email: user?.email || '' })
  const [passForm, setPassForm] = useState({ current: '', next: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!profileForm.name.trim()) { toast.error('Name is required'); return }
    setSaving(true)
    try {
      await new Promise((r) => setTimeout(r, 800))
      updateUser({ name: profileForm.name })
      toast.success('Profile updated')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your account preferences.</p>
      </div>

      {/* Profile */}
      <div className="card p-6">
        <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
          <User size={18} className="text-primary-600" /> Profile
        </h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-black">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-slate-900">{user?.name}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
            </div>
          </div>
          <Input
            label="Full Name"
            id="settings-name"
            value={profileForm.name}
            onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
            icon={<User size={15} />}
          />
          <Input
            label="Email"
            id="settings-email"
            type="email"
            value={profileForm.email}
            disabled
            icon={<User size={15} />}
            helperText="Email cannot be changed."
          />
          <Button type="submit" loading={saving} icon={<Save size={15} />} size="md">
            Save Changes
          </Button>
        </form>
      </div>

      {/* Change Password */}
      <div className="card p-6">
        <h2 className="font-bold text-slate-900 mb-5 flex items-center gap-2">
          <Lock size={18} className="text-primary-600" /> Change Password
        </h2>
        <form onSubmit={(e) => { e.preventDefault(); toast.success('Password changed') }} className="space-y-4">
          <Input
            label="Current Password"
            id="current-pass"
            type={showPass ? 'text' : 'password'}
            value={passForm.current}
            onChange={(e) => setPassForm({ ...passForm, current: e.target.value })}
            icon={<Lock size={15} />}
          />
          <Input
            label="New Password"
            id="new-pass"
            type={showPass ? 'text' : 'password'}
            value={passForm.next}
            onChange={(e) => setPassForm({ ...passForm, next: e.target.value })}
            icon={<Lock size={15} />}
          />
          <Input
            label="Confirm New Password"
            id="confirm-pass"
            type={showPass ? 'text' : 'password'}
            value={passForm.confirm}
            onChange={(e) => setPassForm({ ...passForm, confirm: e.target.value })}
            icon={<Lock size={15} />}
            iconRight={
              <button type="button" onClick={() => setShowPass(!showPass)}>
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            }
          />
          <Button type="submit" variant="secondary" icon={<Lock size={15} />} size="md">
            Update Password
          </Button>
        </form>
      </div>

      {/* API Mode */}
      <div className="card p-6">
        <h2 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Zap size={18} className="text-amber-500" /> API Configuration
        </h2>
        <div className={`flex items-center gap-3 p-4 rounded-xl ${isDemoMode ? 'bg-amber-50 border border-amber-200' : 'bg-emerald-50 border border-emerald-200'}`}>
          <Info size={18} className={isDemoMode ? 'text-amber-600' : 'text-emerald-600'} />
          <div>
            <p className={`font-semibold text-sm ${isDemoMode ? 'text-amber-800' : 'text-emerald-800'}`}>
              {isDemoMode ? 'Demo Mode Active' : 'Live API Mode'}
            </p>
            <p className={`text-xs mt-0.5 ${isDemoMode ? 'text-amber-700' : 'text-emerald-700'}`}>
              {isDemoMode
                ? 'Using mock data. Set VITE_DEMO_MODE=false and configure API keys to enable live mode.'
                : 'Connected to live backend APIs.'}
            </p>
          </div>
        </div>
        <div className="mt-4 text-xs text-slate-400 space-y-1">
          <p>To switch modes, update the <code className="bg-slate-100 px-1 rounded">VITE_DEMO_MODE</code> variable in <code className="bg-slate-100 px-1 rounded">frontend/.env</code></p>
        </div>
      </div>
    </div>
  )
}
