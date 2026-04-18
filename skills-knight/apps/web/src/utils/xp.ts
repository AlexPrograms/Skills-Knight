export function calculateLevel(xp: number): number {
  return Math.floor((-1 + Math.sqrt(1 + 8 * xp / 100)) / 2) + 1
}

export function xpForLevel(level: number): number {
  return Math.round(level * (level - 1) / 2 * 100)
}

export function xpForNextLevel(level: number): number {
  return xpForLevel(level + 1)
}

export function xpProgressInLevel(xp: number): { current: number; needed: number; percent: number } {
  const level = calculateLevel(xp)
  const levelStart = xpForLevel(level)
  const levelEnd = xpForLevel(level + 1)
  const current = xp - levelStart
  const needed = levelEnd - levelStart
  const percent = Math.min(100, Math.round((current / needed) * 100))
  return { current, needed, percent }
}
