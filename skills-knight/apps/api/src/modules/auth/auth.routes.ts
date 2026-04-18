import { FastifyInstance } from 'fastify'
import { z } from 'zod'
import { AuthService } from './auth.service'

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8),
  dateOfBirth: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

export async function authRoutes(app: FastifyInstance) {
  const service = new AuthService(app.prisma)

  app.post('/register', async (req, reply) => {
    const body = registerSchema.parse(req.body)
    const dob = new Date(body.dateOfBirth)
    const age = (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000)

    if (age < 13) {
      return reply.status(403).send({ error: 'Parental consent required', requiresParentalConsent: true })
    }

    const result = await service.register({ ...body, dateOfBirth: dob })
    const accessToken = app.jwt.sign({ id: result.user.id, email: result.user.email }, { expiresIn: '15m' })
    const refreshToken = app.jwt.sign({ id: result.user.id, email: result.user.email }, { expiresIn: '30d' })

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh',
      maxAge: 30 * 24 * 60 * 60,
    })

    return reply.status(201).send({ accessToken, user: result.user })
  })

  app.post('/login', async (req, reply) => {
    const body = loginSchema.parse(req.body)
    const result = await service.login(body)

    if (!result) {
      return reply.status(401).send({ error: 'Invalid credentials' })
    }

    const accessToken = app.jwt.sign({ id: result.id, email: result.email }, { expiresIn: '15m' })
    const refreshToken = app.jwt.sign({ id: result.id, email: result.email }, { expiresIn: '30d' })

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/api/auth/refresh',
      maxAge: 30 * 24 * 60 * 60,
    })

    return { accessToken, user: result }
  })

  app.post('/refresh', async (req, reply) => {
    const refreshToken = req.cookies.refreshToken
    if (!refreshToken) return reply.status(401).send({ error: 'No refresh token' })

    try {
      const payload = app.jwt.verify(refreshToken) as { id: string; email: string }
      const accessToken = app.jwt.sign({ id: payload.id, email: payload.email }, { expiresIn: '15m' })
      return { accessToken }
    } catch {
      return reply.status(401).send({ error: 'Invalid refresh token' })
    }
  })

  app.post('/logout', { onRequest: [app.authenticate] }, async (req, reply) => {
    reply.clearCookie('refreshToken', { path: '/api/auth/refresh' })
    return { success: true }
  })

  app.get('/me', { onRequest: [app.authenticate] }, async (req) => {
    const user = await app.prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, email: true, username: true, characterClass: true,
        activeSkinId: true, equippedItems: true, totalXp: true,
        currentLevel: true, streakCount: true, onboardingDone: true,
      },
    })
    return user
  })

  app.patch('/onboarding', { onRequest: [app.authenticate] }, async (req) => {
    const body = z.object({
      characterClass: z.enum(['KNIGHT', 'WIZARD', 'ROGUE', 'BARD', 'ENGINEER']).optional(),
      onboardingDone: z.boolean().optional(),
    }).parse(req.body)

    return app.prisma.user.update({
      where: { id: req.user.id },
      data: body,
      select: { id: true, characterClass: true, onboardingDone: true },
    })
  })
}
