import { motion } from 'framer-motion'

interface Props {
  count: number
}

export function StreakBadge({ count }: Props) {
  if (count === 0) return null

  return (
    <motion.div
      className="flex items-center gap-1 bg-night-800 border border-night-700 rounded-full px-3 py-1"
      animate={count >= 7 ? { scale: [1, 1.05, 1] } : {}}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <span className="text-base">🔥</span>
      <span className="text-sm font-display text-gold-400">{count}</span>
    </motion.div>
  )
}
