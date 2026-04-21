// CoachDashboardPage.tsx
import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { motion } from 'framer-motion'
import { Shield, Users, Dumbbell, MessageCircle, TrendingUp, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

const MOCK_CLIENTS = [
  { id: '1', name: 'Karim Ahmed', goal: 'Build Muscle', progress: 75, lastWorkout: '2 days ago', weight: 78 },
  { id: '2', name: 'Nora Salem', goal: 'Lose Fat', progress: 60, lastWorkout: 'Today', weight: 65 },
  { id: '3', name: 'Youssef Ali', goal: 'Endurance', progress: 88, lastWorkout: 'Yesterday', weight: 82 },
]

export default function CoachDashboardPage() {
  const { user } = useAuthStore()
  const accent = user?.themeColor || '#f97316'

  if (user?.role !== 'coach') {
    return (
      <Layout>
        <div className="p-6 max-w-2xl mx-auto">
          <div className="card p-12 text-center">
            <Shield size={48} className="mx-auto mb-4 text-gray-600" />
            <h2 className="text-white text-xl font-semibold mb-2">Coach Access Only</h2>
            <p className="text-gray-500">This area is for certified coaches only.</p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl tracking-wide text-white">COACH DASHBOARD</h1>
            <p className="text-gray-500 text-sm mt-1">Manage your clients and programs</p>
          </div>
          <button onClick={() => toast('Invite feature coming soon!')}
            className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> Invite Client
          </button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active Clients', value: MOCK_CLIENTS.length, icon: Users, color: accent },
            { label: 'Programs Sent', value: 8, icon: Dumbbell, color: '#0ea5e9' },
            { label: 'Messages', value: 24, icon: MessageCircle, color: '#10b981' },
            { label: 'Avg Progress', value: '74%', icon: TrendingUp, color: '#a855f7' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }} className="stat-card">
              <div className="flex items-center justify-between">
                <p className="stat-label">{s.label}</p>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Clients */}
        <div className="card p-6">
          <h2 className="text-white font-semibold mb-5">Your Clients</h2>
          <div className="space-y-4">
            {MOCK_CLIENTS.map(client => (
              <div key={client.id} className="p-4 bg-dark-800 rounded-xl">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0"
                    style={{ background: accent }}>
                    {client.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-white font-medium">{client.name}</p>
                      <span className="text-gray-500 text-xs">{client.lastWorkout}</span>
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="badge-fire text-xs">{client.goal}</span>
                      <span className="text-gray-500 text-xs">{client.weight}kg</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-dark-border rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${client.progress}%`, background: accent }} />
                      </div>
                      <span className="text-xs font-mono" style={{ color: accent }}>{client.progress}%</span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-2">
                    <button onClick={() => toast(`Sending program to ${client.name}`)}
                      className="p-2 rounded-lg bg-dark-border hover:bg-dark-card transition-colors">
                      <Dumbbell size={14} className="text-gray-400" />
                    </button>
                    <button onClick={() => toast(`Opening chat with ${client.name}`)}
                      className="p-2 rounded-lg bg-dark-border hover:bg-dark-card transition-colors">
                      <MessageCircle size={14} className="text-gray-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}
