// CoachPage.tsx
import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { motion } from 'framer-motion'
import { Users, Star, Check, MessageCircle, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

const MOCK_COACHES = [
  { id: '1', name: 'Ahmed Hassan', specialties: ['Bodybuilding', 'Fat Loss'], bio: 'IFBB Pro with 10+ years coaching elite athletes. Specialized in body transformation.', rating: 4.9, reviewCount: 234, price: 150, verified: true, avatar: '💪' },
  { id: '2', name: 'Sara Mohamed', specialties: ['Nutrition', 'Weight Loss'], bio: 'Certified nutritionist & personal trainer. Helped 500+ clients reach their goals.', rating: 4.8, reviewCount: 187, price: 120, verified: true, avatar: '🌟' },
  { id: '3', name: 'Omar Khalil', specialties: ['Powerlifting', 'Strength'], bio: 'National powerlifting champion. Coaching for strength & performance.', rating: 4.7, reviewCount: 142, price: 180, verified: true, avatar: '🏋️' },
  { id: '4', name: 'Layla Nasser', specialties: ['Yoga', 'Flexibility'], bio: 'RYT-500 yoga instructor. Combines mindfulness with functional fitness.', rating: 4.9, reviewCount: 98, price: 100, verified: false, avatar: '🧘' },
]

export default function CoachPage() {
  const { user } = useAuthStore()
  const accent = user?.themeColor || '#f97316'

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-4xl tracking-wide text-white">COACHES</h1>
          <p className="text-gray-500 text-sm mt-1">Work with a certified personal trainer</p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-5">
          {MOCK_COACHES.map((coach, i) => (
            <motion.div key={coach.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} className="card-hover p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-dark-800 flex items-center justify-center text-3xl flex-shrink-0">
                  {coach.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-semibold">{coach.name}</p>
                    {coach.verified && (
                      <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                        <Check size={11} className="text-white" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star size={12} fill="#f59e0b" className="text-yellow-400" />
                    <span className="text-white text-sm font-medium">{coach.rating}</span>
                    <span className="text-gray-500 text-xs">({coach.reviewCount} reviews)</span>
                  </div>
                </div>
                <p className="text-white font-semibold text-lg flex-shrink-0">
                  ${coach.price}<span className="text-gray-500 text-xs font-normal">/mo</span>
                </p>
              </div>

              <p className="text-gray-400 text-sm mb-4 leading-relaxed">{coach.bio}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {coach.specialties.map(s => (
                  <span key={s} className="badge-iron text-xs">{s}</span>
                ))}
              </div>

              <div className="flex gap-2">
                <button onClick={() => toast.success(`Subscribed to ${coach.name}! 🎉`)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
                  style={{ background: accent }}>
                  Subscribe
                </button>
                <button onClick={() => toast('Messaging coming soon!', { icon: '💬' })}
                  className="btn-secondary px-3 py-2.5">
                  <MessageCircle size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Layout>
  )
}
