interface Props {
  equippedItems: string[]
  level: number
}

export function KnightSvg({ level }: Props) {
  const isHighLevel = level >= 10

  return (
    <svg viewBox="0 0 120 180" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Glow aura at high level */}
      {isHighLevel && (
        <circle cx="60" cy="90" r="55" fill="url(#auraGrad)" opacity="0.3" />
      )}

      {/* Body / Armour */}
      <rect x="35" y="80" width="50" height="60" rx="8" fill="#4a5568" />
      <rect x="38" y="83" width="44" height="54" rx="6" fill="#718096" />

      {/* Chest plate */}
      <rect x="42" y="88" width="36" height="30" rx="4" fill="#a0aec0" />
      <rect x="56" y="88" width="8" height="30" fill="#718096" opacity="0.5" />

      {/* Belt */}
      <rect x="35" y="130" width="50" height="8" rx="2" fill="#c53030" />
      <rect x="56" y="130" width="8" height="8" fill="#e53e3e" />

      {/* Legs */}
      <rect x="38" y="138" width="20" height="32" rx="4" fill="#4a5568" />
      <rect x="62" y="138" width="20" height="32" rx="4" fill="#4a5568" />
      <rect x="40" y="165" width="16" height="10" rx="3" fill="#2d3748" />
      <rect x="64" y="165" width="16" height="10" rx="3" fill="#2d3748" />

      {/* Arms */}
      <rect x="15" y="82" width="18" height="50" rx="6" fill="#4a5568" />
      <rect x="87" y="82" width="18" height="50" rx="6" fill="#4a5568" />
      <rect x="17" y="84" width="14" height="46" rx="5" fill="#718096" />
      <rect x="89" y="84" width="14" height="46" rx="5" fill="#718096" />

      {/* Hands / Gauntlets */}
      <circle cx="24" cy="136" r="8" fill="#a0aec0" />
      <circle cx="96" cy="136" r="8" fill="#a0aec0" />

      {/* Sword (right hand) */}
      <rect x="100" y="100" width="4" height="50" rx="1" fill="#e2e8f0" />
      <rect x="96" y="132" width="12" height="4" rx="1" fill="#d69e2e" />
      <rect x="100" y="95" width="4" height="8" rx="1" fill="#d69e2e" />

      {/* Shield (left hand) */}
      <ellipse cx="18" cy="125" rx="12" ry="15" fill="#2b6cb0" />
      <ellipse cx="18" cy="125" rx="9" ry="12" fill="#3182ce" />
      <path d="M18 113 L18 137 M10 121 L26 121" stroke="#bee3f8" strokeWidth="2" opacity="0.6" />

      {/* Neck */}
      <rect x="50" y="65" width="20" height="18" rx="4" fill="#4a5568" />

      {/* Head / Helmet */}
      <ellipse cx="60" cy="52" rx="26" ry="24" fill="#4a5568" />
      <ellipse cx="60" cy="52" rx="22" ry="20" fill="#718096" />

      {/* Visor */}
      <rect x="44" y="54" width="32" height="10" rx="3" fill="#2d3748" />
      <rect x="46" y="56" width="28" height="6" rx="2" fill="#1a202c" opacity="0.8" />

      {/* Eye slit glow */}
      <rect x="48" y="57" width="24" height="4" rx="2" fill={isHighLevel ? '#fbbf24' : '#68d391'} opacity="0.7" />

      {/* Helmet crest / plume */}
      <path d="M60 28 C55 20 48 15 50 8 C52 3 58 5 60 10 C62 5 68 3 70 8 C72 15 65 20 60 28Z" fill="#e53e3e" />

      {/* Level badge */}
      <circle cx="95" cy="35" r="12" fill="#fbbf24" />
      <text x="95" y="39" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1a202c" fontFamily="Fredoka One, cursive">
        {level}
      </text>

      {/* Gradients */}
      <defs>
        <radialGradient id="auraGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  )
}
