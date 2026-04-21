import Layout from '@/components/ui/Layout'
import { useAuthStore } from '@/store/authStore'
import { useChatStore } from '@/store/otherStores'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Send, Trash2, Zap } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { formatTime } from '@/lib/utils'

const QUICK_PROMPTS = [
  'Give me a quick 10-min warm-up routine',
  'What should I eat before a workout?',
  'How many calories should I eat to build muscle?',
  'Explain progressive overload',
  'How do I fix muscle imbalances?',
  'Best exercises for abs at home',
]

export default function AIAssistantPage() {
  const { user } = useAuthStore()
  const { messages, isThinking, sendMessage, clearChat } = useChatStore()
  const accent = user?.themeColor || '#f97316'
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isThinking])

  const handleSend = async () => {
    if (!input.trim() || isThinking) return
    const msg = input
    setInput('')
    await sendMessage(msg)
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <Layout>
      <div className="flex flex-col h-full max-h-[calc(100vh-0px)] lg:max-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border bg-dark-card flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${accent}18` }}>
              <Bot size={20} style={{ color: accent }} />
            </div>
            <div>
              <h1 className="text-white font-semibold">IronPath AI Coach</h1>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-gray-500 text-xs">Online · Powered by Claude</span>
              </div>
            </div>
          </div>
          {messages.length > 0 && (
            <button onClick={clearChat} className="btn-ghost flex items-center gap-2 text-xs">
              <Trash2 size={14} /> Clear
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 lg:px-8 py-6 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center mb-6"
                style={{ background: `${accent}18` }}>
                <Bot size={36} style={{ color: accent }} />
              </motion.div>
              <h2 className="text-white text-xl font-semibold mb-2">Your AI Fitness Coach</h2>
              <p className="text-gray-500 text-sm max-w-sm mb-8">
                Ask me anything about training, nutrition, recovery, or your specific goals. I know your profile!
              </p>
              <div className="grid sm:grid-cols-2 gap-2 w-full max-w-lg">
                {QUICK_PROMPTS.map(p => (
                  <button key={p} onClick={() => sendMessage(p)}
                    className="text-left p-3 rounded-xl bg-dark-card border border-dark-border hover:border-gray-600 transition-all text-sm text-gray-400 hover:text-white">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          <AnimatePresence>
            {messages.map(msg => (
              <motion.div key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>

                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                  msg.role === 'user' ? 'text-white' : ''
                }`}
                  style={msg.role === 'user'
                    ? { background: accent }
                    : { background: `${accent}18` }}>
                  {msg.role === 'user'
                    ? user?.name?.charAt(0).toUpperCase()
                    : <Bot size={16} style={{ color: accent }} />}
                </div>

                {/* Bubble */}
                <div className={`max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'text-white rounded-tr-sm'
                      : 'bg-dark-card border border-dark-border text-gray-200 rounded-tl-sm'
                  }`}
                    style={msg.role === 'user' ? { background: accent } : {}}>
                    {msg.content}
                  </div>
                  <p className="text-gray-600 text-xs px-1">{formatTime(msg.timestamp)}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Thinking indicator */}
          {isThinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${accent}18` }}>
                <Bot size={16} style={{ color: accent }} />
              </div>
              <div className="bg-dark-card border border-dark-border px-4 py-3 rounded-2xl rounded-tl-sm">
                <div className="flex gap-1 items-center">
                  {[0, 0.15, 0.3].map((delay, i) => (
                    <motion.span key={i} className="w-2 h-2 rounded-full"
                      style={{ background: accent }}
                      animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.1, 0.8] }}
                      transition={{ repeat: Infinity, duration: 1, delay }} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="flex-shrink-0 px-4 lg:px-8 py-4 border-t border-dark-border bg-dark-card">
          <div className="flex gap-3 max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask your AI coach anything..."
                className="input resize-none pr-12 py-3"
                rows={1}
                style={{ minHeight: '48px', maxHeight: '120px' }}
              />
            </div>
            <button onClick={handleSend} disabled={isThinking || !input.trim()}
              className="w-12 h-12 flex items-center justify-center rounded-xl text-white transition-all hover:opacity-90 disabled:opacity-40 flex-shrink-0"
              style={{ background: accent }}>
              <Send size={18} />
            </button>
          </div>
          <p className="text-center text-gray-600 text-xs mt-2">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </Layout>
  )
}
