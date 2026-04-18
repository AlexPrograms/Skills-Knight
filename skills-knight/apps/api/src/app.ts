import Fastify, { FastifyInstance } from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import cookie from '@fastify/cookie'
import { PrismaClient } from '@prisma/client'
import Redis from 'ioredis'
import { Server } from 'socket.io'
import { authRoutes } from './modules/auth/auth.routes'
import { skillLogRoutes } from './modules/skillLog/skillLog.routes'
import { skillRoutes } from './modules/skills/skills.routes'
import { characterRoutes } from './modules/character/character.routes'
import { cosmeticRoutes } from './modules/cosmetics/cosmetics.routes'
import { questRoutes } from './modules/quests/quests.routes'
import { achievementRoutes } from './modules/achievements/achievements.routes'
import { aiRoutes } from './modules/ai/ai.routes'
import { startJobs } from './jobs'

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient
    redis: Redis
    io: Server
    authenticate: (request: any, reply: any) => Promise<void>
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { id: string; email: string }
    user: { id: string; email: string }
  }
}

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: true })

  const prisma = new PrismaClient()
  const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379')

  await app.register(cors, {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
  })
  await app.register(jwt, { secret: process.env.JWT_SECRET ?? 'fallback-secret-change-me' })
  await app.register(cookie)

  app.decorate('prisma', prisma)
  app.decorate('redis', redis)
  app.decorate('authenticate', async (request: any, reply: any) => {
    try {
      await request.jwtVerify()
    } catch {
      reply.status(401).send({ error: 'Unauthorized' })
    }
  })

  // Socket.io setup
  const io = new Server(app.server, {
    cors: { origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173', credentials: true },
  })
  app.decorate('io', io)

  io.use((socket, next) => {
    const token = socket.handshake.auth.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const payload = app.jwt.verify(token) as { id: string; email: string }
      ;(socket as any).userId = payload.id
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket) => {
    socket.on('join', (room: string) => {
      socket.join(room)
    })
    socket.on('disconnect', () => {})
  })

  // Routes
  await app.register(authRoutes, { prefix: '/api/auth' })
  await app.register(skillLogRoutes, { prefix: '/api/logs' })
  await app.register(skillRoutes, { prefix: '/api/skills' })
  await app.register(characterRoutes, { prefix: '/api/character' })
  await app.register(cosmeticRoutes, { prefix: '/api/cosmetics' })
  await app.register(questRoutes, { prefix: '/api/quests' })
  await app.register(achievementRoutes, { prefix: '/api/achievements' })
  await app.register(aiRoutes, { prefix: '/api/ai' })

  app.get('/health', async () => ({ status: 'ok' }))

  await startJobs(prisma, redis)

  // Cleanup on close
  app.addHook('onClose', async () => {
    await prisma.$disconnect()
    redis.disconnect()
  })

  return app
}
