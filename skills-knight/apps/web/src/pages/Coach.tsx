import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../services/api'
import type { AiInsight } from '../types'

const INSIGHT_ICONS: Record<string, string> = {
  WEEKLY_SUMMARY: '📅',
  STRENGTH_IDENTIFIED: '💪',
  INTEREST_ALERT: '🌟',
  CAREER_SUGGESTION: '🗺️',
  STREAK_ENCOURAGEMENT: '🔥',
  ACTIVITY_FEEDBACK: '✨',
}

const INSIGHT_COLORS: Record<string, string> = {
  WEEKLY_SUMMARY: 'border-blue-500/40',
  STRENGTH_IDENTIFIED: 'border-emerald-500/40',
  INTEREST_ALERT: 'border-yellow-500/40',
  CAREER_SUGGESTION: 'border-violet-500/40',
  STREAK_ENCOURAGEMENT: 'border-orange-500/40',
  ACTIVITY_FEEDBACK: 'border-gold-400/40',
}

function InsightCard({ insight }: { insight: AiInsight }) {
  const qc = useQueryClient()
  const markRead = useMutation({
    mutationFn: () => api.markInsightRead(insight.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['insights'] }),
  })

  return (
    <motion.div
      className={`card-dark p-4 border-l-4 ${INSIGHT_COLORS[insight.insightType] ?? 'border-night-700'} ${!insight.readAt ? 'ring-1 ring-gold-400/20' : 'opacity-70'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{INSIGHT_ICONS[insight.insightType] ?? '💡'}</span>
          <div>
            <h3 className="font-display text-base text-white">{insight.title}</h3>
            <p className="text-xs text-night-600 font-body">
              {new Date(insight.generatedAt).toLocaleDateString()} · {insight.aiSource === 'LOCAL_GEMMA' ? '🔒 Private' : '🧠 Claude'}
            </p>
          </div>
        </div>
        {!insight.readAt && (
          <button
            className="text-xs text-night-600 font-body"
            onClick={() => markRead.mutate()}
          >
            ✓ Read
          </button>
        )}
      </div>
      <p className="text-sm text-gray-300 font-body leading-relaxed">{insight.content}</p>
    </motion.div>
  )
}

export function Coach() {
  const { data: insights, isLoading } = useQuery({ queryKey: ['insights'], queryFn: api.getInsights })
  const qc = useQueryClient()

  const weeklySummary = useMutation({
    mutationFn: api.requestWeeklySummary,
    onSuccess: () => setTimeout(() => qc.invalidateQueries({ queryKey: ['insights'] }), 2000),
  })

  const careerInsight = useMutation({
    mutationFn: api.requestCareerInsight,
    onSuccess: () => setTimeout(() => qc.invalidateQueries({ queryKey: ['insights'] }), 3000),
  })

  const strengthInsight = useMutation({
    mutationFn: api.requestStrengthInsight,
    onSuccess: () => setTimeout(() => qc.invalidateQueries({ queryKey: ['insights'] }), 3000),
  })

  const unread = insights?.filter(i => !i.readAt) ?? []
  const read = insights?.filter(i => i.readAt) ?? []

  return (
    <div className="min-h-screen bg-night-950 text-white pb-28 overflow-x-hidden">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-3xl">🧙</span>
          <h1 className="font-display text-3xl text-white">Sir Cogsworth</h1>
        </div>
        <p className="text-night-600 font-body text-sm">Your AI learning coach</p>
      </div>

      {/* Generate buttons */}
      <div className="px-4 mb-6">
        <div className="card-dark p-4">
          <h3 className="font-display text-base mb-3">Request an insight</h3>
          <div className="space-y-2">
            <button
              className="w-full flex items-center justify-between p-3 bg-night-700 rounded-2xl text-sm font-body disabled:opacity-50"
              onClick={() => weeklySummary.mutate()}
              disabled={weeklySummary.isPending}
            >
              <span>📅 Weekly summary</span>
              <span className="text-night-600">{weeklySummary.isPending ? 'Generating...' : '→'}</span>
            </button>
            <button
              className="w-full flex items-center justify-between p-3 bg-night-700 rounded-2xl text-sm font-body disabled:opacity-50"
              onClick={() => strengthInsight.mutate()}
              disabled={strengthInsight.isPending}
            >
              <span>💪 Strength analysis</span>
              <span className="text-night-600">{strengthInsight.isPending ? 'Generating...' : '→'}</span>
            </button>
            <button
              className="w-full flex items-center justify-between p-3 bg-night-700 rounded-2xl text-sm font-body disabled:opacity-50"
              onClick={() => careerInsight.mutate()}
              disabled={careerInsight.isPending}
            >
              <span>🗺️ Career paths (needs 5+ skills)</span>
              <span className="text-night-600">{careerInsight.isPending ? 'Generating...' : '→'}</span>
            </button>
          </div>
          <p className="text-xs text-night-600 font-body mt-3 text-center">
            🔒 Your journal notes never leave your device. Only anonymous stats are shared.
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-gold-400 font-display animate-pulse">Loading insights...</div>
        </div>
      )}

      {/* Unread insights */}
      {unread.length > 0 && (
        <div className="px-4 mb-6">
          <h2 className="font-display text-lg mb-3">New for you</h2>
          <div className="space-y-3">
            {unread.map(insight => <InsightCard key={insight.id} insight={insight} />)}
          </div>
        </div>
      )}

      {/* Read insights */}
      {read.length > 0 && (
        <div className="px-4">
          <h2 className="font-display text-lg mb-3 text-night-600">Earlier</h2>
          <div className="space-y-3">
            {read.map(insight => <InsightCard key={insight.id} insight={insight} />)}
          </div>
        </div>
      )}

      {!isLoading && insights?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
          <span className="text-5xl mb-4">🧙</span>
          <h3 className="font-display text-xl text-white mb-2">No insights yet</h3>
          <p className="text-night-600 font-body text-sm">Log a few activities and come back! Sir Cogsworth will have some thoughts.</p>
        </div>
      )}
    </div>
  )
}
