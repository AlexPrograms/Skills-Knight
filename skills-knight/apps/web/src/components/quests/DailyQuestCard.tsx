import { motion } from 'framer-motion'
import type { UserQuest } from '../../types'

interface Props {
  quest: UserQuest
}

const SKILL_COLORS: Record<string, string> = {
  SCIENCE: 'text-cyan-400',
  TECHNOLOGY: 'text-violet-400',
  CREATIVE: 'text-pink-400',
  HUMANITIES: 'text-orange-400',
  LANGUAGES: 'text-emerald-400',
  SOCIAL: 'text-blue-400',
  SPORT: 'text-yellow-400',
  PRACTICAL: 'text-lime-400',
}

export function DailyQuestCard({ quest }: Props) {
  const progress = Math.min(100, (quest.currentCount / quest.targetCount) * 100)
  const completed = !!quest.completedAt

  return (
    <div className={`card-dark p-4 ${completed ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">⚔️</span>
          <div>
            <p className="text-xs text-night-600 font-body">Daily Quest</p>
            <h3 className="font-display text-base text-white">{quest.title}</h3>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-gold-400/10 rounded-full px-2 py-0.5">
          <span className="text-xs text-gold-400 font-semibold">+{quest.rewardXp} XP</span>
        </div>
      </div>

      <p className="text-sm text-night-600 font-body mb-3">
        {quest.targetSkill && (
          <span className={`font-semibold ${SKILL_COLORS[quest.targetSkill] ?? 'text-white'}`}>
            [{quest.targetSkill}]{' '}
          </span>
        )}
        {quest.description}
      </p>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-night-600">
          <span>{quest.currentCount} / {quest.targetCount}</span>
          {completed && <span className="text-emerald-400 font-semibold">✓ Complete!</span>}
        </div>
        <div className="h-2 bg-night-700 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${completed ? 'bg-emerald-400' : 'bg-gold-400'}`}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  )
}
