import { Queue, Worker } from 'bullmq'
import { PrismaClient } from '@prisma/client'
import Redis from 'ioredis'
import { AiService } from '../modules/ai/ai.service'
import { QuestService } from '../modules/quests/quests.service'

function makeBullConnection() {
  return new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
  })
}

export async function startJobs(prisma: PrismaClient, redis: Redis) {
  const aiService = new AiService(prisma, redis)
  const questService = new QuestService(prisma)

  const weeklyQueue = new Queue('weekly-insights', { connection: makeBullConnection() })
  new Worker('weekly-insights', async () => {
    const users = await prisma.user.findMany({ select: { id: true } })
    for (const user of users) {
      await aiService.generateWeeklySummary(user.id).catch(console.error)
    }
  }, { connection: makeBullConnection() })

  const dailyQueue = new Queue('daily-quests', { connection: makeBullConnection() })
  new Worker('daily-quests', async () => {
    const users = await prisma.user.findMany({ select: { id: true } })
    for (const user of users) {
      await questService.refreshDailyQuest(user.id).catch(console.error)
    }
  }, { connection: makeBullConnection() })

  const rustQueue = new Queue('rust-check', { connection: makeBullConnection() })
  new Worker('rust-check', async () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    await prisma.skillStat.updateMany({
      where: { lastLoggedAt: { lt: thirtyDaysAgo }, isRusty: false },
      data: { isRusty: true },
    })
  }, { connection: makeBullConnection() })

  await weeklyQueue.obliterate({ force: true }).catch(() => {})
  await dailyQueue.obliterate({ force: true }).catch(() => {})
  await rustQueue.obliterate({ force: true }).catch(() => {})

  await weeklyQueue.add('generate', {}, { repeat: { pattern: '0 20 * * 0' } })
  await dailyQueue.add('refresh', {}, { repeat: { pattern: '0 0 * * *' } })
  await rustQueue.add('check', {}, { repeat: { pattern: '0 1 * * *' } })

  console.log('Background jobs started')
}
