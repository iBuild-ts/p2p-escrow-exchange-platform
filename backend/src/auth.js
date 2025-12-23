import jwt from 'jsonwebtoken'
import { env } from './env.js'

export function signJwt(payload) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' })
}

export function verifyJwt(token) {
  return jwt.verify(token, env.JWT_SECRET)
}
