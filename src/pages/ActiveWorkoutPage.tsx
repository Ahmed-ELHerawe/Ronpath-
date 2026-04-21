import { useWorkoutStore } from '@/store/workoutStore'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, ChevronLeft, Timer, Star, Trophy, X, Plus, Minus } from 'lucide-react'
import { WorkoutSet } from '@/types'
import toast from 'react-hot-toast'

const MOOD_OPTIONS = [
  { value: 'terrible', emoji: '😫', label: 'Terrible' },
  { value: 'bad', emoji: '😞', label: 'Bad' },
  { value: 'ok', emoji: '😐', label: 'OK' },
  { value: 'good', emoji: '😊', label: 'Good' },
  { value: 'great', emoji: '🔥', label: 'Great' },
] as const

export default function ActiveWorkoutPage() {
  const { activeWorkout, logSet, finishWorkout } = useWorkoutStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const accent = user?.themeColor || '#f97316'

  const [seconds, setSeconds] = useState(0)
  const [currentExIdx, setCurrentExIdx] = useState(0)
  const [showFinish, setShowFinish] = useState(false)
  const [rating, setRating] = useState(4)
  const [mood, setMood] = useState<'ok' | 'good' | 'great' | 'bad' | 'terrible'>('good')
  const [notes, setNotes] = useState('')
  const [restTimer, setRestTimer] = useState<number | null>(null)

  useEffect(() => {
    if (!activeWorkout) navigate('/workout')
  }, [activeWorkout])

  useEffect(() => {
    const t = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (restTimer === null || restTimer <= 0) return
    const t = setTimeout(() => {
      setRestTimer(r => (r !== null ? r - 1 : null))
      if (restTimer === 1) toast.success('Rest done! Next set 💪')
    }, 1000)
    return () => clearTimeout(t)
  }, [restTimer])

  if (!activeWorkout) return null

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const currentEx = activeWorkout.exercises[currentExIdx]
  const totalSets = activeWorkout.exercises.reduce((a, e) => a + e.sets.length, 0)
  const doneSets = activeWorkout.exercises.reduce((a, e) => a + e.sets.filter(s => s.completed).length, 0)
  const progress = totalSets > 0 ? (doneSets / totalSets) * 100 : 0

  const handleSetDone = (setIdx: number) => {
    const s = currentEx.sets[setIdx]
    logSet(currentEx.exercise.id, setIdx, { ...s, completed: true })
    setRestTimer(currentEx.exercise.restTime || 60)
    toast.success('Set logged! 💪')
  }

  const handleFinish = () => {
    finishWorkout(rating, notes, mood)
    toast.success('Workout complete! 🏆')
    navigate('/workout')
  }

  return (
    <div className="min-h-screen bg-dark-900 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border bg-dark-card">
        <button onClick={() => navigate('/workout')} className="btn-ghost p-2">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="text-gray-500 text-xs">Active Workout</p>
          <p className="font-mono text-white text-lg font-medium" style={{ color: accent }}>{fmt(seconds)}</p>
        </div>
        <button onClick={() => setShowFinish(true)}
          className="text-sm px-4 py-2 rounded-xl text-white font-medium transition-all hover:opacity-90"
          style={{ background: accent }}>
          Finish
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-dark-800">
        <motion.div className="h-full" animate={{ width: `${progress}%` }}
          style={{ background: accent }} transition={{ duration: 0.5 }} />
      </div>

      <div className="flex-1 overflow-y-auto p-6 max-w-2xl mx-auto w-full space-y-6">
        {/* Rest Timer */}
        <AnimatePresence>
          {restTimer !== null && restTimer > 0 && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="card p-4 flex items-center justify-between border"
              style={{ borderColor: `${accent}40`, background: `${accent}08` }}>
              <div className="flex items-center gap-3">
                <Timer size={20} style={{ color: accent }} />
                <div>
                  <p className="text-white font-medium text-sm">Rest Timer</p>
                  <p className="text-gray-400 text-xs">Get ready for next set</p>
                </div>
              </div>
              <div className="font-display text-3xl" style={{ color: accent }}>{restTimer}s</div>
              <button onClick={() => setRestTimer(null)} className="text-gray-600 hover:text-gray-400">
                <X size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exercise tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {activeWorkout.exercises.map((ex, i) => {
            const done = ex.sets.every(s => s.completed)
            return (
              <button key={ex.exercise.id} onClick={() => setCurrentExIdx(i)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-xs font-medium border transition-all ${
                  i === currentExIdx ? 'text-white border-2' : done
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-dark-card text-gray-500 border-dark-border'
                }`}
                style={i === currentExIdx ? { borderColor: accent, background: `${accent}18`, color: accent } : {}}>
                {done ? '✓ ' : ''}{ex.exercise.name}
              </button>
            )
          })}
        </div>

        {/* Current Exercise */}
        <div className="card p-6">
          <h2 className="font-display text-2xl tracking-wide text-white mb-1">{currentEx.exercise.name}</h2>
          <p className="text-gray-500 text-sm mb-6">
            {currentEx.sets.length} sets · {currentEx.exercise.reps} reps · {currentEx.exercise.restTime}s rest
          </p>

          <div className="space-y-3">
            {currentEx.sets.map((set, sIdx) => (
              <SetRow key={sIdx} set={set} setIdx={sIdx} accent={accent}
                onUpdate={(updated) => logSet(currentEx.exercise.id, sIdx, updated)}
                onComplete={() => handleSetDone(sIdx)} />
            ))}
          </div>
        </div>

        {/* All exercises overview */}
        <div className="card p-4">
          <p className="text-gray-400 text-xs font-medium mb-3">All Exercises</p>
          <div className="space-y-2">
            {activeWorkout.exercises.map((ex, i) => {
              const done = ex.sets.filter(s => s.completed).length
              return (
                <div key={ex.exercise.id} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-white text-xs">{ex.exercise.name}</p>
                      <p className="text-gray-500 text-xs">{done}/{ex.sets.length}</p>
                    </div>
                    <div className="h-1.5 bg-dark-800 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${ex.sets.length ? (done / ex.sets.length) * 100 : 0}%`, background: accent }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Finish Modal */}
      <AnimatePresence>
        {showFinish && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-4">
            <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
              className="card p-6 w-full max-w-md space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Trophy size={24} style={{ color: accent }} />
                  <h3 className="text-white font-semibold text-lg">Finish Workout</h3>
                </div>
                <button onClick={() => setShowFinish(false)} className="text-gray-600 hover:text-gray-400">
                  <X size={20} />
                </button>
              </div>

              <div className="text-center p-4 bg-dark-800 rounded-xl">
                <p className="font-display text-4xl tracking-wide" style={{ color: accent }}>{fmt(seconds)}</p>
                <p className="text-gray-500 text-sm mt-1">{doneSets}/{totalSets} sets completed</p>
              </div>

              {/* Rating */}
              <div>
                <p className="text-gray-400 text-sm mb-3">Rate this workout</p>
                <div className="flex gap-2 justify-center">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button key={r} onClick={() => setRating(r)}>
                      <Star size={28} fill={r <= rating ? accent : 'none'} style={{ color: accent }}
                        className="transition-all duration-150" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood */}
              <div>
                <p className="text-gray-400 text-sm mb-3">How do you feel?</p>
                <div className="flex gap-2 justify-around">
                  {MOOD_OPTIONS.map(m => (
                    <button key={m.value} onClick={() => setMood(m.value as typeof mood)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                        mood === m.value ? 'bg-white/10 scale-110' : 'opacity-60 hover:opacity-80'
                      }`}>
                      <span className="text-2xl">{m.emoji}</span>
                      <span className="text-xs text-gray-400">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="label text-xs">Notes (optional)</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)}
                  placeholder="How was the workout?"
                  className="input resize-none text-sm" rows={2} />
              </div>

              <button onClick={handleFinish}
                className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
                style={{ background: accent }}>
                <Check size={18} /> Save Workout
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// Set Row Component
function SetRow({ set, setIdx, accent, onUpdate, onComplete }: {
  set: WorkoutSet; setIdx: number; accent: string
  onUpdate: (s: WorkoutSet) => void; onComplete: () => void
}) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
      set.completed ? 'bg-emerald-500/8 border border-emerald-500/20' : 'bg-dark-800'
    }`}>
      <span className="text-gray-500 text-sm w-6 text-center font-mono">{setIdx + 1}</span>

      {/* Weight */}
      <div className="flex items-center gap-1 flex-1">
        <button onClick={() => onUpdate({ ...set, weight: Math.max(0, set.weight - 2.5) })}
          className="w-7 h-7 rounded-lg bg-dark-border flex items-center justify-center hover:bg-dark-card transition-colors">
          <Minus size={12} className="text-gray-400" />
        </button>
        <input type="number" value={set.weight}
          onChange={e => onUpdate({ ...set, weight: +e.target.value })}
          className="w-14 text-center bg-dark-card border border-dark-border rounded-lg py-1 text-white text-sm font-mono focus:outline-none focus:border-gray-500"
        />
        <button onClick={() => onUpdate({ ...set, weight: set.weight + 2.5 })}
          className="w-7 h-7 rounded-lg bg-dark-border flex items-center justify-center hover:bg-dark-card transition-colors">
          <Plus size={12} className="text-gray-400" />
        </button>
        <span className="text-gray-600 text-xs">kg</span>
      </div>

      {/* Reps */}
      <div className="flex items-center gap-1">
        <button onClick={() => onUpdate({ ...set, reps: Math.max(1, set.reps - 1) })}
          className="w-7 h-7 rounded-lg bg-dark-border flex items-center justify-center hover:bg-dark-card transition-colors">
          <Minus size={12} className="text-gray-400" />
        </button>
        <input type="number" value={set.reps}
          onChange={e => onUpdate({ ...set, reps: +e.target.value })}
          className="w-12 text-center bg-dark-card border border-dark-border rounded-lg py-1 text-white text-sm font-mono focus:outline-none focus:border-gray-500"
        />
        <button onClick={() => onUpdate({ ...set, reps: set.reps + 1 })}
          className="w-7 h-7 rounded-lg bg-dark-border flex items-center justify-center hover:bg-dark-card transition-colors">
          <Plus size={12} className="text-gray-400" />
        </button>
        <span className="text-gray-600 text-xs">reps</span>
      </div>

      {/* Complete */}
      <button onClick={onComplete} disabled={set.completed}
        className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
          set.completed ? 'cursor-default' : 'hover:opacity-80'
        }`}
        style={{ background: set.completed ? '#10b981' : `${accent}20`, border: `1px solid ${set.completed ? '#10b981' : accent}40` }}>
        <Check size={14} style={{ color: set.completed ? 'white' : accent }} />
      </button>
    </div>
  )
}
