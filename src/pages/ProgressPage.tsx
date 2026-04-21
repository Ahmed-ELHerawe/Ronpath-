import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { useProgressStore } from '@/store/otherStores'
import { useWorkoutStore } from '@/store/workoutStore'
import { motion } from 'framer-motion'
import { TrendingUp, Plus, X } from 'lucide-react'
import { useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, CartesianGrid, Legend
} from 'recharts'
import { format, subDays } from 'date-fns'
import toast from 'react-hot-toast'

export default function ProgressPage() {
  const { user } = useAuthStore()
  const { entries, addEntry } = useProgressStore()
  const { workoutLogs } = useWorkoutStore()
  const accent = user?.themeColor || '#f97316'

  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ weight: user?.profile?.weight || 75, bodyFat: '', notes: '' })

  const handleAdd = () => {
    addEntry({
      date: new Date().toISOString(),
      weight: form.weight,
      bodyFat: form.bodyFat ? +form.bodyFat : undefined,
      notes: form.notes,
    })
    toast.success('Progress logged!')
    setShowAdd(false)
    setForm({ weight: user?.profile?.weight || 75, bodyFat: '', notes: '' })
  }

  // Build chart data - last 10 entries reversed
  const chartData = [...entries].reverse().slice(-10).map(e => ({
    date: format(new Date(e.date), 'MMM d'),
    weight: e.weight,
    bodyFat: e.bodyFat,
  }))

  // Workout frequency last 8 weeks
  const weeklyData = Array.from({ length: 8 }, (_, i) => {
    const weekStart = subDays(new Date(), (7 - i) * 7)
    const weekEnd = subDays(new Date(), (7 - i - 1) * 7)
    const count = workoutLogs.filter(l => {
      const d = new Date(l.date)
      return d >= weekStart && d <= weekEnd
    }).length
    return { week: `W${i + 1}`, workouts: count }
  })

  const totalChange = entries.length >= 2
    ? entries[0].weight - entries[entries.length - 1].weight
    : 0

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-4xl tracking-wide text-white">PROGRESS</h1>
            <p className="text-gray-500 text-sm mt-1">Track your transformation</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Log Progress
          </button>
        </motion.div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Current Weight', value: `${user?.profile?.weight || '—'} kg`, color: accent },
            { label: 'Total Change', value: `${totalChange >= 0 ? '+' : ''}${totalChange.toFixed(1)} kg`, color: totalChange >= 0 ? '#10b981' : '#f97316' },
            { label: 'Total Workouts', value: workoutLogs.length, color: '#0ea5e9' },
            { label: 'Entries Logged', value: entries.length, color: '#a855f7' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }} className="stat-card">
              <p className="stat-label">{s.label}</p>
              <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
            </motion.div>
          ))}
        </div>

        {entries.length === 0 ? (
          <div className="card p-16 text-center">
            <TrendingUp size={48} className="mx-auto mb-4 text-gray-600" />
            <h2 className="text-white text-xl font-semibold mb-2">No entries yet</h2>
            <p className="text-gray-500 text-sm mb-6">Start tracking to see your progress charts</p>
            <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2 mx-auto">
              <Plus size={16} /> Log First Entry
            </button>
          </div>
        ) : (
          <>
            {/* Weight Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
              <h2 className="text-white font-semibold mb-5">Weight Over Time</h2>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="wGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accent} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px' }}
                    labelStyle={{ color: '#9ca3af' }} itemStyle={{ color: accent }} />
                  <Area type="monotone" dataKey="weight" name="Weight (kg)" stroke={accent} strokeWidth={2} fill="url(#wGrad2)" dot={{ fill: accent, r: 4 }} />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Body Fat Chart */}
            {entries.some(e => e.bodyFat) && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
                <h2 className="text-white font-semibold mb-5">Body Fat %</h2>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="bfGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                    <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="bodyFat" name="Body Fat %" stroke="#10b981" strokeWidth={2} fill="url(#bfGrad)" dot={{ fill: '#10b981', r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </motion.div>
            )}

            {/* Workout Frequency */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
              <h2 className="text-white font-semibold mb-5">Weekly Workout Frequency</h2>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px' }} />
                  <Bar dataKey="workouts" name="Workouts" fill={accent} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* History */}
            <div className="card p-6">
              <h2 className="text-white font-semibold mb-4">Entry History</h2>
              <div className="space-y-3">
                {entries.slice(0, 8).map(entry => (
                  <div key={entry.id} className="flex items-center gap-4 p-3 bg-dark-800 rounded-xl">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${accent}15` }}>
                      <TrendingUp size={16} style={{ color: accent }} />
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm">{format(new Date(entry.date), 'MMM d, yyyy')}</p>
                      {entry.notes && <p className="text-gray-500 text-xs mt-0.5">{entry.notes}</p>}
                    </div>
                    <div className="text-right">
                      <p className="text-white font-mono font-semibold">{entry.weight} kg</p>
                      {entry.bodyFat && <p className="text-gray-500 text-xs">{entry.bodyFat}% BF</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Add Entry Modal */}
        {showAdd && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="card p-6 w-full max-w-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold">Log Progress</h3>
                <button onClick={() => setShowAdd(false)} className="text-gray-600 hover:text-gray-400"><X size={18} /></button>
              </div>
              <div>
                <label className="label">Weight (kg)</label>
                <input type="number" step="0.1" value={form.weight}
                  onChange={e => setForm(f => ({ ...f, weight: +e.target.value }))}
                  className="input" />
              </div>
              <div>
                <label className="label">Body Fat % (optional)</label>
                <input type="number" step="0.1" value={form.bodyFat}
                  onChange={e => setForm(f => ({ ...f, bodyFat: e.target.value }))}
                  placeholder="e.g. 15.5" className="input" />
              </div>
              <div>
                <label className="label">Notes (optional)</label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="How are you feeling?" className="input resize-none" rows={2} />
              </div>
              <button onClick={handleAdd} className="btn-primary w-full">Save Entry</button>
            </motion.div>
          </div>
        )}
      </div>
    </Layout>
  )
}
