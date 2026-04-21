import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import { useWorkoutStore } from '@/store/workoutStore'
import { useNutritionStore } from '@/store/otherStores'
import { FitnessGoal, FitnessLevel, Equipment } from '@/types'
import { Zap, ChevronRight, ChevronLeft, Check, Palette, Target, Dumbbell, User } from 'lucide-react'
import { cn } from '@/lib/utils'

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

const GOALS: { value: FitnessGoal; label: string; emoji: string; desc: string }[] = [
  { value: 'build_muscle', label: 'Build Muscle', emoji: '💪', desc: 'Increase muscle mass & strength' },
  { value: 'lose_fat', label: 'Lose Fat', emoji: '🔥', desc: 'Burn fat & get lean' },
  { value: 'maintain', label: 'Maintain', emoji: '⚖️', desc: 'Stay fit & healthy' },
  { value: 'improve_endurance', label: 'Endurance', emoji: '🏃', desc: 'Boost cardio & stamina' },
]

const LEVELS: { value: FitnessLevel; label: string; desc: string }[] = [
  { value: 'beginner', label: 'Beginner', desc: 'Less than 1 year training' },
  { value: 'intermediate', label: 'Intermediate', desc: '1-3 years training' },
  { value: 'advanced', label: 'Advanced', desc: '3+ years training' },
]

const EQUIPMENT_LIST: { value: Equipment; label: string; emoji: string }[] = [
  { value: 'none', label: 'Bodyweight', emoji: '🧘' },
  { value: 'dumbbells', label: 'Dumbbells', emoji: '🏋️' },
  { value: 'barbell', label: 'Barbell', emoji: '⚡' },
  { value: 'gym', label: 'Full Gym', emoji: '🏟️' },
  { value: 'resistance_bands', label: 'Resistance Bands', emoji: '🔗' },
]

const STEPS = ['Theme', 'Profile', 'Goal', 'Equipment', 'Done']

export default function OnboardingPage() {
  const { user, updateUser, updateProfile } = useAuthStore()
  const { generatePlan } = useWorkoutStore()
  const { generatePlan: generateNutrition } = useNutritionStore()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [generating, setGenerating] = useState(false)

  const [theme, setTheme] = useState({ accent: '#f97316', bg: '#080808' })
  const [profile, setProfile] = useState({
    age: 25, gender: 'male' as 'male' | 'female' | 'other',
    weight: 75, height: 175, targetWeight: 80,
  })
  const [goal, setGoal] = useState<FitnessGoal>('build_muscle')
  const [level, setLevel] = useState<FitnessLevel>('intermediate')
  const [equipment, setEquipment] = useState<Equipment[]>(['gym'])
  const [weeklyWorkouts, setWeeklyWorkouts] = useState(4)

  const toggleEquipment = (eq: Equipment) => {
    setEquipment(prev =>
      prev.includes(eq) ? prev.filter(e => e !== eq) : [...prev, eq]
    )
  }

  const handleFinish = async () => {
    setGenerating(true)
    updateUser({ themeColor: theme.accent, themeBg: theme.bg })
    updateProfile({
      ...profile, goal, level, equipment, weeklyWorkouts,
      onboardingDone: true,
    })
    document.documentElement.style.setProperty('--accent', theme.accent)
    document.body.style.backgroundColor = theme.bg
    try {
      await Promise.all([generatePlan(), generateNutrition()])
    } catch { /* fallback mock */ }
    setGenerating(false)
    navigate('/dashboard')
  }

  const accent = theme.accent

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 transition-colors duration-500"
      style={{ backgroundColor: theme.bg }}>

      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: accent }}>
          <Zap size={18} className="text-white" />
        </div>
        <span className="font-display text-2xl tracking-wider text-white">IRONPATH</span>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <div className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-300',
              i < step ? 'text-white' : i === step ? 'text-white border-2' : 'bg-dark-card text-gray-600 border border-dark-border'
            )}
              style={i <= step ? { background: i < step ? accent : 'transparent', borderColor: accent } : {}}>
              {i < step ? <Check size={14} /> : i + 1}
            </div>
            {i < STEPS.length - 1 && (
              <div className="w-8 h-px transition-all duration-300"
                style={{ background: i < step ? accent : '#2a2a2a' }} />
            )}
          </div>
        ))}
      </div>

      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait">
          {/* Step 0: Theme */}
          {step === 0 && (
            <motion.div key="theme" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="text-center mb-8">
                <Palette size={32} className="mx-auto mb-3" style={{ color: accent }} />
                <h2 className="font-display text-3xl tracking-wide text-white">CHOOSE YOUR VIBE</h2>
                <p className="text-gray-500 text-sm mt-2">Pick a theme that matches your energy</p>
              </div>
              <div className="grid grid-cols-4 gap-3 mb-8">
                {THEME_PRESETS.map(t => (
                  <button key={t.name} onClick={() => setTheme({ accent: t.accent, bg: t.bg })}
                    className={cn('relative aspect-square rounded-xl border-2 transition-all duration-200 overflow-hidden',
                      theme.accent === t.accent ? 'scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                    )}
                    style={theme.accent === t.accent ? { borderColor: t.accent } : {}}>
                    <div className="absolute inset-0" style={{ backgroundColor: t.bg }} />
                    <div className="absolute inset-0 flex items-end justify-center pb-2">
                      <div className="w-8 h-8 rounded-full" style={{ background: t.accent }} />
                    </div>
                    {theme.accent === t.accent && (
                      <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ background: t.accent }}>
                        <Check size={10} className="text-white" />
                      </div>
                    )}
                    <p className="absolute bottom-1 left-0 right-0 text-center text-white text-xs font-medium">{t.name}</p>
                  </button>
                ))}
              </div>
              {/* Custom color */}
              <div className="flex items-center gap-4 p-4 bg-dark-card border border-dark-border rounded-xl mb-6">
                <div className="flex items-center gap-3 flex-1">
                  <label className="text-gray-400 text-sm">Custom accent:</label>
                  <input type="color" value={theme.accent}
                    onChange={e => setTheme(t => ({ ...t, accent: e.target.value }))}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-0" />
                </div>
                <div className="flex items-center gap-3 flex-1">
                  <label className="text-gray-400 text-sm">Background:</label>
                  <input type="color" value={theme.bg}
                    onChange={e => setTheme(t => ({ ...t, bg: e.target.value }))}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent border-0" />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 1: Profile */}
          {step === 1 && (
            <motion.div key="profile" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="text-center mb-8">
                <User size={32} className="mx-auto mb-3" style={{ color: accent }} />
                <h2 className="font-display text-3xl tracking-wide text-white">YOUR STATS</h2>
                <p className="text-gray-500 text-sm mt-2">We'll build everything around your body</p>
              </div>
              <div className="bg-dark-card border border-dark-border rounded-2xl p-6 space-y-5">
                {/* Gender */}
                <div>
                  <label className="label">Gender</label>
                  <div className="flex gap-2">
                    {(['male', 'female', 'other'] as const).map(g => (
                      <button key={g} onClick={() => setProfile(p => ({ ...p, gender: g }))}
                        className={cn('flex-1 py-2.5 rounded-xl text-sm font-medium capitalize border transition-all',
                          profile.gender === g ? 'text-white border-2' : 'bg-dark-800 text-gray-500 border-dark-border hover:border-gray-600'
                        )}
                        style={profile.gender === g ? { borderColor: accent, background: `${accent}18`, color: accent } : {}}>
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Grid fields */}
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'age', label: 'Age', unit: 'yrs', min: 13, max: 80 },
                    { key: 'weight', label: 'Weight', unit: 'kg', min: 30, max: 250 },
                    { key: 'height', label: 'Height', unit: 'cm', min: 100, max: 250 },
                    { key: 'targetWeight', label: 'Target Weight', unit: 'kg', min: 30, max: 250 },
                  ].map(({ key, label, unit, min, max }) => (
                    <div key={key}>
                      <label className="label">{label}</label>
                      <div className="relative">
                        <input
                          type="number" min={min} max={max}
                          value={profile[key as keyof typeof profile]}
                          onChange={e => setProfile(p => ({ ...p, [key]: +e.target.value }))}
                          className="input pr-10"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 text-xs">{unit}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Goal & Level */}
          {step === 2 && (
            <motion.div key="goal" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="text-center mb-8">
                <Target size={32} className="mx-auto mb-3" style={{ color: accent }} />
                <h2 className="font-display text-3xl tracking-wide text-white">YOUR GOAL</h2>
                <p className="text-gray-500 text-sm mt-2">What are you training for?</p>
              </div>
              <div className="space-y-3 mb-6">
                {GOALS.map(g => (
                  <button key={g.value} onClick={() => setGoal(g.value)}
                    className={cn('w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200',
                      goal === g.value ? 'border-2' : 'bg-dark-card border-dark-border hover:border-gray-600'
                    )}
                    style={goal === g.value ? { borderColor: accent, background: `${accent}10` } : {}}>
                    <span className="text-2xl">{g.emoji}</span>
                    <div className="text-left flex-1">
                      <p className="text-white font-medium">{g.label}</p>
                      <p className="text-gray-500 text-xs">{g.desc}</p>
                    </div>
                    {goal === g.value && <Check size={16} style={{ color: accent }} />}
                  </button>
                ))}
              </div>
              <div>
                <p className="label mb-3">Experience Level</p>
                <div className="flex gap-3">
                  {LEVELS.map(l => (
                    <button key={l.value} onClick={() => setLevel(l.value)}
                      className={cn('flex-1 p-3 rounded-xl border text-sm transition-all',
                        level === l.value ? 'border-2' : 'bg-dark-card border-dark-border hover:border-gray-600'
                      )}
                      style={level === l.value ? { borderColor: accent, background: `${accent}10`, color: accent } : { color: '#9ca3af' }}>
                      <p className="font-medium">{l.label}</p>
                      <p className="text-xs mt-0.5 opacity-70">{l.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Equipment */}
          {step === 3 && (
            <motion.div key="equipment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <div className="text-center mb-8">
                <Dumbbell size={32} className="mx-auto mb-3" style={{ color: accent }} />
                <h2 className="font-display text-3xl tracking-wide text-white">YOUR EQUIPMENT</h2>
                <p className="text-gray-500 text-sm mt-2">What do you have access to?</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                {EQUIPMENT_LIST.map(eq => (
                  <button key={eq.value} onClick={() => toggleEquipment(eq.value)}
                    className={cn('flex items-center gap-3 p-4 rounded-xl border transition-all duration-200',
                      equipment.includes(eq.value) ? 'border-2' : 'bg-dark-card border-dark-border hover:border-gray-600'
                    )}
                    style={equipment.includes(eq.value) ? { borderColor: accent, background: `${accent}10` } : {}}>
                    <span className="text-2xl">{eq.emoji}</span>
                    <span className={equipment.includes(eq.value) ? 'font-medium' : 'text-gray-400'} style={equipment.includes(eq.value) ? { color: accent } : {}}>
                      {eq.label}
                    </span>
                  </button>
                ))}
              </div>
              <div>
                <label className="label">Workouts per week: <span className="text-white font-semibold">{weeklyWorkouts}</span></label>
                <input type="range" min={2} max={7} value={weeklyWorkouts}
                  onChange={e => setWeeklyWorkouts(+e.target.value)}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer mt-2"
                  style={{ accentColor: accent }} />
                <div className="flex justify-between text-gray-600 text-xs mt-1">
                  <span>2 days</span><span>7 days</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Done */}
          {step === 4 && (
            <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring' }}
                className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
                style={{ background: `${accent}20`, border: `2px solid ${accent}` }}>
                <Zap size={40} style={{ color: accent }} />
              </motion.div>
              <h2 className="font-display text-4xl tracking-wide text-white mb-3">YOU'RE READY!</h2>
              <p className="text-gray-400 mb-8">
                Hey <span className="text-white font-semibold">{user?.name}</span>! 
                We're generating your personalized workout plan and nutrition program now...
              </p>
              <div className="bg-dark-card border border-dark-border rounded-2xl p-6 text-left space-y-3 mb-8">
                {[
                  `Goal: ${goal.replace('_', ' ')}`,
                  `Level: ${level}`,
                  `Equipment: ${equipment.join(', ')}`,
                  `${weeklyWorkouts} workouts/week`,
                ].map(item => (
                  <div key={item} className="flex items-center gap-3 text-sm">
                    <Check size={14} style={{ color: accent }} />
                    <span className="text-gray-300 capitalize">{item}</span>
                  </div>
                ))}
              </div>
              <button onClick={handleFinish} disabled={generating}
                className="w-full py-4 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all"
                style={{ background: accent }}>
                {generating ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating your plan...
                  </>
                ) : (
                  <>Enter IronPath <ChevronRight size={18} /></>
                )}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        {step < 4 && (
          <div className="flex gap-3 mt-6">
            {step > 0 && (
              <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex items-center gap-2 flex-1 justify-center">
                <ChevronLeft size={18} /> Back
              </button>
            )}
            <button
              onClick={() => {
                if (step === 3 && equipment.length === 0) return
                setStep(s => s + 1)
              }}
              className="flex-1 py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90"
              style={{ background: accent }}>
              {step === 3 ? 'Generate My Plan' : 'Continue'} <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
