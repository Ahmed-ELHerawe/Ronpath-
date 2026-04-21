import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { motion } from 'framer-motion'
import { Settings, Palette, Bell, Shield, Trash2, Check } from 'lucide-react'
import { useState } from 'react'
import { applyTheme } from '@/lib/utils'
import toast from 'react-hot-toast'

const THEME_PRESETS = [
  { accent: '#f97316', bg: '#080808', name: 'Inferno' },
  { accent: '#0ea5e9', bg: '#040f1a', name: 'Ocean' },
  { accent: '#a855f7', bg: '#0d0a14', name: 'Volt' },
  { accent: '#10b981', bg: '#040f0a', name: 'Forest' },
  { accent: '#ef4444', bg: '#140808', name: 'Crimson' },
  { accent: '#f59e0b', bg: '#100e03', name: 'Gold' },
  { accent: '#ec4899', bg: '#140010', name: 'Neon' },
  { accent: '#6366f1', bg: '#080814', name: 'Galaxy' },
]

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore()
  const accent = user?.themeColor || '#f97316'
  const [customAccent, setCustomAccent] = useState(user?.themeColor || '#f97316')
  const [customBg, setCustomBg] = useState(user?.themeBg || '#080808')
  const [notifications, setNotifications] = useState({
    workoutReminders: true,
    progressAlerts: true,
    coachMessages: true,
  })

  const applyPreset = (a: string, bg: string) => {
    updateUser({ themeColor: a, themeBg: bg })
    applyTheme(a, bg)
    toast.success('Theme updated!')
  }

  const applyCustom = () => {
    updateUser({ themeColor: customAccent, themeBg: customBg })
    applyTheme(customAccent, customBg)
    toast.success('Custom theme applied!')
  }

  return (
    <Layout>
      <div className="p-6 max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl tracking-wide text-white">SETTINGS</h1>
          <p className="text-gray-500 text-sm mt-1">Customize your IronPath experience</p>
        </motion.div>

        {/* Theme */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="card p-6">
          <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
            <Palette size={18} style={{ color: accent }} /> Theme & Colors
          </h2>

          <div className="grid grid-cols-4 gap-3 mb-5">
            {THEME_PRESETS.map(t => (
              <button key={t.name} onClick={() => applyPreset(t.accent, t.bg)}
                className="relative aspect-square rounded-xl border-2 overflow-hidden transition-all hover:scale-105"
                style={{ borderColor: user?.themeColor === t.accent ? t.accent : 'transparent' }}>
                <div className="absolute inset-0" style={{ backgroundColor: t.bg }} />
                <div className="absolute inset-0 flex flex-col items-center justify-end pb-1.5">
                  <div className="w-6 h-6 rounded-full mb-1" style={{ background: t.accent }} />
                  <p className="text-white text-xs">{t.name}</p>
                </div>
                {user?.themeColor === t.accent && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: t.accent }}>
                    <Check size={10} className="text-white" />
                  </div>
                )}
              </button>
            ))}
          </div>

          <div className="border-t border-dark-border pt-4 space-y-3">
            <p className="text-gray-400 text-sm font-medium">Custom Colors</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label text-xs">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={customAccent} onChange={e => setCustomAccent(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-dark-800 border border-dark-border p-1" />
                  <span className="text-gray-400 text-sm font-mono">{customAccent}</span>
                </div>
              </div>
              <div>
                <label className="label text-xs">Background Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={customBg} onChange={e => setCustomBg(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-dark-800 border border-dark-border p-1" />
                  <span className="text-gray-400 text-sm font-mono">{customBg}</span>
                </div>
              </div>
            </div>
            <button onClick={applyCustom} className="btn-secondary text-sm w-full">
              Apply Custom Theme
            </button>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="card p-6">
          <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
            <Bell size={18} style={{ color: accent }} /> Notifications
          </h2>
          <div className="space-y-4">
            {Object.entries(notifications).map(([key, val]) => (
              <div key={key} className="flex items-center justify-between">
                <div>
                  <p className="text-white text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                  <p className="text-gray-500 text-xs">Receive alerts for {key.replace(/([A-Z])/g, ' $1').toLowerCase()}</p>
                </div>
                <button
                  onClick={() => setNotifications(n => ({ ...n, [key]: !val }))}
                  className={`w-12 h-6 rounded-full transition-all duration-300 relative ${val ? '' : 'bg-dark-border'}`}
                  style={val ? { background: accent } : {}}>
                  <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all duration-300 ${val ? 'left-6' : 'left-0.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Account */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card p-6">
          <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
            <Shield size={18} style={{ color: accent }} /> Account
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-dark-800 rounded-xl">
              <div>
                <p className="text-white text-sm">Email</p>
                <p className="text-gray-500 text-xs">{user?.email}</p>
              </div>
              <span className="badge-iron text-xs">Verified</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-dark-800 rounded-xl">
              <div>
                <p className="text-white text-sm">Plan</p>
                <p className="text-gray-500 text-xs capitalize">{user?.subscription || 'free'}</p>
              </div>
              <button onClick={() => toast('Upgrade coming soon! 🚀')}
                className="text-xs px-3 py-1.5 rounded-lg text-white" style={{ background: accent }}>
                Upgrade
              </button>
            </div>
            <button onClick={() => toast('Export feature coming soon!')}
              className="w-full btn-secondary text-sm flex items-center gap-2 justify-center">
              Export My Data
            </button>
            <button onClick={() => toast.error('This would delete your account in production')}
              className="w-full py-2.5 rounded-xl text-sm text-red-400 bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-colors flex items-center gap-2 justify-center">
              <Trash2 size={14} /> Delete Account
            </button>
          </div>
        </motion.div>
      </div>
    </Layout>
  )
}
