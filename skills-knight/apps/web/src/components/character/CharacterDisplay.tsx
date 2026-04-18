import { motion } from 'framer-motion'
import { KnightSvg } from './svg/KnightSvg'

const CLASS_COMPONENTS: Record<string, React.FC<{ equippedItems: string[]; level: number }>> = {
  KNIGHT: KnightSvg,
  WIZARD: KnightSvg,
  ROGUE: KnightSvg,
  BARD: KnightSvg,
  ENGINEER: KnightSvg,
}

interface Props {
  characterClass: string
  equippedItems: string[]
  level: number
}

export function CharacterDisplay({ characterClass, equippedItems, level }: Props) {
  const CharComponent = CLASS_COMPONENTS[characterClass] ?? KnightSvg
  const showAura = level >= 10

  return (
    <motion.div
      className="relative w-40 h-52"
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      {showAura && (
        <div className="absolute inset-0 rounded-full bg-gold-400/10 blur-2xl animate-pulse-slow" />
      )}
      <CharComponent equippedItems={equippedItems} level={level} />
    </motion.div>
  )
}
