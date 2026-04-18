import { PrismaClient, SkillCategory } from '@prisma/client'

const QUEST_TEMPLATES = [
  { title: 'Science Explorer', description: 'Log 3 science activities today', targetSkill: 'SCIENCE' as SkillCategory, targetCount: 3, rewardXp: 50 },
  { title: 'Tech Tinkerer', description: 'Log 3 technology activities today', targetSkill: 'TECHNOLOGY' as SkillCategory, targetCount: 3, rewardXp: 50 },
  { title: 'Creative Spark', description: 'Log 2 creative activities today', targetSkill: 'CREATIVE' as SkillCategory, targetCount: 2, rewardXp: 40 },
  { title: 'Word Wizard', description: 'Log 2 humanities activities today', targetSkill: 'HUMANITIES' as SkillCategory, targetCount: 2, rewardXp: 40 },
  { title: 'Polyglot', description: 'Practice a language today', targetSkill: 'LANGUAGES' as SkillCategory, targetCount: 1, rewardXp: 30 },
  { title: 'Social Butterfly', description: 'Log a social activity', targetSkill: 'SOCIAL' as SkillCategory, targetCount: 1, rewardXp: 30 },
  { title: 'Active Knight', description: 'Log 2 sport activities', targetSkill: 'SPORT' as SkillCategory, targetCount: 2, rewardXp: 40 },
  { title: 'Hands-On Hero', description: 'Log a practical skill today', targetSkill: 'PRACTICAL' as SkillCategory, targetCount: 1, rewardXp: 30 },
  { title: 'Multi-Skilled', description: 'Log activities in 3 different categories', targetSkill: null, targetCount: 3, rewardXp: 75 },
  { title: 'Deep Focus', description: 'Log a DEEP effort activity', targetSkill: null, targetCount: 1, rewardXp: 60 },
  { title: 'Consistent Knight', description: 'Log any 2 activities today', targetSkill: null, targetCount: 2, rewardXp: 35 },
  { title: 'Curious Mind', description: 'Try a skill you haven\'t logged before', targetSkill: null, targetCount: 1, rewardXp: 45 },
  { title: 'Marathon Learner', description: 'Log 60+ minutes of learning today', targetSkill: null, targetCount: 1, rewardXp: 55 },
  { title: 'Weekend Warrior', description: 'Log any activity this weekend', targetSkill: null, targetCount: 1, rewardXp: 25 },
]

export class QuestService {
  constructor(private prisma: PrismaClient) {}

  async refreshDailyQuest(userId: string) {
    // Expire old incomplete daily quests
    await this.prisma.userQuest.updateMany({
      where: {
        userId,
        questType: 'DAILY',
        completedAt: null,
        expiresAt: { lt: new Date() },
      },
      data: { expiresAt: new Date() },
    })

    // Check if a daily quest exists for today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const existing = await this.prisma.userQuest.findFirst({
      where: {
        userId,
        questType: 'DAILY',
        createdAt: { gte: today, lt: tomorrow },
      },
    })

    if (existing) return existing

    // Pick a quest template based on day of year for consistency
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000)
    const template = QUEST_TEMPLATES[dayOfYear % QUEST_TEMPLATES.length]

    const expiresAt = new Date(tomorrow)

    return this.prisma.userQuest.create({
      data: {
        userId,
        questType: 'DAILY',
        title: template.title,
        description: template.description,
        targetSkill: template.targetSkill,
        targetCount: template.targetCount,
        rewardXp: template.rewardXp,
        expiresAt,
      },
    })
  }

  async createWeeklyQuest(userId: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    return this.prisma.userQuest.create({
      data: {
        userId,
        questType: 'WEEKLY',
        title: 'Weekly Challenge',
        description: 'Log 15 activities this week across any categories',
        targetSkill: null,
        targetCount: 15,
        rewardXp: 200,
        expiresAt,
      },
    })
  }

  async getUserQuests(userId: string) {
    return this.prisma.userQuest.findMany({
      where: {
        userId,
        OR: [
          { completedAt: { not: null } },
          { expiresAt: { gt: new Date() } },
        ],
      },
      orderBy: [{ completedAt: 'asc' }, { createdAt: 'desc' }],
      take: 20,
    })
  }
}
