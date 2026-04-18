import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { api } from '../services/api'
import type { UserQuest } from '../types'

function QuestCard({ quest }: { quest: UserQuest }) {
  const progress = Math.min(100, (quest.currentCount / quest.targetCount) * 100)
  const completed = !!quest.completedAt
  const expired = quest.expiresAt ? new Date(quest.expiresAt) < new Date() : false

  const typeColors = {
    DAILY: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    WEEKLY: 'text-violet-400 bg-violet-500/10 border-violet-500/30',
    MILESTONE: 'text-gold-400 bg-gold-400/10 border-gold-400/30',
  }

  return (
    <motion.div
      className={`card-dark p-4 ${completed ? 'opacity-60' : expired ? 'opacity-40' : ''}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${typeColors[quest.questType]}`}>
            {quest.questType}
          </span>
          {completed && <span className="text-xs text-emerald-400">✓ Done</span>}
          {expired && !completed && <span className="text-xs text-red-400">Expired</span>}
        </div>
        <span className="text-sm text-gold-400 font-display">+{quest.rewardXp} XP</span>
      </div>

      <h3 className="font-display text-base text-white mb-1">{quest.title}</h3>
      <p className="text-sm text-night-600 font-body mb-3">{quest.description}</p>

      <div className="space-y-1">
        <div className="flex justify-between text-xs text-night-600">
          <span>{quest.currentCount} / {quest.targetCount}</span>
          {quest.expiresAt && !completed && (
            <span>Expires {new Date(quest.expiresAt).toLocaleDateString()}</span>
          )}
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
    </motion.div>
  )
}

export function Quests() {
  const { data: quests, isLoading } = useQuery({ queryKey: ['quests'], queryFn: api.getQuests })

  const active = quests?.filter(q => !q.completedAt && (!q.expiresAt || new Date(q.expiresAt) > new Date())) ?? []
  const completed = quests?.filter(q => q.completedAt) ?? []

  return (
    <div className="min-h-screen bg-night-950 text-white pb-28 overflow-x-hidden">
      <div className="px-4 pt-12 pb-4">
        <h1 className="font-display text-3xl text-white">Quests</h1>
        <p className="text-night-600 font-body text-sm">Complete quests to earn bonus XP</p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <div className="text-gold-400 font-display animate-pulse">Loading quests...</div>
        </div>
      )}

      {active.length > 0 && (
        <div className="px-4 mb-6">
          <h2 className="font-display text-lg mb-3">Active</h2>
          <div className="space-y-3">
            {active.map(q => <QuestCard key={q.id} quest={q} />)}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div className="px-4">
          <h2 className="font-display text-lg mb-3 text-night-600">Completed</h2>
          <div className="space-y-3">
            {completed.map(q => <QuestCard key={q.id} quest={q} />)}
          </div>
        </div>
      )}

      {!isLoading && quests?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <span className="text-5xl mb-4">⚔️</span>
          <h3 className="font-display text-xl text-white mb-2">No active quests</h3>
          <p className="text-night-600 font-body text-sm">Come back tomorrow for a new daily quest!</p>
        </div>
      )}
    </div>
  )
}
