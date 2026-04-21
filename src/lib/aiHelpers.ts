import { User, WeeklyPlan, NutritionPlan, ChatMessage, Exercise } from '@/types'
import { v4 as uuidv4 } from 'uuid'

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages'

async function callClaude(prompt: string, systemPrompt: string): Promise<string> {
  const res = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!res.ok) throw new Error('API Error')
  const data = await res.json()
  return data.content.map((b: { type: string; text?: string }) => b.type === 'text' ? b.text : '').join('')
}

// ─── Generate Weekly Workout Plan ─────────────────────────────────────────────
export async function generateWeeklyPlan(user: User): Promise<WeeklyPlan> {
  const p = user.profile!
  const system = `You are an expert fitness coach. Always respond ONLY with valid JSON, no markdown, no explanation.`
  const prompt = `Create a weekly workout plan for:
- Age: ${p.age}, Gender: ${p.gender}
- Weight: ${p.weight}kg, Height: ${p.height}cm
- Goal: ${p.goal}, Level: ${p.level}
- Equipment: ${p.equipment.join(', ')}
- Weekly workouts: ${p.weeklyWorkouts}

Return JSON matching this structure exactly:
{
  "days": [
    {
      "day": "Mon",
      "isRest": false,
      "focus": ["chest","triceps"],
      "exercises": [
        {
          "id": "uuid",
          "name": "Exercise Name",
          "muscleGroups": ["chest"],
          "equipment": ["barbell"],
          "difficulty": "beginner",
          "sets": 3,
          "reps": 10,
          "restTime": 60,
          "instructions": ["Step 1", "Step 2"],
          "tips": ["Tip 1"]
        }
      ]
    }
  ]
}
Include all 7 days. Rest days have isRest:true and empty exercises array.`

  try {
    const raw = await callClaude(prompt, system)
    const json = JSON.parse(raw.replace(/```json|```/g, '').trim())
    return {
      id: uuidv4(),
      userId: user.id,
      weekStart: new Date().toISOString(),
      days: json.days,
      generatedAt: new Date().toISOString(),
      aiGenerated: true,
    }
  } catch {
    return getMockWeeklyPlan(user.id)
  }
}

// ─── Generate Nutrition Plan ──────────────────────────────────────────────────
export async function generateNutritionPlan(user: User): Promise<NutritionPlan> {
  const p = user.profile!
  // Calculate BMR (Mifflin-St Jeor)
  const bmr = p.gender === 'male'
    ? 10 * p.weight + 6.25 * p.height - 5 * p.age + 5
    : 10 * p.weight + 6.25 * p.height - 5 * p.age - 161
  const tdee = bmr * 1.55 // moderate activity
  const calories = p.goal === 'build_muscle' ? tdee + 300
    : p.goal === 'lose_fat' ? tdee - 400 : tdee

  const system = `You are a certified nutritionist. Respond ONLY with valid JSON, no markdown.`
  const prompt = `Create a nutrition plan for:
- Calories: ${Math.round(calories)}/day, Goal: ${p.goal}
- Weight: ${p.weight}kg, Activity: moderate

Return JSON:
{
  "dailyCalories": ${Math.round(calories)},
  "macros": { "protein": 150, "carbs": 200, "fat": 65 },
  "meals": [
    { "type": "Breakfast", "suggestions": ["Oats with protein", "Eggs"], "timing": "7-9 AM" },
    { "type": "Lunch", "suggestions": ["Chicken rice", "Salad"], "timing": "12-2 PM" },
    { "type": "Dinner", "suggestions": ["Fish vegetables", "Quinoa"], "timing": "6-8 PM" },
    { "type": "Snack", "suggestions": ["Protein bar", "Fruits"], "timing": "Between meals" }
  ],
  "notes": "Drink 3L water daily"
}`

  try {
    const raw = await callClaude(prompt, system)
    const json = JSON.parse(raw.replace(/```json|```/g, '').trim())
    return { id: uuidv4(), userId: user.id, generatedAt: new Date().toISOString(), ...json }
  } catch {
    return getMockNutritionPlan(user.id, Math.round(calories))
  }
}

// ─── AI Assistant ─────────────────────────────────────────────────────────────
export async function askAIAssistant(
  message: string,
  history: ChatMessage[],
  user: User | null
): Promise<string> {
  const system = `You are IronPath AI — an expert fitness coach, nutritionist, and personal trainer.
${user ? `User info: Name: ${user.name}, Goal: ${user.profile?.goal}, Level: ${user.profile?.level}` : ''}
Be friendly, motivating, and specific. Use Arabic if the user writes in Arabic.
Keep responses concise but helpful. Use emojis occasionally.`

  const res = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system,
      messages: [
        ...history.slice(-10).map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: message },
      ],
    }),
  })

  if (!res.ok) throw new Error('API error')
  const data = await res.json()
  return data.content.map((b: { type: string; text?: string }) => b.type === 'text' ? b.text : '').join('')
}

// ─── Calculate Nutrition from Ingredients ────────────────────────────────────
export async function analyzeIngredients(ingredients: string): Promise<string> {
  const system = `You are a nutritionist. Respond ONLY with valid JSON.`
  const prompt = `Calculate nutrition for these ingredients: ${ingredients}
Return JSON: {
  "dishes": [
    {
      "name": "Dish name",
      "ingredients": ["item1", "item2"],
      "nutrition": { "calories": 350, "protein": 25, "carbs": 40, "fat": 8 },
      "servings": 2
    }
  ],
  "totalPerServing": { "calories": 350, "protein": 25, "carbs": 40, "fat": 8 }
}`
  try {
    const raw = await callClaude(prompt, system)
    return raw
  } catch {
    return JSON.stringify({ error: 'Could not analyze ingredients' })
  }
}

// ─── Mock Data Fallbacks ──────────────────────────────────────────────────────
function getMockWeeklyPlan(userId: string): WeeklyPlan {
  const exercises: Exercise[] = [
    {
      id: uuidv4(), name: 'Bench Press', muscleGroups: ['chest', 'triceps'],
      equipment: ['barbell'], difficulty: 'intermediate', sets: 4, reps: 8, restTime: 90,
      instructions: ['Lie flat on bench', 'Grip bar shoulder width', 'Lower to chest', 'Press up'],
      tips: ['Keep back flat', 'Control the descent'],
    },
    {
      id: uuidv4(), name: 'Squat', muscleGroups: ['quads', 'glutes', 'hamstrings'],
      equipment: ['barbell'], difficulty: 'intermediate', sets: 4, reps: 8, restTime: 120,
      instructions: ['Stand with bar on shoulders', 'Feet shoulder width', 'Squat down', 'Drive up'],
      tips: ['Keep chest up', 'Knees tracking toes'],
    },
    {
      id: uuidv4(), name: 'Pull-ups', muscleGroups: ['back', 'biceps'],
      equipment: ['none'], difficulty: 'intermediate', sets: 3, reps: '8-10', restTime: 90,
      instructions: ['Hang from bar', 'Pull chest to bar', 'Lower with control'],
      tips: ['Full range of motion'],
    },
    {
      id: uuidv4(), name: 'Overhead Press', muscleGroups: ['shoulders', 'triceps'],
      equipment: ['barbell'], difficulty: 'intermediate', sets: 3, reps: 10, restTime: 90,
      instructions: ['Stand with bar at shoulders', 'Press overhead', 'Lower with control'],
      tips: ['Brace core', 'Don\'t hyperextend'],
    },
    {
      id: uuidv4(), name: 'Deadlift', muscleGroups: ['back', 'hamstrings', 'glutes'],
      equipment: ['barbell'], difficulty: 'intermediate', sets: 3, reps: 5, restTime: 180,
      instructions: ['Bar over mid-foot', 'Hip hinge to grip', 'Drive through heels', 'Lock out'],
      tips: ['Keep bar close', 'Neutral spine'],
    },
  ]

  return {
    id: uuidv4(), userId,
    weekStart: new Date().toISOString(),
    generatedAt: new Date().toISOString(),
    aiGenerated: false,
    days: [
      { day: 'Mon', isRest: false, focus: ['chest', 'triceps'], exercises: [exercises[0], exercises[3]] },
      { day: 'Tue', isRest: false, focus: ['back', 'biceps'], exercises: [exercises[2], exercises[4]] },
      { day: 'Wed', isRest: true, focus: [], exercises: [] },
      { day: 'Thu', isRest: false, focus: ['quads', 'glutes'], exercises: [exercises[1]] },
      { day: 'Fri', isRest: false, focus: ['shoulders', 'core'], exercises: [exercises[3]] },
      { day: 'Sat', isRest: false, focus: ['full_body'], exercises: [exercises[0], exercises[1], exercises[2]] },
      { day: 'Sun', isRest: true, focus: [], exercises: [] },
    ],
  }
}

function getMockNutritionPlan(userId: string, calories: number): NutritionPlan {
  return {
    id: uuidv4(), userId,
    dailyCalories: calories,
    macros: {
      protein: Math.round(calories * 0.3 / 4),
      carbs: Math.round(calories * 0.4 / 4),
      fat: Math.round(calories * 0.3 / 9),
    },
    meals: [
      { type: 'Breakfast', suggestions: ['Oatmeal with banana', 'Scrambled eggs', 'Greek yogurt'], timing: '7-9 AM' },
      { type: 'Lunch', suggestions: ['Grilled chicken & rice', 'Tuna salad', 'Lentil soup'], timing: '12-2 PM' },
      { type: 'Dinner', suggestions: ['Salmon with vegetables', 'Beef stir-fry', 'Quinoa bowl'], timing: '6-8 PM' },
      { type: 'Snack', suggestions: ['Protein shake', 'Almonds', 'Apple with PB'], timing: 'Between meals' },
    ],
    notes: 'Drink at least 3 liters of water daily. Eat every 3-4 hours.',
    generatedAt: new Date().toISOString(),
  }
}
