'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowRightLeft, RefreshCw } from 'lucide-react'

import { AppShell } from '../../components/AppShell.js'
import { Badge, Button, Card, CardContent, Input, Label } from '../../components/ui.js'
import { getToken } from '../../lib/auth.js'
import { api, randomKey } from '../../lib/api.js'

export default function OfferDetail({ params }) {
  const offerId = params.id
  const [token, setToken] = useState('')
  const [offer, setOffer] = useState(null)
  const [amount, setAmount] = useState('10')
  const [error, setError] = useState('')
  const idempotencyKey = useMemo(() => randomKey(), [])

  async function refresh() {
    const out = await api(`/api/offers/${offerId}`)
    setOffer(out.offer)
  }

  useEffect(() => {
    setToken(getToken())
    refresh().catch((e) => setError(e.message))
  }, [offerId])

  return (
    <AppShell
      active="offers"
      title="Offer"
      subtitle="Review offer details and start a trade. Escrow locks instantly at trade creation."
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_420px]">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Offer details</div>
              <Button variant="ghost" onClick={() => refresh().catch((e) => setError(e.message))} type="button">
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>

            {offer ? (
              <div className="mt-4 grid gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={offer.type === 'SELL' ? 'info' : 'neutral'}>{offer.type}</Badge>
                  <div className="font-semibold text-lg">{offer.baseAsset}</div>
                  <div className="text-white/50">→ {offer.fiatCurrency || offer.quoteAsset}</div>
                  <Badge>{offer.status}</Badge>
                </div>

                <div className="grid gap-2 sm:grid-cols-3">
                  <div className="glass rounded-xl p-4">
                    <div className="text-xs text-white/50">Price</div>
                    <div className="mt-1 font-mono text-white/85">{String(offer.price)}</div>
                  </div>
                  <div className="glass rounded-xl p-4">
                    <div className="text-xs text-white/50">Min</div>
                    <div className="mt-1 font-mono text-white/85">{String(offer.minAmount)}</div>
                  </div>
                  <div className="glass rounded-xl p-4">
                    <div className="text-xs text-white/50">Max</div>
                    <div className="mt-1 font-mono text-white/85">{String(offer.maxAmount)}</div>
                  </div>
                </div>

                <div className="glass rounded-xl p-4">
                  <div className="text-xs text-white/50">Payment methods</div>
                  <div className="mt-1 text-sm text-white/80">{offer.paymentMethods}</div>
                </div>
              </div>
            ) : (
              <div className="mt-4 text-white/60">Loading…</div>
            )}

            {error ? (
              <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="text-sm font-semibold">Start trade</div>
            <div className="mt-1 text-sm text-white/60">Choose amount within offer limits, then start.</div>

            <div className="mt-4 grid gap-2">
              <Label>Amount</Label>
              <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="10" />
            </div>

            <Button
              className="mt-4 w-full"
              disabled={!token}
              onClick={async () => {
                setError('')
                try {
                  const out = await api('/api/trades', {
                    method: 'POST',
                    token,
                    idempotencyKey,
                    body: { offerId, amount },
                  })
                  window.location.href = `/trades/${out.trade.id}`
                } catch (e) {
                  setError(e.message)
                }
              }}
            >
              <ArrowRightLeft className="h-4 w-4" />
              Start trade
            </Button>

            {!token ? (
              <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60">
                Sign in to start a trade.
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
