import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import http from 'http'
import { Server as SocketIOServer } from 'socket.io'

import { env } from './env.js'
import { initSocket } from './socket.js'
import { errorMiddleware } from './middleware/errorMiddleware.js'
import { healthRoutes } from './routes/healthRoutes.js'
import { authRoutes } from './routes/authRoutes.js'
import { offersRoutes } from './routes/offersRoutes.js'
import { tradesRoutes } from './routes/tradesRoutes.js'
import { balancesRoutes } from './routes/balancesRoutes.js'

const app = express()
app.use(helmet())
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))
app.use(express.json({ limit: '1mb' }))

app.use('/api', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/offers', offersRoutes)
app.use('/api/trades', tradesRoutes)
app.use('/api/balances', balancesRoutes)

app.use(errorMiddleware)

const server = http.createServer(app)
const io = new SocketIOServer(server, {
  cors: { origin: env.CORS_ORIGIN, credentials: true },
})
initSocket(io)

io.on('connection', (socket) => {
  socket.on('trade:subscribe', ({ tradeId }) => {
    if (tradeId) socket.join(`trade:${tradeId}`)
  })

  socket.on('trade:unsubscribe', ({ tradeId }) => {
    if (tradeId) socket.leave(`trade:${tradeId}`)
  })
})

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${env.PORT}`)
})
