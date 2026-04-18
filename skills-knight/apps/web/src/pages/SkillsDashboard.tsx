import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts'
import { api } from '../services/api'
import type { SkillCategory } from '../types'

const CATEGORY_META: Record<SkillCategory, { label: string; color: string; bgColor: string }> = {
  SCIENCE: { label: 'Science', color: '#22d3ee', bgColor: 'bg-cyan-500/20' },
  TECHNOLOGY: { label: 'Tech & Logic', color: '#a78bfa', bgColor: 'bg-violet-500/20' },
  CREATIVE: { label: 'Creative', color: '#f472b6', bgColor: 'bg-pink-500/20' },
  HUMANITIES: { label: 'Humanities', color: '#fb923c', bgColor: 'bg-orange-500/20' },
  LANGUAGES: { label: 'Languages', color: '#34d399', bgColor: 'bg-emerald-500/20' },
  SOCIAL: { label: 'Social', color: '#60a5fa', bgColor: 'bg-blue-500/20' },
  SPORT: { label: 'Sport', color: '#facc15', bgColor: 'bg-yellow-500/20' },
  PRACTICAL: { label: 'Practical', color: '#a3e635', bgColor: 'bg-lime-500/20' },
}

const DAY_OPTIONS = [30, 90, 365]

export function SkillsDashboard() {
  const [days, setDays] = useState(90)
  const [expandedCategory, setExpandedCategory] = useState<SkillCategory | null>(null)

  const { data: skillStats, isLoading } = useQuery({
    queryKey: ['skillStats', days],
    queryFn: () => api.getSkillStats(days),
  })

  const { data: timeline } = useQuery({
    queryKey: ['timeline', expandedCategory, days],
    queryFn: () => expandedCategory ? api.getSkillTimeline(expandedCategory, days) : null,
    enabled: !!expandedCategory,
  })

  if (isLoading || !skillStats) {
    return (
      <div className="min-h-screen bg-night-950 flex items-center justify-center">
        <div className="text-gold-400 font-display text-xl animate-pulse">Loading your skills...</div>
      </div>
    )
  }

  const { categoryTotals } = skillStats
  const maxPoints = Math.max(100, ...Object.values(categoryTotals).map((c: any) => c.totalPoints))

  const radarData = Object.entries(CATEGORY_META).map(([key, meta]) => ({
    subject: meta.label,
    value: categoryTotals[key] ? Math.round((categoryTotals[key].totalPoints / maxPoints) * 100) : 0,
    fullMark: 100,
  }))

  return (
    <div className="min-h-screen bg-night-950 text-white pb-28 overflow-x-hidden">
      {/* Header */}
      <div className="px-4 pt-12 pb-4">
        <h1 className="font-display text-3xl text-white">Skill Profile</h1>
        <p className="text-night-600 font-body text-sm">Your learning map</p>
      </div>

      {/* Timeline toggle */}
      <div className="flex gap-2 px-4 mb-4">
        {DAY_OPTIONS.map((d) => (
          <button
            key={d}
            className={`px-4 py-1.5 rounded-full text-sm font-body font-semibold transition-all ${
              days === d ? 'bg-gold-400 text-night-950' : 'bg-night-800 text-night-600 border border-night-700'
            }`}
            onClick={() => setDays(d)}
          >
            {d === 365 ? '1 Year' : `${d}d`}
          </button>
        ))}
      </div>

      {/* Radar chart */}
      <div className="mx-4 card-dark p-4 mb-4">
        <h2 className="font-display text-lg mb-2">Skill Web</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
              <PolarGrid stroke="#312e55" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#a8a7c7', fontSize: 10, fontFamily: 'Nunito' }} />
              <Radar name="Skills" dataKey="value" stroke="#fbbf24" fill="#fbbf24" fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="px-4 space-y-2">
        <h2 className="font-display text-lg mb-3">Categories</h2>
        {Object.entries(CATEGORY_META).map(([key, meta]) => {
          const cat = categoryTotals[key]
          const points = cat?.totalPoints ?? 0
          const isExpanded = expandedCategory === key
          const percent = Math.round((points / maxPoints) * 100)

          return (
            <div key={key}>
              <motion.button
                className="w-full card-dark p-4 text-left"
                whileTap={{ scale: 0.99 }}
                onClick={() => setExpandedCategory(isExpanded ? null : key as SkillCategory)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full`} style={{ background: meta.color }} />
                    <span className="font-display text-base text-white">{meta.label}</span>
                    {cat?.subSkills?.some((s: any) => s.isRusty) && (
                      <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full">rusty</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-body text-night-600">{points} pts</span>
                    <span className="text-night-600">{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </div>
                <div className="h-2 bg-night-700 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: meta.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
              </motion.button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="bg-night-800/50 rounded-b-3xl border border-t-0 border-night-700 px-4 pb-4 space-y-2 pt-3">
                      {cat?.subSkills?.length ? (
                        cat.subSkills.sort((a: any, b: any) => b.points - a.points).map((sub: any) => (
                          <div key={sub.name} className="flex items-center gap-3">
                            <div className="flex-1">
                              <div className="flex justify-between text-sm font-body mb-1">
                                <span className="text-white">{sub.name}</span>
                                <span className="text-night-600">{sub.points} pts</span>
                              </div>
                              <div className="h-1.5 bg-night-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ background: meta.color, width: `${Math.round((sub.points / (cat.totalPoints || 1)) * 100)}%` }}
                                />
                              </div>
                            </div>
                            {sub.isRusty && <span className="text-xs text-orange-400">🦾 rusty</span>}
                          </div>
                        ))
                      ) : (
                        <p className="text-night-600 text-sm font-body">No activities logged yet.</p>
                      )}

                      {/* Bar chart for timeline */}
                      {timeline && Object.keys(timeline.byDay).length > 0 && (
                        <div className="mt-4">
                          <h4 className="font-body text-sm text-night-600 mb-2">Daily XP (last {days} days)</h4>
                          <div className="h-24">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={Object.entries(timeline.byDay).map(([date, pts]) => ({ date: date.slice(5), pts }))}>
                                <XAxis dataKey="date" tick={{ fontSize: 9, fill: '#a8a7c7' }} interval="preserveStartEnd" />
                                <YAxis hide />
                                <Tooltip contentStyle={{ background: '#1a1730', border: 'none', borderRadius: 8 }} labelStyle={{ color: '#9ca3af' }} itemStyle={{ color: meta.color }} />
                                <Bar dataKey="pts" fill={meta.color} radius={[2, 2, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
