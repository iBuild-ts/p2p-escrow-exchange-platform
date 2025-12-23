import crypto from 'crypto'
import { prisma } from '../prisma.js'
import { HttpError } from '../httpErrors.js'

export async function withIdempotency(req, res, next) {
  const key = req.header('Idempotency-Key')
  if (!key) return next()

  if (!req.user?.id) return next(new HttpError(500, 'Idempotency requires auth'))

  const requestHash = crypto
    .createHash('sha256')
    .update(JSON.stringify({ body: req.body, query: req.query }))
    .digest('hex')

  const existing = await prisma.idempotencyKey.findUnique({
    where: { userId_key: { userId: req.user.id, key } },
  })

  if (existing) {
    if (existing.route !== req.path || existing.requestHash !== requestHash) {
      return next(new HttpError(409, 'Idempotency-Key reuse with different request'))
    }
    return res.status(200).json(existing.responseJson)
  }

  res.locals.__idempotency = { key, route: req.path, requestHash }
  return next()
}

export async function saveIdempotencyResponse(req, responseJson) {
  const meta = req?.res?.locals?.__idempotency
  if (!meta || !req.user?.id) return

  await prisma.idempotencyKey.create({
    data: {
      userId: req.user.id,
      key: meta.key,
      route: meta.route,
      requestHash: meta.requestHash,
      responseJson,
    },
  })
}
