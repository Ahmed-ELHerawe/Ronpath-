// ─── User & Auth ────────────────────────────────────────────────────────────
export type UserRole = 'user' | 'coach' | 'admin'
export type FitnessGoal = 'build_muscle' | 'lose_fat' | 'maintain' | 'improve_endurance'
export type FitnessLevel = 'beginner' | 'intermediate' | 'advanced'
export type Equipment = 'none' | 'dumbbells' | 'barbell' | 'gym' | 'resistance_bands'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  avatar?: string
  createdAt: string
  themeColor: string
  themeBg: string
  profile?: UserProfile
  subscription?: 'free' | 'pro' | 'coach'
}

export interface UserProfile {
  age: number
  gender: 'male' | 'female' | 'other'
  weight: number         // kg
  height: number         // cm
  bodyFat?: number       // %
  goal: FitnessGoal
  level: FitnessLevel
  equipment: Equipment[]
  targetWeight?: number
  weeklyWorkouts: number
  injuries?: string[]
  bodyStats?: BodyStats
  onboardingDone: boolean
}

export interface BodyStats {
  chest?: number
  waist?: number
  hips?: number
  thigh?: number
  arm?: number
  updatedAt: string
}

// ─── Workout ─────────────────────────────────────────────────────────────────
export type MuscleGroup =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps'
  | 'forearms' | 'core' | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'full_body'

export interface Exercise {
  id: string
  name: string
  muscleGroups: MuscleGroup[]
  equipment: Equipment[]
  difficulty: FitnessLevel
  instructions: string[]
  videoUrl?: string
  thumbnailUrl?: string
  tips?: string[]
  sets?: number
  reps?: number | string
  duration?: number     // seconds
  restTime?: number     // seconds
}

export interface WorkoutSet {
  weight: number
  reps: number
  rpe?: number          // 1-10 Rate of Perceived Exertion
  completed: boolean
}

export interface WorkoutLog {
  id: string
  userId: string
  date: string
  exercises: {
    exercise: Exercise
    sets: WorkoutSet[]
    notes?: string
  }[]
  duration: number      // minutes
  rating: number        // 1-5
  notes?: string
  mood?: 'terrible' | 'bad' | 'ok' | 'good' | 'great'
  caloriesBurned?: number
}

export interface WeeklyPlan {
  id: string
  userId: string
  weekStart: string
  days: {
    day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'
    isRest: boolean
    focus?: MuscleGroup[]
    exercises: Exercise[]
    completedLogId?: string
  }[]
  generatedAt: string
  aiGenerated: boolean
}

// ─── Nutrition ────────────────────────────────────────────────────────────────
export interface NutritionInfo {
  calories: number
  protein: number   // grams
  carbs: number
  fat: number
  fiber?: number
}

export interface FoodItem {
  id: string
  name: string
  servingSize: number   // grams
  nutrition: NutritionInfo
}

export interface MealLog {
  id: string
  userId: string
  date: string
  meals: {
    type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
    items: { food: FoodItem; quantity: number }[]
  }[]
  totalNutrition: NutritionInfo
  waterIntake?: number  // ml
}

export interface NutritionPlan {
  id: string
  userId: string
  dailyCalories: number
  macros: {
    protein: number
    carbs: number
    fat: number
  }
  meals: {
    type: string
    suggestions: string[]
    timing?: string
  }[]
  notes?: string
  generatedAt: string
}

// ─── Progress ────────────────────────────────────────────────────────────────
export interface ProgressEntry {
  id: string
  userId: string
  date: string
  weight: number
  bodyFat?: number
  measurements?: BodyStats
  photos?: string[]
  notes?: string
}

// ─── Coach ───────────────────────────────────────────────────────────────────
export interface Coach {
  id: string
  userId: string
  name: string
  avatar?: string
  specialties: string[]
  bio: string
  rating: number
  reviewCount: number
  price: number         // per month
  clients: string[]     // user IDs
  verified: boolean
}

export interface CoachSubscription {
  id: string
  userId: string
  coachId: string
  startDate: string
  endDate: string
  status: 'active' | 'paused' | 'cancelled'
  plan: 'basic' | 'premium'
}

export interface CoachMessage {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: string
  read: boolean
}

// ─── AI Chat ─────────────────────────────────────────────────────────────────
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

// ─── Store State ─────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => void
  updateProfile: (data: Partial<UserProfile>) => void
}

export interface RegisterData {
  name: string
  email: string
  password: string
  role?: UserRole
}

export interface WorkoutState {
  weeklyPlan: WeeklyPlan | null
  workoutLogs: WorkoutLog[]
  activeWorkout: WorkoutLog | null
  isGenerating: boolean
  generatePlan: () => Promise<void>
  startWorkout: (exercises: Exercise[]) => void
  logSet: (exerciseId: string, setIndex: number, set: WorkoutSet) => void
  finishWorkout: (rating: number, notes?: string, mood?: WorkoutLog['mood']) => void
  addWorkoutLog: (log: WorkoutLog) => void
}

export interface NutritionState {
  plan: NutritionPlan | null
  mealLogs: MealLog[]
  isGenerating: boolean
  generatePlan: () => Promise<void>
  logMeal: (meal: Omit<MealLog, 'id' | 'userId' | 'totalNutrition'>) => void
}

export interface ProgressState {
  entries: ProgressEntry[]
  addEntry: (entry: Omit<ProgressEntry, 'id' | 'userId'>) => void
}

export interface ChatState {
  messages: ChatMessage[]
  isThinking: boolean
  sendMessage: (content: string) => Promise<void>
  clearChat: () => void
}
