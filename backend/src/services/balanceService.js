import { prisma } from '../prisma.js'
import { HttpError } from '../httpErrors.js'

function toDecimalString(amount) {
  if (typeof amount === 'number') return String(amount)
  return amount
}

export async function getOrCreateBalance(tx, { userId, asset }) {
  const existing = await tx.balance.findUnique({ where: { userId_asset: { userId, asset } } })
  if (existing) return existing
  return tx.balance.create({
    data: { userId, asset, available: '0', held: '0' },
  })
}

export async function lockBalanceRow(tx, { userId, asset }) {
  try {
    await tx.$executeRaw`
      SELECT 1 FROM "Balance" WHERE "userId" = ${userId} AND "asset" = ${asset} FOR UPDATE
    `
  } catch {
    // SQLite doesn't support FOR UPDATE; it uses database-level write locks.
  }
}

export async function mintBalance({ userId, asset, amount }) {
  const amt = toDecimalString(amount)
  return prisma.$transaction(async (tx) => {
    const bal = await getOrCreateBalance(tx, { userId, asset })
    await lockBalanceRow(tx, { userId, asset })

    const updated = await tx.balance.update({
      where: { id: bal.id },
      data: { available: { increment: amt } },
    })

    return updated
  })
}

export async function moveAvailableToHeld(tx, { userId, asset, amount }) {
  const amt = toDecimalString(amount)
  const bal = await getOrCreateBalance(tx, { userId, asset })
  await lockBalanceRow(tx, { userId, asset })

  const fresh = await tx.balance.findUnique({ where: { id: bal.id } })
  if (!fresh) throw new HttpError(500, 'Balance missing')

  if (fresh.available.lt(amt)) throw new HttpError(400, 'Insufficient available balance')

  return tx.balance.update({
    where: { id: bal.id },
    data: {
      available: { decrement: amt },
      held: { increment: amt },
    },
  })
}

export async function moveHeldToAvailable(tx, { userId, asset, amount }) {
  const amt = toDecimalString(amount)
  const bal = await getOrCreateBalance(tx, { userId, asset })
  await lockBalanceRow(tx, { userId, asset })

  const fresh = await tx.balance.findUnique({ where: { id: bal.id } })
  if (!fresh) throw new HttpError(500, 'Balance missing')

  if (fresh.held.lt(amt)) throw new HttpError(400, 'Insufficient held balance')

  return tx.balance.update({
    where: { id: bal.id },
    data: {
      held: { decrement: amt },
      available: { increment: amt },
    },
  })
}

export async function transferHeldToUser(tx, { fromUserId, toUserId, asset, amount }) {
  const amt = toDecimalString(amount)
  const fromBal = await getOrCreateBalance(tx, { userId: fromUserId, asset })
  const toBal = await getOrCreateBalance(tx, { userId: toUserId, asset })

  await lockBalanceRow(tx, { userId: fromUserId, asset })
  await lockBalanceRow(tx, { userId: toUserId, asset })

  const freshFrom = await tx.balance.findUnique({ where: { id: fromBal.id } })
  if (!freshFrom) throw new HttpError(500, 'Balance missing')
  if (freshFrom.held.lt(amt)) throw new HttpError(400, 'Insufficient held balance')

  await tx.balance.update({
    where: { id: fromBal.id },
    data: { held: { decrement: amt } },
  })

  await tx.balance.update({
    where: { id: toBal.id },
    data: { available: { increment: amt } },
  })
}
