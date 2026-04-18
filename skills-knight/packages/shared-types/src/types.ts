export type CharacterClass = 'KNIGHT' | 'WIZARD' | 'ROGUE' | 'BARD' | 'ENGINEER'
export type SkillCategory = 'SCIENCE' | 'TECHNOLOGY' | 'CREATIVE' | 'HUMANITIES' | 'LANGUAGES' | 'SOCIAL' | 'SPORT' | 'PRACTICAL'
export type EffortLevel = 'LIGHT' | 'MEDIUM' | 'DEEP'
export type CosmeticType = 'HEAD' | 'BODY' | 'ACCESSORY' | 'BACKGROUND' | 'EMOTE'
export type QuestType = 'DAILY' | 'WEEKLY' | 'MILESTONE'
export type InsightType = 'WEEKLY_SUMMARY' | 'STRENGTH_IDENTIFIED' | 'INTEREST_ALERT' | 'CAREER_SUGGESTION' | 'STREAK_ENCOURAGEMENT' | 'ACTIVITY_FEEDBACK'

export interface User {
  id: string
  email: string
  username: string
  characterClass: CharacterClass
  activeSkinId: string | null
  equippedItems: string[]
  totalXp: number
  currentLevel: number
  streakCount: number
  onboardingDone: boolean
}

export interface SkillLog {
  id: string
  userId: string
  skillCategory: SkillCategory
  subSkill: string
  effortLevel: EffortLevel
  description?: string
  enjoymentRating?: number
  moodTag?: string
  durationMinutes?: number
  pointsAwarded: number
  loggedAt: string
}

export interface SkillStat {
  id: string
  skillCategory: SkillCategory
  subSkill: string
  totalPoints: number
  logCount: number
  lastLoggedAt: string | null
  isRusty: boolean
}

export interface SkillCategoryTotal {
  totalPoints: number
  subSkills: Array<{
    name: string
    points: number
    logs: number
    isRusty: boolean
    lastLoggedAt: string | null
  }>
}

export interface CosmeticItem {
  id: string
  name: string
  description?: string
  type: CosmeticType
  characterClass?: CharacterClass
  unlockType: string
  unlockThreshold?: number
  isSeasonal: boolean
  rarity: 'COMMON' | 'RARE' | 'LEGENDARY'
  assetUrl: string
  previewUrl?: string
  unlockedAt?: string
}

export interface UserQuest {
  id: string
  questType: QuestType
  title: string
  description: string
  targetSkill?: SkillCategory
  targetCount: number
  currentCount: number
  rewardXp: number
  rewardCosmeticId?: string
  expiresAt?: string
  completedAt?: string
}

export interface AiInsight {
  id: string
  insightType: InsightType
  title: string
  content: string
  aiSource: 'LOCAL_GEMMA' | 'CLAUDE_API'
  generatedAt: string
  readAt?: string
}

export interface Achievement {
  id: string
  name: string
  description: string
  category: string
  iconUrl: string
  xpReward: number
  earned: boolean
  earnedAt?: string
}

export interface LogResult {
  log: SkillLog
  pointsAwarded: number
  streakMultiplier: number
  newTotalXp: number
  newLevel: number
  leveledUp: boolean
}
