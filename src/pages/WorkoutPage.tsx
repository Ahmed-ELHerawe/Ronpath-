import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { useWorkoutStore } from '@/store/workoutStore'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Dumbbell, Zap, RefreshCw, Play, CheckCircle, Clock, ChevronDown, ChevronUp, Youtube } from 'lucide-react'
import { cn, getMuscleLabel } from '@/lib/utils'
import { useState } from 'react'
import { Exercise } from '@/types'
import toast from 'react-hot-toast'

export default function WorkoutPage() {
  const { user } = useAuthStore()
  const { weeklyPlan, workoutLogs, isGenerating, generatePlan, startWorkout } = useWorkoutStore()
  const navigate = useNavigate()
  const accent = user?.themeColor || '#f97316'
  const [expandedDay, setExpandedDay] = useState<string | null>(null)
  const [expandedEx, setExpandedEx] = useState<string | null>(null)

  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()] as string

  const handleStartWorkout = (exercises: Exercise[]) => {
    startWorkout(exercises)
    navigate('/workout/active')
  }

  const completedDays = weeklyPlan?.days.filter(d =>
    workoutLogs.some(l => {
      const logDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(l.date).getDay()]
      return logDay === d.day
    })
  ).map(d => d.day) || []

  return (
    <Layout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl tracking-wide text-white">WORKOUT PLAN</h1>
            <p className="text-gray-500 text-sm mt-1">AI-generated for your goals</p>
          </div>
          <button onClick={generatePlan} disabled={isGenerating}
            className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw size={16} className={isGenerating ? 'animate-spin' : ''} style={{ color: accent }} />
            {isGenerating ? 'Generating...' : 'Regenerate Plan'}
          </button>
        </motion.div>

        {/* No plan */}
        {!weeklyPlan && !isGenerating && (
          <div className="card p-12 text-center">
            <Dumbbell size={48} className="mx-auto mb-4 text-gray-600" />
            <h2 className="text-white text-xl font-semibold mb-2">No plan yet</h2>
            <p className="text-gray-500 text-sm mb-6">Generate your personalized AI workout plan</p>
            <button onClick={generatePlan} className="btn-primary flex items-center gap-2 mx-auto">
              <Zap size={16} /> Generate Plan
            </button>
          </div>
        )}

        {isGenerating && (
          <div className="card p-12 text-center">
            <div className="w-12 h-12 border-2 border-dark-border rounded-full mx-auto mb-4"
              style={{ borderTopColor: accent, animation: 'spin 1s linear infinite' }} />
            <p className="text-white font-medium">Generating your plan with AI...</p>
            <p className="text-gray-500 text-sm mt-1">Analyzing your body stats and goals</p>
          </div>
        )}

        {/* Weekly Plan */}
        {weeklyPlan && !isGenerating && (
          <div className="space-y-3">
            {weeklyPlan.days.map((day, i) => {
              const isToday = day.day === today
              const isDone = completedDays.includes(day.day)
              const isExpanded = expandedDay === day.day

              return (
                <motion.div key={day.day} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={cn('card overflow-hidden transition-all duration-300',
                    isToday && 'ring-1'
                  )}
style={
  isToday
    ? {
        borderColor: `${accent}40`,
        boxShadow: `0 0 0 1px ${accent}`
      }
    : {}
}                  
                  >

                  {/* Day header */}
                  <div
                    className="flex items-center gap-4 p-5 cursor-pointer hover:bg-white/2 transition-colors"
                    onClick={() => setExpandedDay(isExpanded ? null : day.day)}>

                    {/* Day badge */}
                    <div className={cn(
                      'w-12 h-12 rounded-xl flex flex-col items-center justify-center text-xs font-bold flex-shrink-0',
                      isDone ? 'bg-emerald-500/15 border border-emerald-500/30' : isToday ? '' : 'bg-dark-800'
                    )}
                      style={isToday && !isDone ? { background: `${accent}18`, border: `1px solid ${accent}40`, color: accent } : {}}>
                      {isDone ? (
                        <CheckCircle size={20} className="text-emerald-400" />
                      ) : (
                        <>
                          <span className={cn('text-sm', isToday ? '' : 'text-gray-300')}
                            style={isToday ? { color: accent } : {}}>
                            {day.day}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-white font-medium">
                          {day.isRest ? 'Rest & Recovery' : day.focus?.map(getMuscleLabel).join(' + ')}
                        </p>
                        {isToday && <span className="badge-fire text-xs">Today</span>}
                        {isDone && <span className="badge-green text-xs">Done</span>}
                      </div>
                      <p className="text-gray-500 text-xs mt-0.5">
                        {day.isRest ? 'Active recovery, stretching' : `${day.exercises.length} exercises`}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {!day.isRest && !isDone && (
                        <button
                          onClick={e => { e.stopPropagation(); handleStartWorkout(day.exercises) }}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white transition-all hover:opacity-90"
                          style={{ background: accent }}>
                          <Play size={13} fill="currentColor" /> Start
                        </button>
                      )}
                      {isExpanded ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
                    </div>
                  </div>

                  {/* Expanded exercises */}
                  {isExpanded && !day.isRest && (
                    <div className="border-t border-dark-border p-4 space-y-3 bg-dark-800/50">
                      {day.exercises.map((ex) => (
                        <div key={ex.id} className="bg-dark-card rounded-xl overflow-hidden border border-dark-border">
                          <div
                            className="flex items-center gap-4 p-4 cursor-pointer hover:bg-white/2"
                            onClick={() => setExpandedEx(expandedEx === ex.id ? null : ex.id)}>
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{ background: `${accent}15` }}>
                              <Dumbbell size={16} style={{ color: accent }} />
                            </div>
                            <div className="flex-1">
                              <p className="text-white font-medium text-sm">{ex.name}</p>
                              <p className="text-gray-500 text-xs mt-0.5">
                                {ex.sets} sets · {ex.reps} reps · {ex.restTime}s rest
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="flex flex-wrap gap-1">
                                {ex.muscleGroups.slice(0, 2).map(m => (
                                  <span key={m} className="badge-fire text-xs">{getMuscleLabel(m)}</span>
                                ))}
                              </div>
                              {expandedEx === ex.id ? <ChevronUp size={14} className="text-gray-600" /> : <ChevronDown size={14} className="text-gray-600" />}
                            </div>
                          </div>

                          {expandedEx === ex.id && (
                            <div className="px-4 pb-4 border-t border-dark-border space-y-3 pt-3">
                              {/* Instructions */}
                              <div>
                                <p className="text-gray-400 text-xs font-medium mb-2">Instructions</p>
                                <ol className="space-y-1.5">
                                  {ex.instructions.map((inst, j) => (
                                    <li key={j} className="flex items-start gap-2 text-xs text-gray-400">
                                      <span className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs mt-0.5"
                                        style={{ background: accent, fontSize: '9px' }}>{j + 1}</span>
                                      {inst}
                                    </li>
                                  ))}
                                </ol>
                              </div>

                              {/* Tips */}
                              {ex.tips && ex.tips.length > 0 && (
                                <div>
                                  <p className="text-gray-400 text-xs font-medium mb-2">Pro Tips</p>
                                  {ex.tips.map((tip, j) => (
                                    <p key={j} className="text-gray-500 text-xs flex items-start gap-2">
                                      <span style={{ color: accent }}>•</span> {tip}
                                    </p>
                                  ))}
                                </div>
                              )}

                              {/* Video link */}
                              <button
                                onClick={() => {
                                  const q = encodeURIComponent(`${ex.name} exercise tutorial`)
                                  window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank')
                                }}
                                className="flex items-center gap-2 text-xs text-red-400 hover:text-red-300 transition-colors">
                                <Youtube size={14} /> Watch tutorial on YouTube
                              </button>

                              {/* Stats */}
                              <div className="flex gap-4 text-xs">
                                {[
                                  { label: 'Sets', val: ex.sets },
                                  { label: 'Reps', val: ex.reps },
                                  { label: 'Rest', val: `${ex.restTime}s` },
                                ].map(s => (
                                  <div key={s.label} className="flex items-center gap-1.5">
                                    <Clock size={11} className="text-gray-600" />
                                    <span className="text-gray-400">{s.label}:</span>
                                    <span className="text-white font-medium">{s.val}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {isExpanded && day.isRest && (
                    <div className="border-t border-dark-border p-6 bg-dark-800/50 text-center">
                      <p className="text-gray-400 text-sm">
                        Focus on light stretching, foam rolling, and getting 7-9 hours of sleep.
                      </p>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Recent logs */}
        {workoutLogs.length > 0 && (
          <div className="card p-6">
            <h2 className="text-white font-semibold mb-4">Workout History</h2>
            <div className="space-y-3">
              {workoutLogs.slice(0, 5).map(log => (
                <div key={log.id} className="flex items-center gap-4 p-3 bg-dark-800 rounded-xl">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${accent}15` }}>
                    <Dumbbell size={16} style={{ color: accent }} />
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm">{log.exercises.length} exercises completed</p>
                    <p className="text-gray-500 text-xs">{new Date(log.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-xs flex items-center gap-1"><Clock size={11} /> {log.duration}min</p>
                    <div className="flex gap-0.5 mt-1 justify-end">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="w-2 h-2 rounded-full"
                          style={{ background: i < log.rating ? accent : '#2a2a2a' }} />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
