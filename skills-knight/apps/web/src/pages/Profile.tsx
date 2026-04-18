import { motion } from 'framer-motion'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useUserStore } from '../stores/userStore'
import { XpBar } from '../components/character/XpBar'
import { StreakBadge } from '../components/character/StreakBadge'

const RARITY_COLORS: Record<string, string> = {
  COMMON: 'text-gray-400',
  RARE: 'text-blue-400',
  LEGENDARY: 'text-gold-400',
}

export function Profile() {
  const { user, logout } = useUserStore()
  const navigate = useNavigate()

  const { data: achievements } = useQuery({ queryKey: ['achievements'], queryFn: api.getAchievements })

  const logoutMutation = useMutation({
    mutationFn: api.logout,
    onSettled: () => {
      logout()
      navigate('/auth')
    },
  })

  const earned = achievements?.filter(a => a.earned) ?? []
  const locked = achievements?.filter(a => !a.earned) ?? []

  return (
    <div className="min-h-screen bg-night-950 text-white pb-28 overflow-x-hidden">
      {/* Header */}
      <div className="px-4 pt-12 pb-4 flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl text-gold-400">{user?.username}</h1>
          <p className="text-night-600 font-body text-sm">Level {user?.currentLevel} {user?.characterClass}</p>
        </div>
        <StreakBadge count={user?.streakCount ?? 0} />
      </div>

      {/* XP bar */}
      <div className="px-4 mb-6">
        <XpBar currentXp={user?.totalXp ?? 0} level={user?.currentLevel ?? 1} />
        <p className="text-center text-xs text-night-600 font-body mt-1">{user?.totalXp} total XP</p>
      </div>

      {/* Stats row */}
      <div className="mx-4 grid grid-cols-3 gap-2 mb-6">
        {[
          { label: 'Level', value: user?.currentLevel },
          { label: 'Streak', value: `${user?.streakCount}🔥` },
          { label: 'Total XP', value: user?.totalXp },
        ].map(({ label, value }) => (
          <div key={label} className="card-dark p-3 text-center">
            <p className="font-display text-xl text-white">{value}</p>
            <p className="text-xs text-night-600 font-body">{label}</p>
          </div>
        ))}
      </div>

      {/* Achievements */}
      <div className="px-4 mb-6">
        <h2 className="font-display text-xl mb-3">
          Achievements <span className="text-night-600 text-base">({earned.length}/{achievements?.length ?? 0})</span>
        </h2>

        {earned.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {earned.map(a => (
              <motion.div
                key={a.id}
                className="card-dark p-3 flex items-center gap-3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <span className="text-2xl">🏅</span>
                <div className="min-w-0">
                  <p className="font-body text-sm font-semibold text-white truncate">{a.name}</p>
                  <p className="text-xs text-night-600 font-body truncate">{a.description}</p>
                  {a.xpReward > 0 && <p className="text-xs text-gold-400">+{a.xpReward} XP</p>}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {locked.slice(0, 4).map(a => (
          <div key={a.id} className="flex items-center gap-3 p-3 rounded-2xl border border-night-700 opacity-40 mb-2">
            <span className="text-2xl grayscale">🏅</span>
            <div className="min-w-0">
              <p className="font-body text-sm font-semibold text-white truncate">???</p>
              <p className="text-xs text-night-600 font-body truncate">{a.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Settings */}
      <div className="mx-4 card-dark p-4 mb-4">
        <h2 className="font-display text-lg mb-3">Settings</h2>
        <div className="space-y-2">
          <button
            className="w-full flex items-center justify-between p-3 bg-night-700 rounded-2xl text-sm font-body"
            onClick={() => navigate('/wardrobe')}
          >
            <span>🦺 Wardrobe</span>
            <span className="text-night-600">→</span>
          </button>
          <button
            className="w-full flex items-center justify-between p-3 bg-red-900/30 border border-red-800/30 rounded-2xl text-sm font-body text-red-400"
            onClick={() => logoutMutation.mutate()}
          >
            <span>Sign out</span>
            <span>→</span>
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-night-600 font-body px-4">
        Skills Knight v1.0 · Built with ⚔️
      </p>
    </div>
  )
}
