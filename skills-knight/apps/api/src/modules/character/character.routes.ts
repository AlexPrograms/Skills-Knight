import { FastifyInstance } from 'fastify'
import { z } from 'zod'

export async function characterRoutes(app: FastifyInstance) {
  app.get('/', { onRequest: [app.authenticate] }, async (req) => {
    const user = await app.prisma.user.findUniqueOrThrow({
      where: { id: req.user.id },
      select: {
        id: true, username: true, characterClass: true, activeSkinId: true,
        equippedItems: true, totalXp: true, currentLevel: true,
        streakCount: true, createdAt: true,
        ownedCosmetics: {
          include: { cosmetic: true },
        },
      },
    })
    return user
  })

  app.patch('/equip', { onRequest: [app.authenticate] }, async (req, reply) => {
    const body = z.object({
      cosmeticId: z.string(),
      slot: z.enum(['HEAD', 'BODY', 'ACCESSORY', 'BACKGROUND', 'EMOTE']),
    }).parse(req.body)

    // Verify user owns this cosmetic
    const owned = await app.prisma.userCosmetic.findFirst({
      where: { userId: req.user.id, cosmeticId: body.cosmeticId },
      include: { cosmetic: true },
    })
    if (!owned) return reply.status(403).send({ error: 'You do not own this item' })

    // Get current equipped items, replace the item in the same slot type
    const user = await app.prisma.user.findUniqueOrThrow({ where: { id: req.user.id } })
    const equipped = user.equippedItems

    // Remove any currently equipped item of the same type
    const allCosmetics = await app.prisma.cosmeticItem.findMany({
      where: { id: { in: equipped }, type: owned.cosmetic.type },
    })
    const toRemove = allCosmetics.map(c => c.id)
    const newEquipped = [...equipped.filter(id => !toRemove.includes(id)), body.cosmeticId]

    return app.prisma.user.update({
      where: { id: req.user.id },
      data: { equippedItems: newEquipped },
      select: { equippedItems: true },
    })
  })

  app.patch('/unequip', { onRequest: [app.authenticate] }, async (req) => {
    const body = z.object({ cosmeticId: z.string() }).parse(req.body)
    const user = await app.prisma.user.findUniqueOrThrow({ where: { id: req.user.id } })

    return app.prisma.user.update({
      where: { id: req.user.id },
      data: { equippedItems: user.equippedItems.filter(id => id !== body.cosmeticId) },
      select: { equippedItems: true },
    })
  })

  app.patch('/class', { onRequest: [app.authenticate] }, async (req) => {
    const body = z.object({
      characterClass: z.enum(['KNIGHT', 'WIZARD', 'ROGUE', 'BARD', 'ENGINEER']),
    }).parse(req.body)

    return app.prisma.user.update({
      where: { id: req.user.id },
      data: { characterClass: body.characterClass },
      select: { id: true, characterClass: true },
    })
  })
}
