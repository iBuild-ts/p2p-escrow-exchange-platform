import { Router } from 'express'
import { z } from 'zod'

import { requireAuth } from '../middleware/authMiddleware.js'
import { prisma } from '../prisma.js'
import { mintBalance } from '../services/balanceService.js'

export const balancesRoutes = Router()

balancesRoutes.get('/me', requireAuth, async (req, res, next) => {
  try {
    const balances = await prisma.balance.findMany({
      where: { userId: req.user.id },
      orderBy: { asset: 'asc' },
    })
    return res.json({ balances })
  } catch (err) {
    return next(err)
  }
})

// Dev-only: mint test funds
balancesRoutes.post('/mint', requireAuth, async (req, res, next) => {
  try {
    const body = z
      .object({ asset: z.string().min(1), amount: z.union([z.string().min(1), z.number().positive()]) })
      .parse(req.body)

    const bal = await mintBalance({ userId: req.user.id, asset: body.asset, amount: body.amount })
    return res.status(200).json({ balance: bal })
  } catch (err) {
    return next(err)
  }
})
