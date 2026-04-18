import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import { useNavigate } from 'react-router-dom'

const CATEGORY_LABELS: Record<string, string> = {
  SCIENCE: 'Science',
  TECHNOLOGY: 'Tech',
  CREATIVE: 'Creative',
  HUMANITIES: 'Humanities',
  LANGUAGES: 'Languages',
  SOCIAL: 'Social',
  SPORT: 'Sport',
  PRACTICAL: 'Practical',
}

interface Props {
  stats: { categoryTotals: Record<string, { totalPoints: number }> }
}

export function SkillRadarMini({ stats }: Props) {
  const navigate = useNavigate()
  const { categoryTotals } = stats

  const maxPoints = Math.max(100, ...Object.values(categoryTotals).map(c => c.totalPoints))

  const data = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
    subject: label,
    value: categoryTotals[key] ? Math.round((categoryTotals[key].totalPoints / maxPoints) * 100) : 0,
  }))

  return (
    <button
      className="card-dark p-4 w-full text-left"
      onClick={() => navigate('/skills')}
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-display text-base text-white">Skill Profile</h3>
        <span className="text-xs text-night-600">View all →</span>
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 20 }}>
            <PolarGrid stroke="#312e55" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#a8a7c7', fontSize: 9, fontFamily: 'Nunito' }}
            />
            <Radar
              name="Skills"
              dataKey="value"
              stroke="#fbbf24"
              fill="#fbbf24"
              fillOpacity={0.25}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </button>
  )
}
