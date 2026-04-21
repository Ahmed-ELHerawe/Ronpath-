import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AuthState, RegisterData, User, UserProfile } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import toast from 'react-hot-toast'

// Mock users DB (in real app → backend)
const USERS_KEY = 'ironpath_users'

function getUsers(): User[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
  } catch {
    return []
  }
}

function saveUsers(users: User[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true })
        await new Promise(r => setTimeout(r, 800))

        const users = getUsers()
        const found = users.find(
          u => u.email.toLowerCase() === email.toLowerCase()
        )

        // Simple: store password hash (in real app use bcrypt)
        const stored = localStorage.getItem(`ironpath_pwd_${email}`)
        if (!found || stored !== password) {
          set({ isLoading: false })
          throw new Error('البريد الإلكتروني أو كلمة المرور غلط')
        }

        set({ user: found, isAuthenticated: true, isLoading: false })
        toast.success(`أهلاً ${found.name}! 💪`)
      },

      register: async (data: RegisterData) => {
        set({ isLoading: true })
        await new Promise(r => setTimeout(r, 800))

        const users = getUsers()
        if (users.find(u => u.email.toLowerCase() === data.email.toLowerCase())) {
          set({ isLoading: false })
          throw new Error('البريد الإلكتروني ده موجود بالفعل')
        }

        const newUser: User = {
          id: uuidv4(),
          email: data.email,
          name: data.name,
          role: data.role || 'user',
          createdAt: new Date().toISOString(),
          themeColor: '#f97316',
          themeBg: '#080808',
          profile: {
            age: 0,
            gender: 'male',
            weight: 0,
            height: 0,
            goal: 'build_muscle',
            level: 'beginner',
            equipment: [],
            weeklyWorkouts: 3,
            onboardingDone: false,
          },
          subscription: 'free',
        }

        users.push(newUser)
        saveUsers(users)
        localStorage.setItem(`ironpath_pwd_${data.email}`, data.password)

        set({ user: newUser, isAuthenticated: true, isLoading: false })
        toast.success('تم إنشاء الحساب بنجاح! 🎉')
      },

      logout: () => {
        set({ user: null, isAuthenticated: false })
        toast.success('تم تسجيل الخروج')
      },

      updateUser: (data: Partial<User>) => {
        const user = get().user
        if (!user) return
        const updated = { ...user, ...data }
        set({ user: updated })
        // Sync to users list
        const users = getUsers()
        const idx = users.findIndex(u => u.id === user.id)
        if (idx !== -1) {
          users[idx] = updated
          saveUsers(users)
        }
      },

      updateProfile: (data: Partial<UserProfile>) => {
        const user = get().user
        if (!user) return
        const updated: User = {
          ...user,
          profile: { ...(user.profile as UserProfile), ...data },
        }
        set({ user: updated })
        const users = getUsers()
        const idx = users.findIndex(u => u.id === user.id)
        if (idx !== -1) {
          users[idx] = updated
          saveUsers(users)
        }
      },
    }),
    {
      name: 'ironpath-auth',
      partialize: state => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)
