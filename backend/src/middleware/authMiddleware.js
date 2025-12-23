import { HttpError } from '../httpErrors.js'
import { verifyJwt } from '../auth.js'

export function requireAuth(req, _res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) return next(new HttpError(401, 'Missing auth token'))
  const token = header.slice('Bearer '.length)

  try {
    const decoded = verifyJwt(token)
    req.user = { id: decoded.sub, email: decoded.email }
    return next()
  } catch {
    return next(new HttpError(401, 'Invalid auth token'))
  }
}
