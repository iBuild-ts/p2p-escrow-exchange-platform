let ioRef = null

export function initSocket(io) {
  ioRef = io
}

export function emitTradeUpdate(tradeId, payload) {
  if (!ioRef) return
  ioRef.to(`trade:${tradeId}`).emit('trade:update', payload)
}
