import { FastifyInstance } from 'fastify'
import { QuestService } from './quests.service'

export async function questRoutes(app: FastifyInstance) {
  const service = new QuestService(app.prisma)

  app.get('/', { onRequest: [app.authenticate] }, async (req) => {
    return service.getUserQuests(req.user.id)
  })

  app.get('/daily', { onRequest: [app.authenticate] }, async (req) => {
    return service.refreshDailyQuest(req.user.id)
  })

  app.post('/weekly', { onRequest: [app.authenticate] }, async (req) => {
    return service.createWeeklyQuest(req.user.id)
  })
}
