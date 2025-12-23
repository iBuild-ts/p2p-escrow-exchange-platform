'use client'

import { useEffect, useMemo, useState } from 'react'
import { io } from 'socket.io-client'
import { AlertTriangle, CheckCircle2, RefreshCw, Shield, XCircle } from 'lucide-react'

import { AppShell } from '../../components/AppShell.js'
import { Badge, Button, Card, CardContent, Input, Label } from '../../components/ui.js'
import { decodeJwt, getAdminToken, getToken, setAdminToken } from '../../lib/auth.js'
import { api, randomKey } from '../../lib/api.js'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL

function toneForStatus(status) {
  if (status === 'RELEASED' || status === 'RESOLVED_RELEASE') return 'success'
  if (status === 'DISPUTED') return 'warn'
  if (status === 'CANCELED' || status === 'RESOLVED_REFUND') return 'danger'
  return 'neutral'
}

function Step({ title, state }) {
  const isDone = state === 'done'
  const isActive = state === 'active'
  return (
    <div className="flex items-center gap-3">
      <div
        className={
          'h-2.5 w-2.5 rounded-full ' +
          (isDone ? 'bg-neon-green shadow-glow' : isActive ? 'bg-neon-cyan shadow-glow' : 'bg-white/20')
        }
      />
      <div className={isDone || isActive ? 'text-white' : 'text-white/50'}>{title}</div>
    </div>
  )
}

export default function TradeDetail({ params }) {
  const tradeId = params.id
  const [token, setToken] = useState('')
  const [trade, setTrade] = useState(null)
  const [error, setError] = useState('')
  const [me, setMe] = useState(null)
  const [adminToken, setAdminTokenState] = useState('')
  const [resolution, setResolution] = useState('Release to buyer')
  const [disputeReason, setDisputeReason] = useState('Payment issue')

  const keyMarkPaid = useMemo(() => randomKey(), [])
  const keyRelease = useMemo(() => randomKey(), [])
  const keyCancel = useMemo(() => randomKey(), [])
  const keyDispute = useMemo(() => randomKey(), [])

  async function refresh(t = token) {
    if (!t) return
    const out = await api(`/api/trades/${tradeId}`, { token: t })
    setTrade(out.trade)
  }

  useEffect(() => {
    const t = getToken()
    setToken(t)
    setMe(t ? decodeJwt(t) : null)
    setAdminTokenState(getAdminToken())
    if (t) refresh(t).catch((e) => setError(e.message))
  }, [tradeId])

  useEffect(() => {
    if (!tradeId) return
    const socket = io(API_BASE, { transports: ['websocket'] })
    socket.emit('trade:subscribe', { tradeId })
    socket.on('trade:update', (payload) => {
      if (payload?.tradeId === tradeId) {
        refresh().catch(() => {})
      }
    })

    return () => {
      socket.emit('trade:unsubscribe', { tradeId })
      socket.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tradeId])

  const status = trade?.status
  const myId = me?.sub
  const isBuyer = trade && myId && trade.buyerId === myId
  const isSeller = trade && myId && trade.sellerId === myId

  const isFundsLocked = status === 'FUNDS_LOCKED'
  const isPaymentMarked = status === 'PAYMENT_MARKED'
  const isDisputed = status === 'DISPUTED'
  const isFinal = ['RELEASED', 'CANCELED', 'RESOLVED_REFUND', 'RESOLVED_RELEASE'].includes(status)

  return (
    <AppShell
      active="trades"
      title="Trade"
      subtitle="A realtime trade room with escrow timeline, actions, and dispute resolution."
    >
      {!token ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/60">
          Sign in to view this trade.
        </div>
      ) : null}

      {trade ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
          <Card>
            <CardContent>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-white/60">Trade</div>
                  <div className="mt-1 text-xl font-semibold tracking-tight">
                    {trade.asset} <span className="font-mono text-white/85">{String(trade.amount)}</span>
                  </div>
                  <div className="mt-1 text-xs text-white/50">Trade ID: {trade.id}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={toneForStatus(status)}>{status}</Badge>
                  <Button variant="ghost" onClick={() => refresh().catch(() => {})} type="button">
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                  </Button>
                </div>
              </div>

              {error ? (
                <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>
              ) : null}

              <div className="mt-5 grid gap-2">
                <Step
                  title="Escrow locked"
                  state={['FUNDS_LOCKED', 'PAYMENT_MARKED', 'DISPUTED', 'RELEASED', 'RESOLVED_REFUND', 'RESOLVED_RELEASE'].includes(status) ? (isFundsLocked ? 'active' : 'done') : 'idle'}
                />
                <Step
                  title="Buyer marked paid"
                  state={['PAYMENT_MARKED', 'DISPUTED', 'RELEASED', 'RESOLVED_REFUND', 'RESOLVED_RELEASE'].includes(status) ? (isPaymentMarked ? 'active' : 'done') : 'idle'}
                />
                <Step
                  title={isDisputed ? 'Disputed' : 'Released / Resolved'}
                  state={isDisputed ? 'active' : isFinal ? 'done' : 'idle'}
                />
              </div>

              <div className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="text-sm font-semibold">Actions</div>
                <div className="grid gap-2">
                  <Button
                    disabled={!token || !isFundsLocked || !isBuyer}
                    onClick={async () => {
                      setError('')
                      try {
                        await api(`/api/trades/${tradeId}/mark-paid`, {
                          method: 'POST',
                          token,
                          idempotencyKey: keyMarkPaid,
                          body: {},
                        })
                        await refresh()
                      } catch (e) {
                        setError(e.message)
                      }
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark paid (buyer)
                  </Button>

                  <Button
                    disabled={!token || !isPaymentMarked || !isBuyer}
                    onClick={async () => {
                      setError('')
                      try {
                        await api(`/api/trades/${tradeId}/release`, {
                          method: 'POST',
                          token,
                          idempotencyKey: keyRelease,
                          body: {},
                        })
                        await refresh()
                      } catch (e) {
                        setError(e.message)
                      }
                    }}
                  >
                    <Shield className="h-4 w-4" />
                    Release from escrow (buyer)
                  </Button>

                  <Button
                    variant="danger"
                    disabled={!token || !(isFundsLocked || status === 'REQUESTED') || (isFundsLocked && !isBuyer)}
                    onClick={async () => {
                      setError('')
                      try {
                        await api(`/api/trades/${tradeId}/cancel`, {
                          method: 'POST',
                          token,
                          idempotencyKey: keyCancel,
                          body: {},
                        })
                        await refresh()
                      } catch (e) {
                        setError(e.message)
                      }
                    }}
                  >
                    <XCircle className="h-4 w-4" />
                    Cancel
                  </Button>
                </div>

                <div className="mt-2 border-t border-white/10 pt-3">
                  <div className="text-sm font-semibold">Dispute</div>
                  <div className="mt-1 text-sm text-white/60">If something goes wrong, open a dispute and provide a short reason.</div>
                  <div className="mt-3 grid gap-2">
                    <Label>Reason</Label>
                    <Input value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} placeholder="Payment issue" />
                    <Button
                      variant="ghost"
                      disabled={!token || !(isPaymentMarked && !isDisputed) || (!isBuyer && !isSeller)}
                      onClick={async () => {
                        setError('')
                        try {
                          await api(`/api/trades/${tradeId}/dispute`, {
                            method: 'POST',
                            token,
                            idempotencyKey: keyDispute,
                            body: { reason: disputeReason || 'Payment issue', evidenceUrl: undefined },
                          })
                          await refresh()
                        } catch (e) {
                          setError(e.message)
                        }
                      }}
                    >
                      <AlertTriangle className="h-4 w-4" />
                      Open dispute
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4">
            {status === 'DISPUTED' ? (
              <Card>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold">Admin resolve (dev)</div>
                      <div className="mt-1 text-sm text-white/60">Enter admin token and resolve to buyer or seller.</div>
                    </div>
                    <Badge tone="warn">ADMIN</Badge>
                  </div>

                  <div className="mt-4 grid gap-2">
                    <Label>Admin token</Label>
                    <Input
                      placeholder="dev-admin-token"
                      value={adminToken}
                      onChange={(e) => {
                        setAdminTokenState(e.target.value)
                        setAdminToken(e.target.value)
                      }}
                    />
                  </div>

                  <div className="mt-4 grid gap-2">
                    <Label>Resolution</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        type="button"
                        variant={resolution === 'Release to buyer' ? 'primary' : 'subtle'}
                        onClick={() => setResolution('Release to buyer')}
                      >
                        Release to buyer
                      </Button>
                      <Button
                        type="button"
                        variant={resolution === 'Refund seller' ? 'primary' : 'subtle'}
                        onClick={() => setResolution('Refund seller')}
                      >
                        Refund seller
                      </Button>
                    </div>
                  </div>

                  <Button
                    className="mt-4 w-full"
                    disabled={!adminToken}
                    onClick={async () => {
                      setError('')
                      try {
                        const winner = resolution === 'Refund seller' ? 'SELLER' : 'BUYER'
                        await api(`/api/trades/${tradeId}/resolve`, {
                          method: 'POST',
                          extraHeaders: { 'X-Admin-Token': adminToken },
                          body: { winner, resolution },
                        })
                        await refresh()
                      } catch (e) {
                        setError(e.message)
                      }
                    }}
                  >
                    Resolve
                  </Button>
                </CardContent>
              </Card>
            ) : null}

            <Card>
              <CardContent>
                <div className="text-sm font-semibold">Details</div>
                <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-white/10 bg-ink-900/40 p-3 text-xs text-white/70 overflow-auto">
                  {JSON.stringify(trade, null, 2)}
                </pre>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-white/60">Loading…</div>
      )}
    </AppShell>
  )
 }
