import { HttpError } from '../httpErrors.js'
import { env } from '../env.js'

export function requireAdmin(req, _res, next) {
  const token = req.header('X-Admin-Token')
  if (!env.ADMIN_TOKEN) return next(new HttpError(500, 'Missing ADMIN_TOKEN'))
  if (!token || token !== env.ADMIN_TOKEN) return next(new HttpError(403, 'Forbidden'))
  return next()
}
