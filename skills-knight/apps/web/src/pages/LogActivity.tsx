import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useUiStore } from '../stores/uiStore'
import { useUserStore } from '../stores/userStore'
import type { SkillCategory, EffortLevel } from '../types'

const SKILL_CATEGORIES = [
  { id: 'SCIENCE' as SkillCategory, label: 'Science', icon: '🔬', color: 'bg-cyan-500/20 border-cyan-500', textColor: 'text-cyan-400' },
  { id: 'TECHNOLOGY' as SkillCategory, label: 'Tech & Logic', icon: '💻', color: 'bg-violet-500/20 border-violet-500', textColor: 'text-violet-400' },
  { id: 'CREATIVE' as SkillCategory, label: 'Creative', icon: '🎨', color: 'bg-pink-500/20 border-pink-500', textColor: 'text-pink-400' },
  { id: 'HUMANITIES' as SkillCategory, label: 'Humanities', icon: '📚', color: 'bg-orange-500/20 border-orange-500', textColor: 'text-orange-400' },
  { id: 'LANGUAGES' as SkillCategory, label: 'Languages', icon: '🌍', color: 'bg-emerald-500/20 border-emerald-500', textColor: 'text-emerald-400' },
  { id: 'SOCIAL' as SkillCategory, label: 'Social', icon: '🤝', color: 'bg-blue-500/20 border-blue-500', textColor: 'text-blue-400' },
  { id: 'SPORT' as SkillCategory, label: 'Sport', icon: '⚡', color: 'bg-yellow-500/20 border-yellow-500', textColor: 'text-yellow-400' },
  { id: 'PRACTICAL' as SkillCategory, label: 'Practical', icon: '🛠️', color: 'bg-lime-500/20 border-lime-500', textColor: 'text-lime-400' },
]

const EFFORT_LEVELS = [
  { id: 'LIGHT' as EffortLevel, label: 'Light', description: '5–30 min', points: 10, icon: '⚡' },
  { id: 'MEDIUM' as EffortLevel, label: 'Medium', description: '30–90 min', points: 25, icon: '🔥' },
  { id: 'DEEP' as EffortLevel, label: 'Deep focus', description: '90+ min or a big achievement', points: 50, icon: '💎' },
]

const MOOD_TAGS = ['Focused 🎯', 'Tired but tried 😤', 'In the zone 🌊', 'Distracted 😅', 'Excited 🚀', 'Curious 🤔']

interface FormState {
  skillCategory: SkillCategory | ''
  subSkill: string
  effortLevel: EffortLevel | ''
  description: string
  enjoymentRating: number
  moodTag: string
}

export function LogActivity() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<FormState>({
    skillCategory: '',
    subSkill: '',
    effortLevel: '',
    description: '',
    enjoymentRating: 0,
    moodTag: '',
  })
  const [result, setResult] = useState<any>(null)

  const navigate = useNavigate()
  const { setPointsToast, setLevelUp } = useUiStore()
  const { updateXp } = useUserStore()
  const qc = useQueryClient()

  const logMutation = useMutation({
    mutationFn: api.createLog,
    onSuccess: (data) => {
      setResult(data)
      setStep(4)
      setPointsToast(data.pointsAwarded)
      updateXp(data.newTotalXp, data.newLevel)
      if (data.leveledUp) setLevelUp(data.newLevel)
      qc.invalidateQueries({ queryKey: ['skillStats'] })
      qc.invalidateQueries({ queryKey: ['quest', 'daily'] })
      qc.invalidateQueries({ queryKey: ['insights'] })
    },
  })

  const canAdvanceStep1 = form.skillCategory !== ''
  const canAdvanceStep2 = form.subSkill.trim() !== '' && form.effortLevel !== ''

  return (
    <div className="min-h-screen bg-night-950 text-white">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-12 pb-4">
        <button onClick={() => step > 1 && step < 4 ? setStep(s => s - 1) : navigate(-1)} className="text-night-600 text-2xl">←</button>
        <div className="flex-1">
          <h1 className="font-display text-xl text-white">Log Activity</h1>
        </div>
      </div>

      {/* Progress bar */}
      {step < 4 && (
        <div className="flex gap-1 px-4 pb-4">
          {[1, 2, 3].map(i => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${step >= i ? 'bg-gold-400' : 'bg-night-700'}`} />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* Step 1: Category */}
        {step === 1 && (
          <motion.div
            key="s1"
            className="px-4"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
          >
            <h2 className="font-display text-2xl mb-1">What did you work on?</h2>
            <p className="text-night-600 font-body text-sm mb-5">Pick the skill category that fits best.</p>
            <div className="grid grid-cols-2 gap-3">
              {SKILL_CATEGORIES.map((cat) => (
                <motion.button
                  key={cat.id}
                  className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all ${
                    form.skillCategory === cat.id ? cat.color : 'bg-night-800/50 border-night-700'
                  }`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setForm(f => ({ ...f, skillCategory: cat.id }))
                  }}
                >
                  <span className="text-3xl">{cat.icon}</span>
                  <span className={`text-sm font-semibold font-body ${form.skillCategory === cat.id ? cat.textColor : 'text-white'}`}>
                    {cat.label}
                  </span>
                </motion.button>
              ))}
            </div>
            <motion.button
              className="w-full mt-6 bg-gold-400 text-night-950 font-display text-xl py-4 rounded-3xl disabled:opacity-40"
              disabled={!canAdvanceStep1}
              whileTap={{ scale: 0.97 }}
              onClick={() => setStep(2)}
            >
              Next →
            </motion.button>
          </motion.div>
        )}

        {/* Step 2: Sub-skill + effort */}
        {step === 2 && (
          <motion.div
            key="s2"
            className="px-4"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
          >
            <h2 className="font-display text-2xl mb-1">Tell us more</h2>
            <p className="text-night-600 font-body text-sm mb-5">What specifically did you do?</p>

            <input
              className="w-full bg-night-800 border border-night-700 rounded-2xl px-4 py-3 text-white font-body placeholder:text-night-600 focus:outline-none focus:border-gold-400 mb-4"
              placeholder="e.g. Algebra homework, Spanish vocab, Oil painting..."
              value={form.subSkill}
              onChange={e => setForm(f => ({ ...f, subSkill: e.target.value }))}
              maxLength={100}
            />

            <textarea
              className="w-full bg-night-800 border border-night-700 rounded-2xl px-4 py-3 text-white font-body placeholder:text-night-600 focus:outline-none focus:border-gold-400 resize-none mb-4"
              placeholder="Optional: what did you actually do? (stays private)"
              rows={3}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              maxLength={500}
            />

            <h3 className="font-display text-lg mb-3">How hard did you push?</h3>
            <div className="space-y-2 mb-6">
              {EFFORT_LEVELS.map((e) => (
                <motion.button
                  key={e.id}
                  className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all ${
                    form.effortLevel === e.id ? 'border-gold-400 bg-gold-400/10' : 'border-night-700 bg-night-800'
                  }`}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setForm(f => ({ ...f, effortLevel: e.id }))}
                >
                  <span className="text-2xl">{e.icon}</span>
                  <div className="text-left flex-1">
                    <p className="font-semibold font-body text-white">{e.label}</p>
                    <p className="text-xs text-night-600 font-body">{e.description}</p>
                  </div>
                  <span className="text-gold-400 font-display">+{e.points}</span>
                </motion.button>
              ))}
            </div>

            <motion.button
              className="w-full bg-gold-400 text-night-950 font-display text-xl py-4 rounded-3xl disabled:opacity-40"
              disabled={!canAdvanceStep2}
              whileTap={{ scale: 0.97 }}
              onClick={() => setStep(3)}
            >
              Next →
            </motion.button>
          </motion.div>
        )}

        {/* Step 3: Enjoyment + mood */}
        {step === 3 && (
          <motion.div
            key="s3"
            className="px-4"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
          >
            <h2 className="font-display text-2xl mb-1">How did it feel?</h2>
            <p className="text-night-600 font-body text-sm mb-6">Optional — helps your AI coach understand you better.</p>

            <h3 className="font-display text-lg mb-3">Enjoyment</h3>
            <div className="flex gap-3 mb-6">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  className="text-3xl"
                  whileTap={{ scale: 0.8 }}
                  onClick={() => setForm(f => ({ ...f, enjoymentRating: star }))}
                >
                  {star <= form.enjoymentRating ? '⭐' : '☆'}
                </motion.button>
              ))}
            </div>

            <h3 className="font-display text-lg mb-3">Mood tag</h3>
            <div className="flex flex-wrap gap-2 mb-8">
              {MOOD_TAGS.map((tag) => (
                <motion.button
                  key={tag}
                  className={`px-3 py-1.5 rounded-full text-sm font-body border transition-all ${
                    form.moodTag === tag ? 'bg-gold-400/20 border-gold-400 text-gold-400' : 'bg-night-800 border-night-700 text-night-600'
                  }`}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setForm(f => ({ ...f, moodTag: f.moodTag === tag ? '' : tag }))}
                >
                  {tag}
                </motion.button>
              ))}
            </div>

            <motion.button
              className="w-full bg-gold-400 text-night-950 font-display text-xl py-4 rounded-3xl disabled:opacity-40"
              disabled={logMutation.isPending}
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                if (!form.skillCategory || !form.effortLevel) return
                logMutation.mutate({
                  skillCategory: form.skillCategory,
                  subSkill: form.subSkill,
                  effortLevel: form.effortLevel,
                  description: form.description || undefined,
                  enjoymentRating: form.enjoymentRating || undefined,
                  moodTag: form.moodTag || undefined,
                })
              }}
            >
              {logMutation.isPending ? 'Logging...' : 'Log it! ⚔️'}
            </motion.button>

            <motion.button
              className="w-full mt-3 text-night-600 font-body text-sm py-2"
              onClick={() => {
                if (!form.skillCategory || !form.effortLevel) return
                logMutation.mutate({
                  skillCategory: form.skillCategory,
                  subSkill: form.subSkill,
                  effortLevel: form.effortLevel,
                  description: form.description || undefined,
                })
              }}
            >
              Skip and log →
            </motion.button>
          </motion.div>
        )}

        {/* Step 4: Success */}
        {step === 4 && result && (
          <motion.div
            key="s4"
            className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <motion.div
              className="text-7xl mb-4"
              animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6 }}
            >
              ⚔️
            </motion.div>
            <h2 className="font-display text-3xl text-gold-400 mb-2">Quest Logged!</h2>
            <div className="bg-gold-400/10 border border-gold-400/30 rounded-3xl px-8 py-4 mb-6">
              <p className="font-display text-4xl text-gold-400">+{result.pointsAwarded} XP</p>
              {result.streakMultiplier > 1 && (
                <p className="text-sm text-gold-500 font-body">🔥 {result.streakMultiplier}× streak bonus!</p>
              )}
            </div>

            {result.leveledUp && (
              <motion.div
                className="bg-night-800 border border-gold-400 rounded-3xl px-6 py-3 mb-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <p className="font-display text-xl text-gold-400">🎉 Level Up!</p>
                <p className="text-night-600 font-body text-sm">You're now Level {result.newLevel}!</p>
              </motion.div>
            )}

            <motion.button
              className="w-full bg-gold-400 text-night-950 font-display text-xl py-4 rounded-3xl mb-3"
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/')}
            >
              Back to Home
            </motion.button>
            <motion.button
              className="text-night-600 font-body text-sm"
              onClick={() => {
                setStep(1)
                setForm({ skillCategory: '', subSkill: '', effortLevel: '', description: '', enjoymentRating: 0, moodTag: '' })
                setResult(null)
              }}
            >
              Log another activity
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
