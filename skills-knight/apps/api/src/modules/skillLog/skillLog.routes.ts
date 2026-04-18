import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { SkillLogService } from './skillLog.service'

const createLogSchema = z.object({
  skillCategory: z.enum(['SCIENCE', 'TECHNOLOGY', 'CREATIVE', 'HUMANITIES', 'LANGUAGES', 'SOCIAL', 'SPORT', 'PRACTICAL']),
  subSkill: z.string().min(1).max(100),
  effortLevel: z.enum(['LIGHT', 'MEDIUM', 'DEEP']),
  description: z.string().max(500).optional(),
  enjoymentRating: z.number().int().min(1).max(5).optional(),
  moodTag: z.string().max(50).optional(),
  durationMinutes: z.number().int().positive().optional(),
})

export async function skillLogRoutes(app: FastifyInstance) {
  const service = new SkillLogService(app.prisma, app.redis)

  app.post('/', { onRequest: [app.authenticate] }, async (req, reply) => {
    const userId = req.user.id
    const body = createLogSchema.parse(req.body)
    const result = await service.createLog(userId, body)

    app.io.to(`user:${userId}`).emit('points:awarded', {
      points: result.pointsAwarded,
      newTotal: result.newTotalXp,
      leveledUp: result.leveledUp,
    })

    return reply.status(201).send(result)
  })

  app.get('/', { onRequest: [app.authenticate] }, async (req) => {
    const userId = req.user.id
    const { limit = '20', offset = '0' } = req.query as Record<string, string>
    return service.getUserLogs(userId, Number(limit), Number(offset))
  })

  app.get('/stats/weekly', { onRequest: [app.authenticate] }, async (req) => {
    const userId = req.user.id
    return service.getWeeklyStats(userId)
  })
}
