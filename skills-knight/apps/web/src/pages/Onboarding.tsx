import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useUserStore } from '../stores/userStore'
import type { CharacterClass } from '../types'

const CHARACTER_CLASSES: Array<{ id: CharacterClass; emoji: string; name: string; description: string; color: string }> = [
  { id: 'KNIGHT', emoji: '⚔️', name: 'Knight', description: 'Balanced and brave. Great for all-rounders.', color: 'border-gray-400' },
  { id: 'WIZARD', emoji: '🔮', name: 'Wizard', description: 'Master of logic and science.', color: 'border-violet-400' },
  { id: 'ROGUE', emoji: '🗡️', name: 'Rogue', description: 'Creative and quick. Loves challenges.', color: 'border-emerald-400' },
  { id: 'BARD', emoji: '🎵', name: 'Bard', description: 'Creative spirit and storyteller.', color: 'border-pink-400' },
  { id: 'ENGINEER', emoji: '⚙️', name: 'Engineer', description: 'Builder and problem-solver.', color: 'border-cyan-400' },
]

export function Onboarding() {
  const [step, setStep] = useState(1)
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('KNIGHT')
  const navigate = useNavigate()
  const { setUser } = useUserStore()

  const mutation = useMutation({
    mutationFn: api.completeOnboarding,
    onSuccess: (data) => {
      setUser({ ...useUserStore.getState().user!, ...data, onboardingDone: true })
      navigate('/')
    },
  })

  return (
    <div className="min-h-screen bg-night-950 flex flex-col">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            className="flex-1 flex flex-col items-center justify-center px-6 text-center"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <div className="text-8xl mb-6">⚔️</div>
            <h1 className="font-display text-4xl text-gold-400 mb-3">Welcome, Knight!</h1>
            <p className="text-night-600 font-body text-lg max-w-xs leading-relaxed">
              Skills Knight turns your real-life learning into an epic adventure. Log what you study, earn XP, and level up your character.
            </p>
            <motion.button
              className="mt-8 bg-gold-400 text-night-950 font-display text-xl px-10 py-4 rounded-3xl"
              whileTap={{ scale: 0.97 }}
              onClick={() => setStep(2)}
            >
              Begin Quest →
            </motion.button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            className="flex-1 flex flex-col px-4 pt-12"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <h2 className="font-display text-3xl text-white text-center mb-2">Choose Your Class</h2>
            <p className="text-night-600 font-body text-center mb-6">This is just your starting style — you can change it later.</p>

            <div className="space-y-3 flex-1">
              {CHARACTER_CLASSES.map((cls) => (
                <motion.button
                  key={cls.id}
                  className={`w-full flex items-center gap-4 p-4 rounded-3xl border-2 transition-all ${
                    selectedClass === cls.id
                      ? `${cls.color} bg-night-800`
                      : 'border-night-700 bg-night-800/50'
                  }`}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedClass(cls.id)}
                >
                  <span className="text-3xl">{cls.emoji}</span>
                  <div className="text-left">
                    <p className="font-display text-lg text-white">{cls.name}</p>
                    <p className="text-sm text-night-600 font-body">{cls.description}</p>
                  </div>
                  {selectedClass === cls.id && (
                    <span className="ml-auto text-gold-400">✓</span>
                  )}
                </motion.button>
              ))}
            </div>

            <div className="py-6">
              <motion.button
                className="w-full bg-gold-400 text-night-950 font-display text-xl py-4 rounded-3xl"
                whileTap={{ scale: 0.97 }}
                onClick={() => mutation.mutate({ characterClass: selectedClass, onboardingDone: true })}
                disabled={mutation.isPending}
              >
                {mutation.isPending ? 'Setting up...' : "Let's go! ⚔️"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
