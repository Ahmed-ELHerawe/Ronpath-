import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { useWorkoutStore } from '@/store/workoutStore'
import { useProgressStore } from '@/store/otherStores'
import { motion } from 'framer-motion'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { User, Save, Dumbbell, TrendingUp } from 'lucide-react'
import { calculateBMI, getBMICategory, getGoalLabel, getLevelLabel, calculateTDEE } from '@/lib/utils'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateProfile } = useAuthStore()
  const { workoutLogs } = useWorkoutStore()
  const { entries } = useProgressStore()
  const accent = user?.themeColor || '#f97316'
  const p = user?.profile

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      age: p?.age || 25,
      weight: p?.weight || 75,
      height: p?.height || 175,
      targetWeight: p?.targetWeight || 75,
      weeklyWorkouts: p?.weeklyWorkouts || 4,
    },
    validationSchema: Yup.object({
      age: Yup.number().min(13).max(100).required(),
      weight: Yup.number().min(30).max(300).required(),
      height: Yup.number().min(100).max(250).required(),
    }),
    onSubmit: (values) => {
      updateProfile(values)
      toast.success('Profile updated!')
    },
  })

  const bmi = p ? calculateBMI(p.weight, p.height) : 0
  const bmiCat = getBMICategory(bmi)
  const tdee = p ? calculateTDEE(p.weight, p.height, p.age, p.gender) : 0

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl tracking-wide text-white">PROFILE</h1>
          <p className="text-gray-500 text-sm mt-1">Your fitness identity</p>
        </motion.div>

        {/* Profile Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold text-white flex-shrink-0"
              style={{ background: accent }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-white text-2xl font-semibold">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email}</p>
              <div className="flex items-center gap-2 mt-2">
                {p?.goal && <span className="badge-fire text-xs">{getGoalLabel(p.goal)}</span>}
                {p?.level && <span className="badge-iron text-xs">{getLevelLabel(p.level)}</span>}
                <span className="badge-green text-xs capitalize">{user?.role}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Body Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'BMI', value: bmi, extra: bmiCat.label, color: bmiCat.color },
            { label: 'TDEE', value: tdee, extra: 'kcal/day', color: accent },
            { label: 'Workouts', value: workoutLogs.length, extra: 'total', color: '#0ea5e9' },
            { label: 'Check-ins', value: entries.length, extra: 'logged', color: '#10b981' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <p className="stat-label">{s.label}</p>
              <p className="stat-value text-2xl" style={{ color: s.color }}>{s.value}</p>
              <p className={`text-xs ${s.label === 'BMI' ? s.color : 'text-gray-500'}`}>{s.extra}</p>
            </div>
          ))}
        </motion.div>

        {/* Edit Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="card p-6">
          <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
            <User size={16} style={{ color: accent }} /> Edit Body Stats
          </h2>
          <form onSubmit={formik.handleSubmit} className="grid grid-cols-2 gap-4">
            {[
              { key: 'age', label: 'Age', unit: 'yrs' },
              { key: 'weight', label: 'Weight', unit: 'kg' },
              { key: 'height', label: 'Height', unit: 'cm' },
              { key: 'targetWeight', label: 'Target Weight', unit: 'kg' },
              { key: 'weeklyWorkouts', label: 'Weekly Workouts', unit: 'days' },
            ].map(({ key, label, unit }) => (
              <div key={key}>
                <label className="label text-xs">{label}</label>
                <div className="relative">
                  <input type="number" {...formik.getFieldProps(key)}
                    className="input pr-10 text-sm" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 text-xs">{unit}</span>
                </div>
              </div>
            ))}
            <div className="col-span-2">
              <button type="submit" className="btn-primary flex items-center gap-2 w-full justify-center">
                <Save size={16} /> Save Changes
              </button>
            </div>
          </form>
        </motion.div>

        {/* Equipment */}
        {p?.equipment && p.equipment.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="card p-6">
            <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Dumbbell size={16} style={{ color: accent }} /> Equipment
            </h2>
            <div className="flex flex-wrap gap-2">
              {p.equipment.map(eq => (
                <span key={eq} className="badge-iron capitalize">{eq.replace('_', ' ')}</span>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  )
}
