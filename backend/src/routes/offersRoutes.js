import { Router } from 'express'
import { z } from 'zod'

import { prisma } from '../prisma.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { withIdempotency, saveIdempotencyResponse } from '../middleware/idempotency.js'
import { HttpError } from '../httpErrors.js'
import { audit } from '../services/auditService.js'

export const offersRoutes = Router()

offersRoutes.get('/', async (req, res, next) => {
  try {
    const status = req.query.status ? String(req.query.status) : 'ACTIVE'
    const offers = await prisma.offer.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { maker: { select: { id: true, email: true, displayName: true } } },
    })
    return res.json({ offers })
  } catch (err) {
    return next(err)
  }
})

offersRoutes.get('/:id', async (req, res, next) => {
  try {
    const offer = await prisma.offer.findUnique({
      where: { id: req.params.id },
      include: { maker: { select: { id: true, email: true, displayName: true } } },
    })
    if (!offer) return next(new HttpError(404, 'Offer not found'))
    return res.json({ offer })
  } catch (err) {
    return next(err)
  }
})

offersRoutes.post('/', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const body = z
      .object({
        type: z.enum(['BUY', 'SELL']),
        baseAsset: z.string().min(1),
        quoteAsset: z.string().min(1).optional(),
        fiatCurrency: z.string().min(1).optional(),
        price: z.union([z.string().min(1), z.number().positive()]),
        minAmount: z.union([z.string().min(1), z.number().positive()]),
        maxAmount: z.union([z.string().min(1), z.number().positive()]),
        paymentMethods: z.string().min(1),
        terms: z.string().max(5000).optional(),
      })
      .parse(req.body)

    if (!body.quoteAsset && !body.fiatCurrency) throw new HttpError(400, 'Must provide quoteAsset or fiatCurrency')

    const offer = await prisma.offer.create({
      data: {
        makerId: req.user.id,
        type: body.type,
        baseAsset: body.baseAsset,
        quoteAsset: body.quoteAsset,
        fiatCurrency: body.fiatCurrency,
        price: String(body.price),
        minAmount: String(body.minAmount),
        maxAmount: String(body.maxAmount),
        paymentMethods: body.paymentMethods,
        terms: body.terms,
      },
    })

    await audit('OFFER_CREATED', { actorId: req.user.id, offerId: offer.id, payload: { type: offer.type } })

    const response = { offer }
    await saveIdempotencyResponse(req, response)
    return res.status(201).json(response)
  } catch (err) {
    return next(err)
  }
})

offersRoutes.post('/:id/pause', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const offer = await prisma.offer.findUnique({ where: { id: req.params.id } })
    if (!offer) return next(new HttpError(404, 'Offer not found'))
    if (offer.makerId !== req.user.id) return next(new HttpError(403, 'Forbidden'))

    const updated = await prisma.offer.update({ where: { id: offer.id }, data: { status: 'PAUSED' } })
    await audit('OFFER_PAUSED', { actorId: req.user.id, offerId: offer.id })

    const response = { offer: updated }
    await saveIdempotencyResponse(req, response)
    return res.json(response)
  } catch (err) {
    return next(err)
  }
})

offersRoutes.post('/:id/close', requireAuth, withIdempotency, async (req, res, next) => {
  try {
    const offer = await prisma.offer.findUnique({ where: { id: req.params.id } })
    if (!offer) return next(new HttpError(404, 'Offer not found'))
    if (offer.makerId !== req.user.id) return next(new HttpError(403, 'Forbidden'))

    const updated = await prisma.offer.update({ where: { id: offer.id }, data: { status: 'CLOSED' } })
    await audit('OFFER_CLOSED', { actorId: req.user.id, offerId: offer.id })

    const response = { offer: updated }
    await saveIdempotencyResponse(req, response)
    return res.json(response)
  } catch (err) {
    return next(err)
  }
})
