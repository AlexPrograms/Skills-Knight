import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { CosmeticService } from '../cosmetics/cosmetics.service'
import { QuestService } from '../quests/quests.service'

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  async register(data: { email: string; username: string; password: string; dateOfBirth: Date }) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { username: data.username }] },
    })
    if (existing) {
      throw Object.assign(new Error('Email or username already taken'), { statusCode: 409 })
    }

    const passwordHash = await bcrypt.hash(data.password, 12)

    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        dateOfBirth: data.dateOfBirth,
      },
      select: {
        id: true, email: true, username: true, characterClass: true,
        activeSkinId: true, equippedItems: true, totalXp: true,
        currentLevel: true, streakCount: true, onboardingDone: true,
      },
    })

    // Assign default cosmetics and create first daily quest
    const cosmeticService = new CosmeticService(this.prisma)
    await cosmeticService.assignDefaultCosmetics(user.id)

    const questService = new QuestService(this.prisma)
    await questService.refreshDailyQuest(user.id)

    return { user }
  }

  async login(data: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: data.email } })
    if (!user) return null

    const valid = await bcrypt.compare(data.password, user.passwordHash)
    if (!valid) return null

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      characterClass: user.characterClass,
      activeSkinId: user.activeSkinId,
      equippedItems: user.equippedItems,
      totalXp: user.totalXp,
      currentLevel: user.currentLevel,
      streakCount: user.streakCount,
      onboardingDone: user.onboardingDone,
    }
  }
}
