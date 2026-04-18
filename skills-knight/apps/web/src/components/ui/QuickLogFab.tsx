import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export function QuickLogFab() {
  const navigate = useNavigate()

  return (
    <motion.button
      className="fixed bottom-20 right-4 z-40 w-14 h-14 bg-gold-400 rounded-full flex items-center justify-center shadow-xl shadow-gold-400/30 text-night-950"
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      onClick={() => navigate('/log')}
      aria-label="Log activity"
    >
      <span className="text-2xl font-display">+</span>
    </motion.button>
  )
}
