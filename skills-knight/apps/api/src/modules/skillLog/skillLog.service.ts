import { PrismaClient, EffortLevel, SkillCategory } from '@prisma/client'
import Redis from 'ioredis'
import { AiService } from '../ai/ai.service'

const POINTS_MAP: Record<EffortLevel, number> = {
  LIGHT: 10,
  MEDIUM: 25,
  DEEP: 50,
}

export class SkillLogService {
  private ai: AiService

  constructor(private prisma: PrismaClient, private redis: Redis) {
    this.ai = new AiService(prisma, redis)
  }

  async createLog(userId: string, data: {
    skillCategory: SkillCategory
    subSkill: string
    effortLevel: EffortLevel
    description?: string
    enjoymentRating?: number
    moodTag?: string
    durationMinutes?: number
  }) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })

    const streakMultiplier = this.getStreakMultiplier(user.streakCount)
    const basePoints = POINTS_MAP[data.effortLevel]
    const pointsAwarded = Math.round(basePoints * streakMultiplier)

    const [log, updatedUser] = await this.prisma.$transaction(async (tx) => {
      const log = await tx.skillLog.create({
        data: { userId, pointsAwarded, ...data },
      })

      await tx.skillStat.upsert({
        where: {
          userId_skillCategory_subSkill: {
            userId,
            skillCategory: data.skillCategory,
            subSkill: data.subSkill,
          },
        },
        create: {
          userId,
          skillCategory: data.skillCategory,
          subSkill: data.subSkill,
          totalPoints: pointsAwarded,
          logCount: 1,
          lastLoggedAt: new Date(),
          isRusty: false,
        },
        update: {
          totalPoints: { increment: pointsAwarded },
          logCount: { increment: 1 },
          lastLoggedAt: new Date(),
          isRusty: false,
        },
      })

      const newXp = user.totalXp + pointsAwarded
      const newLevel = this.calculateLevel(newXp)
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { totalXp: newXp, currentLevel: newLevel },
      })

      return [log, updatedUser]
    })

    await this.updateStreak(userId)
    this.checkAchievements(userId, data.skillCategory).catch(console.error)
    await this.updateQuestProgress(userId, data.skillCategory)

    if (data.description) {
      this.ai.generateActivityFeedback(userId, {
        skillCategory: data.skillCategory,
        subSkill: data.subSkill,
        effortLevel: data.effortLevel,
        description: data.description,
      }).catch(console.error)
    }

    this.ai.checkAndGenerateInterestAlert(userId, data.skillCategory).catch(console.error)

    const leveledUp = updatedUser.currentLevel > user.currentLevel

    return {
      log,
      pointsAwarded,
      streakMultiplier,
      newTotalXp: updatedUser.totalXp,
      newLevel: updatedUser.currentLevel,
      leveledUp,
    }
  }

  private getStreakMultiplier(streak: number): number {
    if (streak >= 30) return 1.5
    if (streak >= 14) return 1.25
    if (streak >= 7) return 1.1
    return 1.0
  }

  private calculateLevel(xp: number): number {
    return Math.floor((-1 + Math.sqrt(1 + 8 * xp / 100)) / 2) + 1
  }

  private async updateStreak(userId: string) {
    const today = new Date().toISOString().split('T')[0]
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })
    const lastDate = user.streakLastDate?.toISOString().split('T')[0]

    if (lastDate === today) return

    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const newStreak = lastDate === yesterday ? user.streakCount + 1 : 1

    await this.prisma.user.update({
      where: { id: userId },
      data: { streakCount: newStreak, streakLastDate: new Date() },
    })
  }

  private async updateQuestProgress(userId: string, skillCategory: SkillCategory) {
    const activeQuests = await this.prisma.userQuest.findMany({
      where: {
        userId,
        completedAt: null,
        expiresAt: { gt: new Date() },
        OR: [{ targetSkill: skillCategory }, { targetSkill: null }],
      },
    })

    for (const quest of activeQuests) {
      const newCount = quest.currentCount + 1
      const completed = newCount >= quest.targetCount

      await this.prisma.userQuest.update({
        where: { id: quest.id },
        data: {
          currentCount: newCount,
          completedAt: completed ? new Date() : null,
        },
      })

      if (completed) {
        await this.prisma.user.update({
          where: { id: userId },
          data: { totalXp: { increment: quest.rewardXp } },
        })
        if (quest.rewardCosmeticId) {
          await this.prisma.userCosmetic.upsert({
            where: { userId_cosmeticId: { userId, cosmeticId: quest.rewardCosmeticId } },
            create: { userId, cosmeticId: quest.rewardCosmeticId },
            update: {},
          })
        }
      }
    }
  }

  private async checkAchievements(userId: string, skillCategory: SkillCategory) {
    const logCount = await this.prisma.skillLog.count({
      where: { userId, skillCategory },
    })

    const allAchievements = await this.prisma.achievement.findMany()

    for (const achievement of allAchievements) {
      const condition = achievement.condition as any
      if (
        condition.type === 'log_count' &&
        (condition.skill === skillCategory || condition.skill === 'ALL') &&
        logCount >= condition.count
      ) {
        const existing = await this.prisma.userAchievement.findUnique({
          where: { userId_achievementId: { userId, achievementId: achievement.id } },
        })
        if (!existing) {
          await this.prisma.userAchievement.create({
            data: { userId, achievementId: achievement.id },
          })
          await this.prisma.user.update({
            where: { id: userId },
            data: { totalXp: { increment: achievement.xpReward } },
          })
        }
      }
    }
  }

  async getUserLogs(userId: string, limit: number, offset: number) {
    return this.prisma.skillLog.findMany({
      where: { userId },
      orderBy: { loggedAt: 'desc' },
      take: limit,
      skip: offset,
    })
  }

  async getWeeklyStats(userId: string) {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    const logs = await this.prisma.skillLog.findMany({
      where: { userId, loggedAt: { gte: oneWeekAgo } },
    })

    const byCategory = logs.reduce((acc, log) => {
      acc[log.skillCategory] = (acc[log.skillCategory] || 0) + log.pointsAwarded
      return acc
    }, {} as Record<string, number>)

    return {
      totalLogs: logs.length,
      totalPoints: logs.reduce((s, l) => s + l.pointsAwarded, 0),
      byCategory,
    }
  }
}
