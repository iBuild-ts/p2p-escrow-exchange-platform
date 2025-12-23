'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Landmark, Plus, RefreshCw } from 'lucide-react'

import { AppShell } from '../components/AppShell.js'
import { Badge, Button, Card, CardContent, Input, Label } from '../components/ui.js'
import { getToken } from '../lib/auth.js'
import { api, randomKey } from '../lib/api.js'

export default function OffersPage() {
  const [token, setToken] = useState('')
  const [offers, setOffers] = useState([])
  const [error, setError] = useState('')

  const [type, setType] = useState('SELL')
  const [baseAsset, setBaseAsset] = useState('USDC')
  const [fiatCurrency, setFiatCurrency] = useState('USD')
  const [price, setPrice] = useState('1')
  const [minAmount, setMinAmount] = useState('10')
  const [maxAmount, setMaxAmount] = useState('100')
  const [paymentMethods, setPaymentMethods] = useState('bank_transfer,cashapp')

  const idempotencyKey = useMemo(() => randomKey(), [])

  async function refresh() {
    const out = await api('/api/offers')
    setOffers(out.offers || [])
  }

  useEffect(() => {
    setToken(getToken())
    refresh().catch((e) => setError(e.message))
  }, [])

  return (
    <AppShell
      active="offers"
      title="Offers"
      subtitle="Create or take offers. Trades lock escrow instantly to protect both sides."
    >
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Create offer</div>
                <div className="mt-1 text-sm text-white/60">Set pricing, limits, and payment methods clearly.</div>
              </div>
              <Badge tone={token ? 'success' : 'warn'}>{token ? 'Ready' : 'Sign in'}</Badge>
            </div>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>
            ) : null}

            <div className="mt-4 grid gap-3">
              <div className="grid gap-2">
                <Label>Type</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant={type === 'SELL' ? 'primary' : 'subtle'} onClick={() => setType('SELL')} type="button">SELL</Button>
                  <Button variant={type === 'BUY' ? 'primary' : 'subtle'} onClick={() => setType('BUY')} type="button">BUY</Button>
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Asset</Label>
                <Input value={baseAsset} onChange={(e) => setBaseAsset(e.target.value)} placeholder="USDC" />
              </div>
              <div className="grid gap-2">
                <Label>Fiat currency</Label>
                <Input value={fiatCurrency} onChange={(e) => setFiatCurrency(e.target.value)} placeholder="USD" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Price</Label>
                  <Input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="1" />
                </div>
                <div className="grid gap-2">
                  <Label>Payment methods</Label>
                  <Input value={paymentMethods} onChange={(e) => setPaymentMethods(e.target.value)} placeholder="bank_transfer,cashapp" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Min</Label>
                  <Input value={minAmount} onChange={(e) => setMinAmount(e.target.value)} placeholder="10" />
                </div>
                <div className="grid gap-2">
                  <Label>Max</Label>
                  <Input value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} placeholder="100" />
                </div>
              </div>

              {!token ? (
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60">
                  Sign in to create offers.
                  <div className="mt-2">
                    <Link href="/auth" className="btn-primary w-full">Sign in</Link>
                  </div>
                </div>
              ) : null}

              <Button
                disabled={!token}
                onClick={async () => {
                  setError('')
                  try {
                    await api('/api/offers', {
                      method: 'POST',
                      token,
                      idempotencyKey,
                      body: {
                        type,
                        baseAsset,
                        fiatCurrency,
                        price,
                        minAmount,
                        maxAmount,
                        paymentMethods,
                      },
                    })
                    await refresh()
                  } catch (e) {
                    setError(e.message)
                  }
                }}
              >
                <Plus className="h-4 w-4" />
                Create offer
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-glow">
                  <Landmark className="h-5 w-5 text-neon-cyan" />
                </div>
                <div>
                  <div className="text-sm font-semibold">Active offers</div>
                  <div className="text-sm text-white/60">Take an offer to start a trade (escrow locks instantly).</div>
                </div>
              </div>
              <Button variant="ghost" onClick={() => refresh().catch((e) => setError(e.message))} type="button">
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-white/70">Offer</th>
                    <th className="px-4 py-3 text-left font-medium text-white/70 hidden md:table-cell">Limits</th>
                    <th className="px-4 py-3 text-left font-medium text-white/70 hidden lg:table-cell">Payments</th>
                    <th className="px-4 py-3 text-right font-medium text-white/70">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {offers.length ? (
                    offers.map((o) => (
                      <tr key={o.id} className="border-t border-white/10">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Badge tone={o.type === 'SELL' ? 'info' : 'neutral'}>{o.type}</Badge>
                            <div className="font-medium">{o.baseAsset}</div>
                            <div className="text-white/50">→ {o.fiatCurrency || o.quoteAsset}</div>
                          </div>
                          <div className="mt-1 text-xs text-white/50">Price: {String(o.price)}</div>
                        </td>
                        <td className="px-4 py-3 text-white/70 hidden md:table-cell">
                          {String(o.minAmount)} - {String(o.maxAmount)}
                        </td>
                        <td className="px-4 py-3 text-white/60 hidden lg:table-cell">{o.paymentMethods}</td>
                        <td className="px-4 py-3 text-right">
                          <Link href={`/offers/${o.id}`} className="btn-ghost">View</Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-4 py-6 text-white/60" colSpan={4}>
                        No offers yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
