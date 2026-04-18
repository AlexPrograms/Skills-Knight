import { motion, AnimatePresence } from 'framer-motion'
import { useEffect } from 'react'
import { useUiStore } from '../../stores/uiStore'

export function PointsToast() {
  const { showPointsToast, lastPointsAwarded, hidePointsToast } = useUiStore()

  useEffect(() => {
    if (showPointsToast) {
      const timer = setTimeout(hidePointsToast, 2000)
      return () => clearTimeout(timer)
    }
  }, [showPointsToast, hidePointsToast])

  return (
    <AnimatePresence>
      {showPointsToast && (
        <motion.div
          className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          initial={{ opacity: 0, scale: 0.5, y: 0 }}
          animate={{ opacity: 1, scale: 1.2, y: -60 }}
          exit={{ opacity: 0, scale: 0.8, y: -100 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        >
          <div className="bg-gold-400 text-night-950 font-display text-3xl px-6 py-3 rounded-2xl shadow-lg shadow-gold-400/40">
            +{lastPointsAwarded} XP ✨
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
