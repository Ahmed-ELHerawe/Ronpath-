import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { useNutritionStore } from '@/store/otherStores'
import { motion } from 'framer-motion'
import { Salad, RefreshCw, Zap, ChefHat, Apple, Droplets, Calculator } from 'lucide-react'
import { useState } from 'react'
import { analyzeIngredients } from '@/lib/aiHelpers'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import toast from 'react-hot-toast'

export default function NutritionPage() {
  const { user } = useAuthStore()
  const { plan, isGenerating, generatePlan } = useNutritionStore()
  const accent = user?.themeColor || '#f97316'

  const [ingredients, setIngredients] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<{
    dishes?: { name: string; nutrition: { calories: number; protein: number; carbs: number; fat: number }; servings: number }[]
    totalPerServing?: { calories: number; protein: number; carbs: number; fat: number }
    error?: string
  } | null>(null)
  const [water, setWater] = useState(0)

  const handleAnalyze = async () => {
    if (!ingredients.trim()) { toast.error('Enter ingredients first'); return }
    setAnalyzing(true)
    try {
      const raw = await analyzeIngredients(ingredients)
      const result = JSON.parse(raw.replace(/```json|```/g, '').trim())
      setAnalysisResult(result)
    } catch {
      toast.error('Could not analyze ingredients')
    }
    setAnalyzing(false)
  }

  const macroData = plan ? [
    { name: 'Protein', value: plan.macros.protein * 4, color: '#f97316' },
    { name: 'Carbs', value: plan.macros.carbs * 4, color: '#0ea5e9' },
    { name: 'Fat', value: plan.macros.fat * 9, color: '#a855f7' },
  ] : []

  return (
    <Layout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl tracking-wide text-white">NUTRITION</h1>
            <p className="text-gray-500 text-sm mt-1">Your personalized diet plan</p>
          </div>
          <button onClick={generatePlan} disabled={isGenerating} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw size={16} className={isGenerating ? 'animate-spin' : ''} style={{ color: accent }} />
            {isGenerating ? 'Generating...' : 'Regenerate Plan'}
          </button>
        </motion.div>

        {/* No plan */}
        {!plan && !isGenerating && (
          <div className="card p-12 text-center">
            <Salad size={48} className="mx-auto mb-4 text-gray-600" />
            <h2 className="text-white text-xl font-semibold mb-2">No nutrition plan yet</h2>
            <p className="text-gray-500 text-sm mb-6">Get a personalized diet plan based on your goals</p>
            <button onClick={generatePlan} className="btn-primary flex items-center gap-2 mx-auto">
              <Zap size={16} /> Generate Plan
            </button>
          </div>
        )}

        {isGenerating && (
          <div className="card p-12 text-center">
            <div className="w-12 h-12 border-2 border-dark-border rounded-full mx-auto mb-4"
              style={{ borderTopColor: accent, animation: 'spin 1s linear infinite' }} />
            <p className="text-white font-medium">Calculating your nutrition plan...</p>
          </div>
        )}

        {plan && !isGenerating && (
          <>
            {/* Calories + Macros */}
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Calorie card */}
              <div className="stat-card">
                <p className="stat-label flex items-center gap-2"><Apple size={14} /> Daily Calories</p>
                <p className="stat-value" style={{ color: accent }}>{plan.dailyCalories}</p>
                <p className="text-gray-600 text-xs">kcal/day</p>
              </div>
              <div className="stat-card">
                <p className="stat-label flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-fire-500 inline-block" /> Protein
                </p>
                <p className="stat-value text-fire-400">{plan.macros.protein}g</p>
                <p className="text-gray-600 text-xs">{Math.round(plan.macros.protein * 4)} kcal</p>
              </div>
              <div className="stat-card">
                <p className="stat-label">Macros Split</p>
                <ResponsiveContainer width="100%" height={80}>
                  <PieChart>
                    <Pie data={macroData} cx="50%" cy="50%" innerRadius={25} outerRadius={38}
                      dataKey="value" paddingAngle={3}>
                      {macroData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `${Math.round(v)} kcal`}
                      contentStyle={{ background: '#141414', border: '1px solid #2a2a2a', borderRadius: '8px', fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex gap-3 justify-center text-xs">
                  {macroData.map(m => (
                    <span key={m.name} className="flex items-center gap-1 text-gray-400">
                      <span className="w-2 h-2 rounded-full" style={{ background: m.color }} />
                      {m.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Macro bars */}
            <div className="card p-6 space-y-4">
              <h2 className="text-white font-semibold">Daily Macros</h2>
              {[
                { name: 'Protein', val: plan.macros.protein, unit: 'g', color: '#f97316', pct: 30 },
                { name: 'Carbohydrates', val: plan.macros.carbs, unit: 'g', color: '#0ea5e9', pct: 40 },
                { name: 'Fat', val: plan.macros.fat, unit: 'g', color: '#a855f7', pct: 30 },
              ].map(macro => (
                <div key={macro.name}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-gray-300">{macro.name}</span>
                    <span className="text-white font-medium font-mono">{macro.val}g · {Math.round(macro.val * (macro.name === 'Fat' ? 9 : 4))} kcal</span>
                  </div>
                  <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full"
                      initial={{ width: 0 }} animate={{ width: `${macro.pct}%` }}
                      transition={{ duration: 1, delay: 0.3 }}
                      style={{ background: macro.color }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Meal Plan */}
            <div className="card p-6">
              <h2 className="text-white font-semibold mb-5 flex items-center gap-2">
                <ChefHat size={18} style={{ color: accent }} /> Meal Plan
              </h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {plan.meals.map((meal) => (
                  <div key={meal.type} className="bg-dark-800 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-white font-medium">{meal.type}</p>
                      {meal.timing && (
                        <span className="text-xs text-gray-500 bg-dark-card px-2 py-0.5 rounded-full">{meal.timing}</span>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      {meal.suggestions.map((s, i) => (
                        <p key={i} className="text-gray-400 text-sm flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: accent }} />
                          {s}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              {plan.notes && (
                <div className="mt-4 p-3 bg-dark-800 rounded-xl border-l-2" style={{ borderColor: accent }}>
                  <p className="text-gray-400 text-sm">💡 {plan.notes}</p>
                </div>
              )}
            </div>

            {/* Water Tracker */}
            <div className="card p-6">
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Droplets size={18} className="text-blue-400" /> Water Intake
              </h2>
              <div className="flex items-center gap-4">
                <div className="flex-1 h-4 bg-dark-800 rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full bg-blue-500"
                    animate={{ width: `${(water / 3000) * 100}%` }} transition={{ duration: 0.5 }} />
                </div>
                <p className="text-white font-mono font-medium">{water}ml / 3000ml</p>
              </div>
              <div className="flex gap-2 mt-4">
                {[250, 500, 750].map(ml => (
                  <button key={ml} onClick={() => setWater(w => Math.min(3000, w + ml))}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition-colors">
                    +{ml}ml
                  </button>
                ))}
                <button onClick={() => setWater(0)}
                  className="px-4 py-2.5 rounded-xl text-sm text-gray-500 bg-dark-800 hover:bg-dark-border transition-colors">
                  Reset
                </button>
              </div>
            </div>
          </>
        )}

        {/* AI Ingredient Analyzer */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card p-6">
          <h2 className="text-white font-semibold mb-2 flex items-center gap-2">
            <Calculator size={18} style={{ color: accent }} /> Kitchen Ingredient Analyzer
          </h2>
          <p className="text-gray-500 text-sm mb-4">Tell me what's in your fridge, I'll calculate nutrition and suggest dishes</p>

          <textarea
            value={ingredients}
            onChange={e => setIngredients(e.target.value)}
            placeholder="e.g. 200g chicken breast, 1 cup rice, 2 eggs, broccoli, olive oil..."
            className="input resize-none mb-4" rows={3}
          />
          <button onClick={handleAnalyze} disabled={analyzing}
            className="btn-primary flex items-center gap-2">
            {analyzing ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
            ) : (
              <><Zap size={16} /> Analyze Ingredients</>
            )}
          </button>

          {analysisResult && !analysisResult.error && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-4">
              {analysisResult.dishes?.map((dish, i) => (
                <div key={i} className="bg-dark-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-white font-medium">{dish.name}</p>
                    <span className="text-gray-500 text-xs">{dish.servings} servings</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'Calories', val: dish.nutrition.calories, unit: 'kcal', color: accent },
                      { label: 'Protein', val: dish.nutrition.protein, unit: 'g', color: '#f97316' },
                      { label: 'Carbs', val: dish.nutrition.carbs, unit: 'g', color: '#0ea5e9' },
                      { label: 'Fat', val: dish.nutrition.fat, unit: 'g', color: '#a855f7' },
                    ].map(n => (
                      <div key={n.label} className="text-center bg-dark-card rounded-lg p-2">
                        <p className="font-mono font-semibold text-sm" style={{ color: n.color }}>{n.val}</p>
                        <p className="text-gray-500 text-xs">{n.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {analysisResult.totalPerServing && (
                <div className="p-3 border border-dark-border rounded-xl">
                  <p className="text-gray-400 text-xs mb-1">Total per serving:</p>
                  <p className="text-white font-mono text-sm">
                    {analysisResult.totalPerServing.calories} kcal · {analysisResult.totalPerServing.protein}g protein ·{' '}
                    {analysisResult.totalPerServing.carbs}g carbs · {analysisResult.totalPerServing.fat}g fat
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </Layout>
  )
}
