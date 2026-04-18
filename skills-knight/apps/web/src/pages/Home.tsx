import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { useUserStore } from '../stores/userStore'
import { CharacterDisplay } from '../components/character/CharacterDisplay'
import { XpBar } from '../components/character/XpBar'
import { StreakBadge } from '../components/character/StreakBadge'
import { DailyQuestCard } from '../components/quests/DailyQuestCard'
import { SkillRadarMini } from '../components/skills/SkillRadarMini'
import { CoachNotificationDot } from '../components/coach/CoachNotificationDot'
import { QuickLogFab } from '../components/ui/QuickLogFab'
import { api } from '../services/api'

export function Home() {
  const { user } = useUserStore()
  const { data: dailyQuest } = useQuery({ queryKey: ['quest', 'daily'], queryFn: api.getDailyQuest })
  const { data: skillStats } = useQuery({ queryKey: ['skillStats'], queryFn: () => api.getSkillStats() })
  const { data: insights } = useQuery({ queryKey: ['insights'], queryFn: api.getInsights })

  const unreadCount = insights?.filter(i => !i.readAt).length ?? 0

  return (
    <div className="min-h-screen bg-night-950 text-white pb-28 overflow-x-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 pt-12 pb-2">
        <div>
          <p className="text-night-600 text-sm font-body">Welcome back,</p>
          <h1 className="font-display text-2xl text-gold-400">{user?.username}</h1>
        </div>
        <div className="flex items-center gap-3">
          <StreakBadge count={user?.streakCount ?? 0} />
          <CoachNotificationDot count={unreadCount} />
        </div>
      </div>

      {/* Character stage */}
      <div className="relative flex justify-center py-6">
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-48 h-8 bg-gold-500/20 blur-xl rounded-full" />
        <CharacterDisplay
          characterClass={user?.characterClass ?? 'KNIGHT'}
          equippedItems={user?.equippedItems ?? []}
          level={user?.currentLevel ?? 1}
        />
      </div>

      {/* XP Bar */}
      <div className="px-4 mb-4">
        <XpBar currentXp={user?.totalXp ?? 0} level={user?.currentLevel ?? 1} />
      </div>

      {/* Daily Quest */}
      {dailyQuest && (
        <motion.div
          className="mx-4 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DailyQuestCard quest={dailyQuest} />
        </motion.div>
      )}

      {/* Skill Radar */}
      {skillStats && (
        <motion.div
          className="mx-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <SkillRadarMini stats={skillStats} />
        </motion.div>
      )}

      <QuickLogFab />
    </div>
  )
}
