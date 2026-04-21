# 🏋️ IronPath — AI-Powered Personal Fitness Platform

A full-featured fitness web app built with **React + Vite + TypeScript + Tailwind + Zustand + Formik + React Router**.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open browser
http://localhost:5173
```

---

## 🛠 Tech Stack

| Tech | Usage |
|------|-------|
| **React 18** | UI framework |
| **Vite** | Build tool & dev server |
| **TypeScript** | Type safety |
| **Tailwind CSS** | Styling |
| **Zustand** | Global state management (auth, workout, nutrition, chat) |
| **Formik + Yup** | Form handling & validation |
| **React Router v6** | Client-side routing |
| **Framer Motion** | Animations |
| **Recharts** | Progress charts |
| **TanStack Query** | Server state (ready to use) |
| **Anthropic Claude API** | AI workout plans, nutrition plans, chat assistant |

---

## 📁 Project Structure

```
src/
├── types/           # TypeScript types for all entities
├── store/           # Zustand stores
│   ├── authStore.ts      # Auth, user profile, theme
│   ├── workoutStore.ts   # Weekly plans, workout logs
│   └── otherStores.ts    # Nutrition, Progress, AI Chat
├── lib/
│   ├── aiHelpers.ts      # Claude API integration
│   └── utils.ts          # Utility functions
├── pages/           # Route pages
│   ├── LandingPage.tsx
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── OnboardingPage.tsx    # Multi-step onboarding + theme picker
│   ├── DashboardPage.tsx
│   ├── WorkoutPage.tsx
│   ├── ActiveWorkoutPage.tsx # Live workout tracker
│   ├── NutritionPage.tsx     # Nutrition + ingredient analyzer
│   ├── ProgressPage.tsx      # Charts & body tracking
│   ├── AIAssistantPage.tsx   # Chat with Claude
│   ├── CoachPage.tsx         # Browse & subscribe to coaches
│   ├── CoachDashboardPage.tsx # Coach's client management
│   ├── SettingsPage.tsx      # Theme customization
│   └── ProfilePage.tsx
└── components/
    └── ui/
        └── Layout.tsx        # Sidebar + mobile nav
```

---

## ✨ Features

### User
- ✅ Email/password auth (localStorage-based, per-user data)
- ✅ Multi-step onboarding (theme picker + body stats + goal + equipment)
- ✅ Custom dashboard theme (accent color + background color)
- ✅ AI-generated weekly workout plan (via Claude API)
- ✅ Interactive workout tracker with set logging, rest timer, mood rating
- ✅ Nutrition plan with macro calculator and meal suggestions
- ✅ Kitchen ingredient analyzer — input ingredients, get calorie/macro breakdown
- ✅ Water intake tracker
- ✅ Progress tracking with weight/body fat charts
- ✅ AI chat assistant (Claude AI, context-aware)
- ✅ Coach marketplace (browse, subscribe)

### Coach
- ✅ Coach account type during registration
- ✅ Coach dashboard with client management
- ✅ Client progress overview

---

## 🎨 Theme System

Each user picks their own accent color and background color during onboarding and in Settings. The theme is saved per-user in localStorage and applied via CSS variables and inline styles.

---

## 🤖 AI Integration

The AI features use **Claude claude-sonnet-4-20250514** via the Anthropic API:

1. **Workout Plan Generator** — Takes user stats and generates a 7-day JSON plan
2. **Nutrition Plan** — Calculates TDEE and generates a macro-split meal plan  
3. **Ingredient Analyzer** — Parses ingredients and returns nutritional breakdown
4. **AI Chat Coach** — Context-aware fitness assistant with conversation history

All AI calls have mock fallbacks in case the API is unavailable.

---

## 🔧 Extending

### Add a new page
1. Create `src/pages/YourPage.tsx`
2. Add route in `src/App.tsx`
3. Add nav link in `src/components/ui/Layout.tsx`

### Add new store state
Edit the relevant store in `src/store/` or create a new one with Zustand `create()`.

### Connect a real backend
Replace `localStorage` logic in `authStore.ts` with API calls, and replace the `generateWeeklyPlan` mock in `aiHelpers.ts` with your own API.

---

## 📦 Build for Production

```bash
npm run build
# Output in ./dist
```
