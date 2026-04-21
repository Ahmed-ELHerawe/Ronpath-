import { Link, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { useAuthStore } from '@/store/authStore'
import { Zap, Mail, Lock, User, Eye, EyeOff, Shield } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'

export default function RegisterPage() {
  const { register, isLoading } = useAuthStore()
  const navigate = useNavigate()
  const [showPass, setShowPass] = useState(false)
  const [role, setRole] = useState<'user' | 'coach'>('user')

  const formik = useFormik({
    initialValues: { name: '', email: '', password: '', confirmPassword: '' },
    validationSchema: Yup.object({
      name: Yup.string().min(2, 'Min 2 characters').required('Required'),
      email: Yup.string().email('Invalid email').required('Required'),
      password: Yup.string().min(6, 'Min 6 characters').required('Required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password')], 'Passwords must match')
        .required('Required'),
    }),
    onSubmit: async (values, { setErrors }) => {
      try {
        await register({ name: values.name, email: values.email, password: values.password, role })
        navigate('/onboarding')
      } catch (err: unknown) {
        setErrors({ email: err instanceof Error ? err.message : 'Registration failed' })
      }
    },
  })

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-12">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-fire-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 bg-fire-500 rounded-xl flex items-center justify-center">
              <Zap size={20} className="text-white" />
            </div>
            <span className="font-display text-3xl tracking-wider text-white">IRONPATH</span>
          </Link>
          <h1 className="text-2xl font-semibold text-white">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Start your transformation today</p>
        </div>

        <div className="card p-8">
          {/* Role selector */}
          <div className="flex gap-3 mb-6 p-1 bg-dark-800 rounded-xl">
            {(['user', 'coach'] as const).map(r => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  role === r
                    ? 'bg-fire-500 text-white shadow-lg shadow-fire-500/20'
                    : 'text-gray-500 hover:text-white'
                }`}
              >
                {r === 'user' ? <User size={15} /> : <Shield size={15} />}
                {r === 'user' ? 'Athlete' : 'Coach'}
              </button>
            ))}
          </div>

          <form onSubmit={formik.handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                <input {...formik.getFieldProps('name')} type="text" placeholder="John Doe" className="input pl-10" />
              </div>
              {formik.touched.name && formik.errors.name && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.name}</p>
              )}
            </div>

            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                <input {...formik.getFieldProps('email')} type="email" placeholder="you@example.com" className="input pl-10" />
              </div>
              {formik.touched.email && formik.errors.email && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.email}</p>
              )}
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                <input
                  {...formik.getFieldProps('password')}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Min 6 characters"
                  className="input pl-10 pr-10"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {formik.touched.password && formik.errors.password && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.password}</p>
              )}
            </div>

            <div>
              <label className="label">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600" />
                <input
                  {...formik.getFieldProps('confirmPassword')}
                  type={showPass ? 'text' : 'password'}
                  placeholder="Repeat password"
                  className="input pl-10"
                />
              </div>
              {formik.touched.confirmPassword && formik.errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{formik.errors.confirmPassword}</p>
              )}
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full mt-2">
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : `Create ${role === 'coach' ? 'Coach' : 'Athlete'} Account`}
            </button>
          </form>

          <p className="text-center text-gray-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-fire-400 hover:text-fire-300 font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
