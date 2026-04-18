import { FastifyInstance } from 'fastify'
import { z } from 'zod'

export async function skillRoutes(app: FastifyInstance) {
  // Get all skill stats for the current user
  app.get('/stats', { onRequest: [app.authenticate] }, async (req) => {
    const { days = '90' } = req.query as Record<string, string>
    const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000)

    const stats = await app.prisma.skillStat.findMany({
      where: { userId: req.user.id },
    })

    // Category totals for radar chart
    const categoryTotals = stats.reduce((acc, s) => {
      if (!acc[s.skillCategory]) acc[s.skillCategory] = { totalPoints: 0, subSkills: [] }
      acc[s.skillCategory].totalPoints += s.totalPoints
      acc[s.skillCategory].subSkills.push({
        name: s.subSkill,
        points: s.totalPoints,
        logs: s.logCount,
        isRusty: s.isRusty,
        lastLoggedAt: s.lastLoggedAt,
      })
      return acc
    }, {} as Record<string, any>)

    return { categoryTotals, stats }
  })

  // Timeline data for a specific category
  app.get('/timeline/:category', { onRequest: [app.authenticate] }, async (req) => {
    const { category } = req.params as { category: string }
    const { days = '30' } = req.query as Record<string, string>
    const since = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000)

    const logs = await app.prisma.skillLog.findMany({
      where: {
        userId: req.user.id,
        skillCategory: category as any,
        loggedAt: { gte: since },
      },
      orderBy: { loggedAt: 'asc' },
      select: { loggedAt: true, pointsAwarded: true, subSkill: true, effortLevel: true },
    })

    // Group by day
    const byDay: Record<string, number> = {}
    for (const log of logs) {
      const day = log.loggedAt.toISOString().split('T')[0]
      byDay[day] = (byDay[day] || 0) + log.pointsAwarded
    }

    return { logs, byDay }
  })

  // Mark skill as practiced (reset rusty flag manually)
  app.patch('/rusty/:statId', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { statId } = req.params as { statId: string }
    const stat = await app.prisma.skillStat.findFirst({
      where: { id: statId, userId: req.user.id },
    })
    if (!stat) return reply.status(404).send({ error: 'Not found' })

    return app.prisma.skillStat.update({
      where: { id: statId },
      data: { isRusty: false },
    })
  })
}
