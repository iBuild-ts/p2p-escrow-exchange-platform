import { prisma } from '../prisma.js'

export async function audit(type, { actorId, offerId, tradeId, payload }) {
  await prisma.auditEvent.create({
    data: {
      type,
      actorId: actorId || undefined,
      offerId: offerId || undefined,
      tradeId: tradeId || undefined,
      payload: payload || undefined,
    },
  })
}
