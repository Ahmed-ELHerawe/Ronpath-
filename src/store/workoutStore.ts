import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { WorkoutState, WorkoutLog, WorkoutSet, WeeklyPlan, Exercise } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { useAuthStore } from './authStore'
import { generateWeeklyPlan } from '@/lib/aiHelpers'

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set, get) => ({
      weeklyPlan: null,
      workoutLogs: [],
      activeWorkout: null,
      isGenerating: false,

      generatePlan: async () => {
        const user = useAuthStore.getState().user
        if (!user?.profile) return
        set({ isGenerating: true })
        try {
          const plan = await generateWeeklyPlan(user)
          set({ weeklyPlan: plan, isGenerating: false })
        } catch {
          set({ isGenerating: false })
        }
      },

      startWorkout: (exercises: Exercise[]) => {
        const user = useAuthStore.getState().user
        if (!user) return
        const workout: WorkoutLog = {
          id: uuidv4(),
          userId: user.id,
          date: new Date().toISOString(),
          exercises: exercises.map(ex => ({
            exercise: ex,
            sets: Array.from({ length: ex.sets || 3 }, () => ({
              weight: 0,
              reps: typeof ex.reps === 'number' ? ex.reps : 10,
              completed: false,
            })),
          })),
          duration: 0,
          rating: 0,
        }
        set({ activeWorkout: workout })
      },

      logSet: (exerciseId: string, setIndex: number, setData: WorkoutSet) => {
        const active = get().activeWorkout
        if (!active) return
        const updated = {
          ...active,
          exercises: active.exercises.map(e =>
            e.exercise.id === exerciseId
              ? {
                  ...e,
                  sets: e.sets.map((s, i) => (i === setIndex ? setData : s)),
                }
              : e
          ),
        }
        set({ activeWorkout: updated })
      },

      finishWorkout: (rating, notes, mood) => {
        const active = get().activeWorkout
        if (!active) return
        const finished: WorkoutLog = {
          ...active,
          rating,
          notes,
          mood,
          duration: Math.round(
            (Date.now() - new Date(active.date).getTime()) / 60000
          ),
        }
        set(state => ({
          workoutLogs: [finished, ...state.workoutLogs],
          activeWorkout: null,
        }))
      },

      addWorkoutLog: (log: WorkoutLog) => {
        set(state => ({ workoutLogs: [log, ...state.workoutLogs] }))
      },
    }),
    {
      name: 'ironpath-workout',
      partialize: state => ({
        weeklyPlan: state.weeklyPlan,
        workoutLogs: state.workoutLogs,
      }),
    }
  )
)
