import { PrismaClient } from '@prisma/client'

export class CosmeticService {
  constructor(private prisma: PrismaClient) {}

  async assignDefaultCosmetics(userId: string) {
    const defaults = await this.prisma.cosmeticItem.findMany({
      where: { unlockType: 'DEFAULT' },
    })

    for (const item of defaults) {
      await this.prisma.userCosmetic.upsert({
        where: { userId_cosmeticId: { userId, cosmeticId: item.id } },
        create: { userId, cosmeticId: item.id },
        update: {},
      })
    }

    // Auto-equip default items
    if (defaults.length > 0) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { equippedItems: defaults.map(d => d.id) },
      })
    }
  }

  async checkXpUnlocks(userId: string, totalXp: number) {
    const unlockable = await this.prisma.cosmeticItem.findMany({
      where: { unlockType: 'XP_THRESHOLD', unlockThreshold: { lte: totalXp } },
    })

    for (const item of unlockable) {
      await this.prisma.userCosmetic.upsert({
        where: { userId_cosmeticId: { userId, cosmeticId: item.id } },
        create: { userId, cosmeticId: item.id },
        update: {},
      })
    }
  }

  async checkStreakUnlocks(userId: string, streakCount: number) {
    const unlockable = await this.prisma.cosmeticItem.findMany({
      where: { unlockType: 'STREAK', unlockThreshold: { lte: streakCount } },
    })

    for (const item of unlockable) {
      await this.prisma.userCosmetic.upsert({
        where: { userId_cosmeticId: { userId, cosmeticId: item.id } },
        create: { userId, cosmeticId: item.id },
        update: {},
      })
    }
  }
}
