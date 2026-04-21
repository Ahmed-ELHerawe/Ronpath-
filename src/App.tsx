import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useEffect } from 'react'
import { applyTheme } from '@/lib/utils'

// Pages
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import OnboardingPage from '@/pages/OnboardingPage'
import DashboardPage from '@/pages/DashboardPage'
import WorkoutPage from '@/pages/WorkoutPage'
import NutritionPage from '@/pages/NutritionPage'
import ProgressPage from '@/pages/ProgressPage'
import AIAssistantPage from '@/pages/AIAssistantPage'
import CoachPage from '@/pages/CoachPage'
import CoachDashboardPage from '@/pages/CoachDashboardPage'
import SettingsPage from '@/pages/SettingsPage'
import ProfilePage from '@/pages/ProfilePage'
import ActiveWorkoutPage from '@/pages/ActiveWorkoutPage'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore()
  if (!user?.profile?.onboardingDone) {
    return <Navigate to="/onboarding" replace />
  }
  return <>{children}</>
}

export default function App() {
  const { user } = useAuthStore()

  useEffect(() => {
    if (user?.themeColor) {
      applyTheme(user.themeColor, user.themeBg || '#080808')
    }
  }, [user?.themeColor, user?.themeBg])

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Onboarding */}
      <Route
        path="/onboarding"
        element={
          <PrivateRoute>
            <OnboardingPage />
          </PrivateRoute>
        }
      />

      {/* Protected */}
      <Route
        path="/dashboard"
        element={
          <PrivateRoute>
            <OnboardingGuard>
              <DashboardPage />
            </OnboardingGuard>
          </PrivateRoute>
        }
      />
      <Route
        path="/workout"
        element={
          <PrivateRoute>
            <OnboardingGuard>
              <WorkoutPage />
            </OnboardingGuard>
          </PrivateRoute>
        }
      />
      <Route
        path="/workout/active"
        element={
          <PrivateRoute>
            <ActiveWorkoutPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/nutrition"
        element={
          <PrivateRoute>
            <OnboardingGuard>
              <NutritionPage />
            </OnboardingGuard>
          </PrivateRoute>
        }
      />
      <Route
        path="/progress"
        element={
          <PrivateRoute>
            <OnboardingGuard>
              <ProgressPage />
            </OnboardingGuard>
          </PrivateRoute>
        }
      />
      <Route
        path="/ai"
        element={
          <PrivateRoute>
            <AIAssistantPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/coaches"
        element={
          <PrivateRoute>
            <CoachPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/coach-dashboard"
        element={
          <PrivateRoute>
            <CoachDashboardPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <PrivateRoute>
            <SettingsPage />
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
