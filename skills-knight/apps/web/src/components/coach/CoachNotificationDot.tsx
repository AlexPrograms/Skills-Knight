import { useNavigate } from 'react-router-dom'

interface Props {
  count: number
}

export function CoachNotificationDot({ count }: Props) {
  const navigate = useNavigate()

  return (
    <button
      className="relative w-10 h-10 bg-night-800 border border-night-700 rounded-full flex items-center justify-center"
      onClick={() => navigate('/coach')}
    >
      <span className="text-lg">🧙</span>
      {count > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-gold-400 rounded-full text-[10px] font-bold text-night-950 flex items-center justify-center">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  )
}
