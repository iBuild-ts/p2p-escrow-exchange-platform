import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../prisma.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { withIdempotency, saveIdempotencyResponse } from '../middleware/idempotency.js'
import { requireAdmin } from '../middleware/adminMiddleware.js'
import { HttpError } from '../httpErrors.js'
import { audit } from '../services/auditService.js'
import { moveAvailableToHeld, moveHeldToAvailable, transferHeldToUser, lockBalanceRow, getOrCreateBalance } from '../services/balanceService.js'
import { emitTradeUpdate } from '../socket.js'

export const tradesRoutes = Router()

async function lockTradeRow(tx, tradeId) {
  try {
    await tx.$executeRaw`
      SELECT 1 FROM "Trade" WHERE id = ${tradeId} FOR UPDATE
    `
  } catch {
    // SQLite doesn't support FOR UPDATE; it uses database-level write locks.
  }
}

tradesRoutes.get('/me', requireAuth, async (req, res, next) => {
  try {
    const trades = await prisma.trade.findMany({
      where: {
        OR: [{ buyerId: req.user.id }, { sellerId: req.user.id }],
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { offer: true, escrowHold: true, dispute: true },
    })
    return res.json({ trades })
  } catch (err) {
    return next(err)
  }
})

tradesRoutes.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const trade = await prisma.trade.findUnique({
      where: { id: req.params.id },
      include: { offer: true, escrowHold: true, dispute: true },
    })
    if (!trade) return next(new HttpError(404, 'Trade not found'))
    if (![trade.buyerId, trade.sellerId].includes(req.user.id)) return next(new HttpError(403, 'Forbidden'))

    return res.json({ trade })
  } catch (err) {
    return next(err)
  }
})

// Accept a trade against an offer.
// For SELL offer: maker is seller; taker is buyer.
// For BUY offer: maker is buyer; taker is seller.
// Seller's funds are locked into held immediately.
tradesRoutes.post('/', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const body = z
      .object({
        offerId: z.string().min(1),
        amount: z.union([z.string().min(1), z.number().positive()]),
      })
      .parse(req.body)

    const result = await prisma.$transaction(async (tx) => {
      const offer = await tx.offer.findUnique({ where: { id: body.offerId } })
      if (!offer) throw new HttpError(404, 'Offer not found')
      if (offer.status !== 'ACTIVE') throw new HttpError(400, 'Offer not active')
      if (offer.makerId === req.user.id) throw new HttpError(400, 'Cannot trade your own offer')

      const amount = String(body.amount)

      // Range checks.
      if (offer.minAmount.gt(amount) || offer.maxAmount.lt(amount)) {
        throw new HttpError(400, 'Amount outside offer limits')
      }

      const buyerId = offer.type === 'SELL' ? req.user.id : offer.makerId
      const sellerId = offer.type === 'SELL' ? offer.makerId : req.user.id

      // Lock seller funds.
      await getOrCreateBalance(tx, { userId: sellerId, asset: offer.baseAsset })
      await lockBalanceRow(tx, { userId: sellerId, asset: offer.baseAsset })
      await moveAvailableToHeld(tx, { userId: sellerId, asset: offer.baseAsset, amount })

      const trade = await tx.trade.create({
        data: {
          offerId: offer.id,
          buyerId,
          sellerId,
          status: 'FUNDS_LOCKED',
          asset: offer.baseAsset,
          amount,
          price: offer.price,
        },
        include: { offer: true },
      })

      await tx.escrowHold.create({
        data: {
          tradeId: trade.id,
          userId: sellerId,
          asset: offer.baseAsset,
          amount,
        },
      })

      await audit('TRADE_REQUESTED', { actorId: req.user.id, tradeId: trade.id, offerId: offer.id })
      await audit('FUNDS_LOCKED', { actorId: req.user.id, tradeId: trade.id, payload: { sellerId } })

      return trade
    })

    emitTradeUpdate(result.id, { tradeId: result.id, status: result.status })

    const response = { trade: result }
    await saveIdempotencyResponse(req, response)
    return res.status(201).json(response)
  } catch (err) {
    return next(err)
  }
})

tradesRoutes.post('/:id/mark-paid', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const body = z.object({ paymentRef: z.string().min(1).max(200).optional() }).parse(req.body)

    const trade = await prisma.$transaction(async (tx) => {
      const t = await tx.trade.findUnique({ where: { id: req.params.id } })
      if (!t) throw new HttpError(404, 'Trade not found')
      if (t.buyerId !== req.user.id) throw new HttpError(403, 'Only buyer can mark paid')

      await lockTradeRow(tx, t.id)
      const fresh = await tx.trade.findUnique({ where: { id: t.id } })
      if (!fresh) throw new HttpError(404, 'Trade not found')

      if (fresh.status !== 'FUNDS_LOCKED') throw new HttpError(400, 'Trade not in FUNDS_LOCKED')

      const updated = await tx.trade.update({
        where: { id: fresh.id },
        data: { status: 'PAYMENT_MARKED', paymentRef: body.paymentRef, paymentMarkedAt: new Date() },
        include: { offer: true, escrowHold: true, dispute: true },
      })

      await audit('PAYMENT_MARKED', { actorId: req.user.id, tradeId: fresh.id })
      return updated
    })

    emitTradeUpdate(trade.id, { tradeId: trade.id, status: trade.status })

    const response = { trade }
    await saveIdempotencyResponse(req, response)
    return res.json(response)
  } catch (err) {
    return next(err)
  }
})

tradesRoutes.post('/:id/release', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const trade = await prisma.$transaction(async (tx) => {
      const t = await tx.trade.findUnique({ where: { id: req.params.id }, include: { escrowHold: true, offer: true } })
      if (!t) throw new HttpError(404, 'Trade not found')
      if (t.buyerId !== req.user.id) throw new HttpError(403, 'Only buyer can release')

      await lockTradeRow(tx, t.id)
      const fresh = await tx.trade.findUnique({ where: { id: t.id }, include: { escrowHold: true, offer: true } })
      if (!fresh) throw new HttpError(404, 'Trade not found')

      if (fresh.status !== 'PAYMENT_MARKED') throw new HttpError(400, 'Trade not in PAYMENT_MARKED')
      if (!fresh.escrowHold) throw new HttpError(500, 'Missing escrow hold')

      // Move held funds from seller to buyer.
      await transferHeldToUser(tx, { fromUserId: fresh.sellerId, toUserId: fresh.buyerId, asset: fresh.asset, amount: fresh.amount })

      const updated = await tx.trade.update({
        where: { id: fresh.id },
        data: { status: 'RELEASED' },
        include: { offer: true, escrowHold: true, dispute: true },
      })

      await audit('TRADE_RELEASED', { actorId: req.user.id, tradeId: fresh.id })
      return updated
    })

    emitTradeUpdate(trade.id, { tradeId: trade.id, status: trade.status })

    const response = { trade }
    await saveIdempotencyResponse(req, response)
    return res.json(response)
  } catch (err) {
    return next(err)
  }
})

tradesRoutes.post('/:id/cancel', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const trade = await prisma.$transaction(async (tx) => {
      const t = await tx.trade.findUnique({ where: { id: req.params.id }, include: { escrowHold: true } })
      if (!t) throw new HttpError(404, 'Trade not found')
      if (![t.buyerId, t.sellerId].includes(req.user.id)) throw new HttpError(403, 'Forbidden')

      await lockTradeRow(tx, t.id)
      const fresh = await tx.trade.findUnique({ where: { id: t.id }, include: { escrowHold: true } })
      if (!fresh) throw new HttpError(404, 'Trade not found')

      if (!['FUNDS_LOCKED', 'REQUESTED'].includes(fresh.status)) throw new HttpError(400, 'Trade not cancelable')

      // Only buyer can cancel after funds are locked (prevents seller griefing).
      if (fresh.status === 'FUNDS_LOCKED' && fresh.buyerId !== req.user.id) throw new HttpError(403, 'Only buyer can cancel at this stage')

      // Refund held to seller if locked.
      if (fresh.status === 'FUNDS_LOCKED' && fresh.escrowHold) {
        await moveHeldToAvailable(tx, { userId: fresh.sellerId, asset: fresh.asset, amount: fresh.amount })
      }

      const updated = await tx.trade.update({
        where: { id: fresh.id },
        data: { status: 'CANCELED' },
        include: { offer: true, escrowHold: true, dispute: true },
      })

      await audit('TRADE_CANCELED', { actorId: req.user.id, tradeId: fresh.id })
      return updated
    })

    emitTradeUpdate(trade.id, { tradeId: trade.id, status: trade.status })

    const response = { trade }
    await saveIdempotencyResponse(req, response)
    return res.json(response)
  } catch (err) {
    return next(err)
  }
})

tradesRoutes.post('/:id/dispute', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const body = z.object({ reason: z.string().min(3).max(2000), evidenceUrl: z.string().url().optional() }).parse(req.body)

    const trade = await prisma.$transaction(async (tx) => {
      const t = await tx.trade.findUnique({ where: { id: req.params.id }, include: { dispute: true } })
      if (!t) throw new HttpError(404, 'Trade not found')
      if (![t.buyerId, t.sellerId].includes(req.user.id)) throw new HttpError(403, 'Forbidden')

      await lockTradeRow(tx, t.id)
      const fresh = await tx.trade.findUnique({ where: { id: t.id }, include: { dispute: true } })
      if (!fresh) throw new HttpError(404, 'Trade not found')

      if (fresh.status !== 'PAYMENT_MARKED') throw new HttpError(400, 'Trade not in PAYMENT_MARKED')
      if (fresh.dispute) throw new HttpError(400, 'Dispute already exists')

      await tx.dispute.create({
        data: { tradeId: fresh.id, reason: body.reason, evidenceUrl: body.evidenceUrl },
      })

      const updated = await tx.trade.update({
        where: { id: fresh.id },
        data: { status: 'DISPUTED' },
        include: { offer: true, escrowHold: true, dispute: true },
      })

      await audit('DISPUTE_OPENED', { actorId: req.user.id, tradeId: fresh.id })
      return updated
    })

    emitTradeUpdate(trade.id, { tradeId: trade.id, status: trade.status })

    const response = { trade }
    await saveIdempotencyResponse(req, response)
    return res.json(response)
  } catch (err) {
    return next(err)
  }
})

// Admin resolution endpoint.
// winner="BUYER" releases funds to buyer; winner="SELLER" refunds seller.
tradesRoutes.post('/:id/resolve', requireAdmin, async (req, res, next) => {
  try {
    const body = z
      .object({ winner: z.enum(['BUYER', 'SELLER']), resolution: z.string().min(3).max(2000) })
      .parse(req.body)

    const trade = await prisma.$transaction(async (tx) => {
      const t = await tx.trade.findUnique({ where: { id: req.params.id }, include: { dispute: true } })
      if (!t) throw new HttpError(404, 'Trade not found')

      await lockTradeRow(tx, t.id)
      const fresh = await tx.trade.findUnique({ where: { id: t.id }, include: { dispute: true } })
      if (!fresh) throw new HttpError(404, 'Trade not found')

      if (fresh.status !== 'DISPUTED') throw new HttpError(400, 'Trade not disputed')
      if (!fresh.dispute) throw new HttpError(500, 'Missing dispute')

      if (body.winner === 'BUYER') {
        await transferHeldToUser(tx, { fromUserId: fresh.sellerId, toUserId: fresh.buyerId, asset: fresh.asset, amount: fresh.amount })
      } else {
        await moveHeldToAvailable(tx, { userId: fresh.sellerId, asset: fresh.asset, amount: fresh.amount })
      }

      await tx.dispute.update({
        where: { id: fresh.dispute.id },
        data: { status: 'RESOLVED', resolvedAt: new Date(), resolution: body.resolution },
      })

      const updated = await tx.trade.update({
        where: { id: fresh.id },
        data: { status: body.winner === 'BUYER' ? 'RESOLVED_RELEASE' : 'RESOLVED_REFUND' },
        include: { offer: true, escrowHold: true, dispute: true },
      })

      await audit('DISPUTE_RESOLVED', { actorId: null, tradeId: fresh.id, payload: { winner: body.winner } })
      return updated
    })

    emitTradeUpdate(trade.id, { tradeId: trade.id, status: trade.status })

    return res.json({ trade })
  } catch (err) {
    return next(err)
  }
})
