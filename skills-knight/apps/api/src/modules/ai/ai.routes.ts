import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { AiService } from './ai.service'

export async function aiRoutes(app: FastifyInstance) {
  const service = new AiService(app.prisma, app.redis)

  app.get('/insights', { onRequest: [app.authenticate] }, async (req) => {
    return service.getInsights(req.user.id)
  })

  app.patch('/insights/:id/read', { onRequest: [app.authenticate] }, async (req, reply) => {
    const { id } = req.params as { id: string }
    await service.markInsightRead(id, req.user.id)
    return { success: true }
  })

  app.post('/insights/career', { onRequest: [app.authenticate] }, async (req) => {
    await service.generateCareerInsight(req.user.id)
    return { queued: true }
  })

  app.post('/insights/strength', { onRequest: [app.authenticate] }, async (req) => {
    await service.generateStrengthInsight(req.user.id)
    return { queued: true }
  })

  app.post('/insights/weekly', { onRequest: [app.authenticate] }, async (req) => {
    await service.generateWeeklySummary(req.user.id)
    return { queued: true }
  })
}
