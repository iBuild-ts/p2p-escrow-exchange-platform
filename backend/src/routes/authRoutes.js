import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../prisma.js'
import { HttpError } from '../httpErrors.js'
import { signJwt } from '../auth.js'

export const authRoutes = Router()

authRoutes.post('/register', async (req, res, next) => {
  try {
    const body = z
      .object({ email: z.string().email(), password: z.string().min(8), displayName: z.string().min(1).optional() })
      .parse(req.body)

    const passwordHash = await bcrypt.hash(body.password, 10)

    const user = await prisma.user.create({
      data: { email: body.email.toLowerCase(), passwordHash, displayName: body.displayName },
      select: { id: true, email: true, displayName: true },
    })

    // Create empty balances lazily in real world; for demo we skip.
    const token = signJwt({ sub: user.id, email: user.email })
    return res.status(201).json({ user, token })
  } catch (err) {
    if (err?.code === 'P2002') return next(new HttpError(409, 'Email already in use'))
    return next(err)
  }
})

authRoutes.post('/login', async (req, res, next) => {
  try {
    const body = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body)

    const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } })
    if (!user) return next(new HttpError(401, 'Invalid credentials'))

    const ok = await bcrypt.compare(body.password, user.passwordHash)
    if (!ok) return next(new HttpError(401, 'Invalid credentials'))

    const token = signJwt({ sub: user.id, email: user.email })
    return res.status(200).json({ user: { id: user.id, email: user.email, displayName: user.displayName }, token })
  } catch (err) {
    return next(err)
  }
})
