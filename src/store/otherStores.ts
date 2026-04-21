import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { NutritionState, ProgressState, ChatState, MealLog, NutritionInfo, ChatMessage } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { useAuthStore } from './authStore'
import { generateNutritionPlan, askAIAssistant } from '@/lib/aiHelpers'

// ─── Nutrition Store ──────────────────────────────────────────────────────────
export const useNutritionStore = create<NutritionState>()(
  persist(
    (set) => ({
      plan: null,
      mealLogs: [],
      isGenerating: false,

      generatePlan: async () => {
        const user = useAuthStore.getState().user
        if (!user?.profile) return
        set({ isGenerating: true })
        try {
          const plan = await generateNutritionPlan(user)
          set({ plan, isGenerating: false })
        } catch {
          set({ isGenerating: false })
        }
      },

      logMeal: (meal) => {
        const user = useAuthStore.getState().user
        if (!user) return

        const totalNutrition: NutritionInfo = meal.meals.reduce(
          (acc, m) => {
            m.items.forEach(item => {
              const factor = item.quantity / item.food.servingSize
              acc.calories += item.food.nutrition.calories * factor
              acc.protein += item.food.nutrition.protein * factor
              acc.carbs += item.food.nutrition.carbs * factor
              acc.fat += item.food.nutrition.fat * factor
            })
            return acc
          },
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        )

        const log: MealLog = {
          id: uuidv4(),
          userId: user.id,
          totalNutrition,
          ...meal,
        }

        set(state => ({ mealLogs: [log, ...state.mealLogs] }))
      },
    }),
    { name: 'ironpath-nutrition' }
  )
)

// ─── Progress Store ───────────────────────────────────────────────────────────
export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      entries: [],

      addEntry: (entry) => {
        const user = useAuthStore.getState().user
        if (!user) return
        set(state => ({
          entries: [{ id: uuidv4(), userId: user.id, ...entry }, ...state.entries],
        }))
      },
    }),
    { name: 'ironpath-progress' }
  )
)

// ─── Chat Store ───────────────────────────────────────────────────────────────
export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      isThinking: false,

      sendMessage: async (content: string) => {
        const userMsg: ChatMessage = {
          id: uuidv4(),
          role: 'user',
          content,
          timestamp: new Date().toISOString(),
        }

        set(state => ({
          messages: [...state.messages, userMsg],
          isThinking: true,
        }))

        try {
          const user = useAuthStore.getState().user
          const history = get().messages
          const reply = await askAIAssistant(content, history, user)

          const aiMsg: ChatMessage = {
            id: uuidv4(),
            role: 'assistant',
            content: reply,
            timestamp: new Date().toISOString(),
          }

          set(state => ({
            messages: [...state.messages, aiMsg],
            isThinking: false,
          }))
        } catch {
          set({ isThinking: false })
        }
      },

      clearChat: () => set({ messages: [] }),
    }),
    {
      name: 'ironpath-chat',
      partialize: state => ({ messages: state.messages.slice(-50) }),
    }
  )
)
