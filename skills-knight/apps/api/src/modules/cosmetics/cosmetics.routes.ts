import { FastifyInstance } from 'fastify'

export async function cosmeticRoutes(app: FastifyInstance) {
  app.get('/', { onRequest: [app.authenticate] }, async (req) => {
    const owned = await app.prisma.userCosmetic.findMany({
      where: { userId: req.user.id },
      include: { cosmetic: true },
    })
    return owned.map(o => ({ ...o.cosmetic, unlockedAt: o.unlockedAt }))
  })

  app.get('/all', { onRequest: [app.authenticate] }, async () => {
    return app.prisma.cosmeticItem.findMany({
      orderBy: [{ unlockType: 'asc' }, { rarity: 'asc' }],
    })
  })

  app.get('/unlockable', { onRequest: [app.authenticate] }, async (req) => {
    const user = await app.prisma.user.findUniqueOrThrow({ where: { id: req.user.id } })
    const owned = await app.prisma.userCosmetic.findMany({
      where: { userId: req.user.id },
      select: { cosmeticId: true },
    })
    const ownedIds = owned.map(o => o.cosmeticId)

    return app.prisma.cosmeticItem.findMany({
      where: {
        id: { notIn: ownedIds },
        OR: [
          { unlockType: 'XP_THRESHOLD', unlockThreshold: { lte: user.totalXp } },
          { unlockType: 'STREAK', unlockThreshold: { lte: user.streakCount } },
        ],
      },
    })
  })
}
