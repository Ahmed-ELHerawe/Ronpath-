import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(date))
}

export function formatTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

export function calculateBMI(weight: number, height: number): number {
  return +(weight / Math.pow(height / 100, 2)).toFixed(1)
}

export function getBMICategory(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-400' }
  if (bmi < 25) return { label: 'Normal', color: 'text-emerald-400' }
  if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-400' }
  return { label: 'Obese', color: 'text-red-400' }
}

export function calculateTDEE(
  weight: number, height: number, age: number,
  gender: 'male' | 'female' | 'other', activityLevel = 1.55
): number {
  const bmr = gender === 'male'
    ? 10 * weight + 6.25 * height - 5 * age + 5
    : 10 * weight + 6.25 * height - 5 * age - 161
  return Math.round(bmr * activityLevel)
}

export function getGoalLabel(goal: string): string {
  const map: Record<string, string> = {
    build_muscle: '💪 Build Muscle',
    lose_fat: '🔥 Lose Fat',
    maintain: '⚖️ Maintain',
    improve_endurance: '🏃 Improve Endurance',
  }
  return map[goal] || goal
}

export function getLevelLabel(level: string): string {
  const map: Record<string, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced',
  }
  return map[level] || level
}

export function getMuscleLabel(muscle: string): string {
  const map: Record<string, string> = {
    chest: 'Chest', back: 'Back', shoulders: 'Shoulders',
    biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms',
    core: 'Core', quads: 'Quads', hamstrings: 'Hamstrings',
    glutes: 'Glutes', calves: 'Calves', full_body: 'Full Body',
  }
  return map[muscle] || muscle
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null
}

export function applyTheme(accentColor: string, bgColor: string) {
  const root = document.documentElement
  root.style.setProperty('--accent', accentColor)
  const rgb = hexToRgb(accentColor)
  if (rgb) {
    root.style.setProperty('--accent-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`)
  }
  document.body.style.backgroundColor = bgColor
}

export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + '...' : str
}

export function pluralize(n: number, singular: string, plural: string): string {
  return `${n} ${n === 1 ? singular : plural}`
}
