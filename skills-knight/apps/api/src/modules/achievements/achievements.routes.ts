import { FastifyInstance } from 'fastify'

export async function achievementRoutes(app: FastifyInstance) {
  app.get('/', { onRequest: [app.authenticate] }, async (req) => {
    const earned = await app.prisma.userAchievement.findMany({
      where: { userId: req.user.id },
      include: { achievement: true },
      orderBy: { earnedAt: 'desc' },
    })
    return earned
  })

  app.get('/all', { onRequest: [app.authenticate] }, async (req) => {
    const all = await app.prisma.achievement.findMany({ orderBy: { xpReward: 'asc' } })
    const earned = await app.prisma.userAchievement.findMany({
      where: { userId: req.user.id },
      select: { achievementId: true, earnedAt: true },
    })
    const earnedMap = Object.fromEntries(earned.map(e => [e.achievementId, e.earnedAt]))

    return all.map(a => ({
      ...a,
      earned: !!earnedMap[a.id],
      earnedAt: earnedMap[a.id] ?? null,
    }))
  })
}
