import { motion } from 'framer-motion'
import { xpProgressInLevel } from '../../utils/xp'

interface Props {
  currentXp: number
  level: number
}

export function XpBar({ currentXp, level }: Props) {
  const { current, needed, percent } = xpProgressInLevel(currentXp)

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-body text-night-600">Level {level}</span>
        <span className="text-xs font-body text-night-600">{current} / {needed} XP</span>
      </div>
      <div className="h-3 bg-night-800 rounded-full overflow-hidden border border-night-700">
        <motion.div
          className="h-full bg-gradient-to-r from-gold-600 to-gold-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
