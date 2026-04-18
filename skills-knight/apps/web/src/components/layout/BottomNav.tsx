import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

const TABS = [
  { path: '/', icon: '🏠', label: 'Home' },
  { path: '/quests', icon: '⚔️', label: 'Quests' },
  { path: '/log', icon: '+', label: '', isMain: true },
  { path: '/skills', icon: '📊', label: 'Skills' },
  { path: '/profile', icon: '👤', label: 'Profile' },
]

export function BottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto">
      <div className="bg-night-900/95 backdrop-blur-md border-t border-night-700 safe-bottom">
        <div className="flex items-end justify-around px-2 pt-2 pb-4">
          {TABS.map((tab) => {
            if (tab.isMain) {
              return (
                <NavLink key={tab.path} to={tab.path}>
                  <motion.div
                    className="relative -top-5 w-14 h-14 bg-gold-400 rounded-full flex items-center justify-center shadow-xl shadow-gold-400/30 text-night-950"
                    whileTap={{ scale: 0.9 }}
                  >
                    <span className="text-2xl font-display font-bold">+</span>
                  </motion.div>
                </NavLink>
              )
            }

            const isActive = location.pathname === tab.path

            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                className="flex flex-col items-center gap-0.5 px-3 py-1 min-w-[48px]"
              >
                <motion.div whileTap={{ scale: 0.85 }}>
                  <span className={`text-xl transition-opacity ${isActive ? 'opacity-100' : 'opacity-50'}`}>
                    {tab.icon}
                  </span>
                  <p className={`text-[10px] font-body font-semibold text-center transition-colors ${isActive ? 'text-gold-400' : 'text-night-600'}`}>
                    {tab.label}
                  </p>
                </motion.div>
              </NavLink>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
