import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { useWorkoutStore } from '@/store/workoutStore'
import { useNutritionStore, useProgressStore } from '@/store/otherStores'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Dumbbell, Salad, TrendingUp, Bot, Flame, Calendar, Trophy, ChevronRight, Zap, Clock } from 'lucide-react'
import { formatDate, calculateBMI, getBMICategory, getGoalLabel } from '@/lib/utils'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts'
import { format, subDays } from 'date-fns'

export default function DashboardPage() {
  const { user } = useAuthStore()
  const { weeklyPlan, workoutLogs } = useWorkoutStore()
  const { plan: nutritionPlan } = useNutritionStore()
  const { entries } = useProgressStore()
  const accent = user?.themeColor || '#f97316'
  const profile = user?.profile

  const today = new Date()
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const todayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][today.getDay()]
  //const todayPlan = weeklyPlan?.days.find(d => d.day === ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].includes(todayName) ? todayName : 'Mon')
const todayPlan = weeklyPlan?.days.find(
  d => d.day === todayName
) || weeklyPlan?.days.find(d => d.day === 'Mon')

  // Build last 7 days weight chart
  const weightData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(today, 6 - i)
    const entry = entries.find(e => e.date.startsWith(format(date, 'yyyy-MM-dd')))
    return {
      date: format(date, 'EEE'),
      weight: entry?.weight || (profile?.weight || 75) + (Math.random() - 0.5) * 0.5,
    }
  })

  const bmi = profile ? calculateBMI(profile.weight, profile.height) : 0
  const bmiCat = getBMICategory(bmi)
  const streak = workoutLogs.length

  const stats = [
    { label: 'Workouts Done', value: workoutLogs.length, icon: Dumbbell, color: accent },
    { label: 'Current Streak', value: `${streak}🔥`, icon: Flame, color: '#f97316' },
    { label: 'Daily Calories', value: nutritionPlan?.dailyCalories || '—', icon: Salad, color: '#10b981' },
    { label: 'BMI', value: bmi || '—', icon: TrendingUp, color: '#0ea5e9' },
  ]

  const quickActions = [
    { to: '/workout', label: 'Start Workout', icon: Dumbbell, desc: "Today's training" },
    { to: '/nutrition', label: 'Log Meal', icon: Salad, desc: 'Track nutrition' },
    { to: '/ai', label: 'Ask AI Coach', icon: Bot, desc: 'Get instant advice' },
    { to: '/progress', label: 'Log Progress', icon: TrendingUp, desc: 'Track your body' },
  ]

  return (
    <Layout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-gray-500 text-sm">{formatDate(today)}</p>
            <h1 className="font-display text-4xl tracking-wide text-white mt-1">
              WELCOME BACK, <span style={{ color: accent }}>{user?.name?.toUpperCase()}</span>
            </h1>
            <p className="text-gray-500 text-sm mt-1">{getGoalLabel(profile?.goal || 'build_muscle')}</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-dark-card border border-dark-border">
            <Zap size={16} style={{ color: accent }} />
            <span className="text-sm text-gray-300">
              {profile?.level && <span className="capitalize">{profile.level} · </span>}
              {workoutLogs.length} workouts total
            </span>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }} className="stat-card">
              <div className="flex items-center justify-between">
                <p className="stat-label">{s.label}</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: `${s.color}18` }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
              </div>
              <p className="stat-value" style={{ color: s.color }}>{s.value}</p>
              {s.label === 'BMI' && (
                <p className={`text-xs ${bmiCat.color}`}>{bmiCat.label}</p>
              )}
            </motion.div>
          ))}
        </div>

        {/* Main grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Today's Workout */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="lg:col-span-2 card p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${accent}18` }}>
                  <Calendar size={18} style={{ color: accent }} />
                </div>
                <div>
                  <h2 className="text-white font-semibold">Today's Workout</h2>
                  <p className="text-gray-500 text-xs">{todayName} · {todayPlan?.isRest ? 'Rest Day' : `${todayPlan?.focus?.join(', ') || 'Training'}`}</p>
                </div>
              </div>
              <Link to="/workout" className="text-sm flex items-center gap-1 hover:opacity-80 transition-opacity"
                style={{ color: accent }}>
                View all <ChevronRight size={14} />
              </Link>
            </div>

            {!todayPlan || todayPlan.isRest ? (
              <div className="text-center py-10">
                <p className="text-4xl mb-3">😴</p>
                <p className="text-white font-medium">Rest Day</p>
                <p className="text-gray-500 text-sm mt-1">Recovery is part of the process</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayPlan.exercises.slice(0, 4).map((ex, i) => (
                  <div key={ex.id} className="flex items-center gap-4 p-3 bg-dark-800 rounded-xl">
                    <div className="w-8 h-8 rounded-lg bg-dark-border flex items-center justify-center text-xs font-mono text-gray-400">
                      {String(i + 1).padStart(2, '0')}
                    </div>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{ex.name}</p>
                      <p className="text-gray-500 text-xs">{ex.sets} sets · {ex.reps} reps · {ex.restTime}s rest</p>
                    </div>
                    <span className="badge-fire text-xs">{ex.muscleGroups[0]}</span>
                  </div>
                ))}
                {todayPlan.exercises.length > 4 && (
                  <p className="text-gray-600 text-xs text-center">+{todayPlan.exercises.length - 4} more exercises</p>
                )}
                <Link to="/workout/active"
                  onClick={() => useWorkoutStore.getState().startWorkout(todayPlan.exercises)}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-white mt-2 transition-all hover:opacity-90"
                  style={{ background: accent }}>
                  <Zap size={16} /> Start Workout
                </Link>
              </div>
            )}
          </motion.div>

          {/* Weight Chart */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold">Weight Trend</h2>
              <Link to="/progress" className="text-xs" style={{ color: accent }}>Details</Link>
            </div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={weightData}>
                <defs>
                  <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={accent} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px', fontSize: 12 }}
                  labelStyle={{ color: '#9ca3af' }}
                  itemStyle={{ color: accent }}
                />
                <Area type="monotone" dataKey="weight" stroke={accent} strokeWidth={2} fill="url(#wGrad)" />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex justify-between mt-3 text-sm">
              <span className="text-gray-500">Current</span>
              <span className="text-white font-semibold">{profile?.weight || '—'} kg</span>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Zap size={16} style={{ color: accent }} /> Quick Actions
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map(a => (
              <Link key={a.to} to={a.to}
                className="card-hover p-5 flex flex-col gap-3 group">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                  style={{ background: `${accent}18` }}>
                  <a.icon size={20} style={{ color: accent }} />
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{a.label}</p>
                  <p className="text-gray-600 text-xs mt-0.5">{a.desc}</p>
                </div>
                <ChevronRight size={14} className="text-gray-600 group-hover:text-gray-400 self-end mt-auto transition-colors" />
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Recent Workouts */}
        {workoutLogs.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <Trophy size={16} style={{ color: accent }} /> Recent Workouts
              </h2>
              <Link to="/workout" className="text-xs" style={{ color: accent }}>View all</Link>
            </div>
            <div className="space-y-3">
              {workoutLogs.slice(0, 3).map(log => (
                <div key={log.id} className="flex items-center gap-4 p-3 bg-dark-800 rounded-xl">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${accent}18` }}>
                    <Dumbbell size={18} style={{ color: accent }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{log.exercises.length} exercises</p>
                    <p className="text-gray-500 text-xs">{formatDate(log.date)}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-gray-400 text-xs">
                      <Clock size={11} /> {log.duration}m
                    </div>
                    <div className="flex gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="w-2 h-2 rounded-full"
                          style={{ background: i < log.rating ? accent : '#2a2a2a' }} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  )
}
