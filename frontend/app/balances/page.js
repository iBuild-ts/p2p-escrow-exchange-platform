'use client'

import { useEffect, useState } from 'react'
import { Coins, RefreshCw } from 'lucide-react'

import { AppShell } from '../components/AppShell.js'
import { Badge, Button, Card, CardContent, Input, Label } from '../components/ui.js'
import { getToken } from '../lib/auth.js'
import { api } from '../lib/api.js'

export default function BalancesPage() {
  const [token, setToken] = useState('')
  const [balances, setBalances] = useState([])
  const [asset, setAsset] = useState('USDC')
  const [amount, setAmount] = useState('100')
  const [error, setError] = useState('')

  async function refresh(t = token) {
    if (!t) return
    const out = await api('/api/balances/me', { token: t })
    setBalances(out.balances || [])
  }

  useEffect(() => {
    const t = getToken()
    setToken(t)
    if (t) refresh(t).catch((e) => setError(e.message))
  }, [])

  return (
    <AppShell
      active="balances"
      title="Balances"
      subtitle="Available vs held balances reflect escrow locks during trades."
    >
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold">Mint funds (dev)</div>
                <div className="mt-1 text-sm text-white/60">Use this to simulate deposits for demo/testing.</div>
              </div>
              <Badge tone="info">DEV</Badge>
            </div>

            {error ? (
              <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>
            ) : null}

            <div className="mt-4 grid gap-3">
              <div className="grid gap-2">
                <Label>Asset</Label>
                <Input value={asset} onChange={(e) => setAsset(e.target.value)} placeholder="USDC" />
              </div>
              <div className="grid gap-2">
                <Label>Amount</Label>
                <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100" />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="w-full"
                  disabled={!token}
                  onClick={async () => {
                    setError('')
                    try {
                      await api('/api/balances/mint', { method: 'POST', token, body: { asset, amount } })
                      await refresh()
                    } catch (e) {
                      setError(e.message)
                    }
                  }}
                >
                  <Coins className="h-4 w-4" />
                  Mint
                </Button>
                <Button
                  className="w-full"
                  variant="ghost"
                  disabled={!token}
                  onClick={async () => {
                    setError('')
                    try {
                      await refresh()
                    } catch (e) {
                      setError(e.message)
                    }
                  }}
                >
                  <RefreshCw className="h-4 w-4" />
                  Refresh
                </Button>
              </div>

              {!token ? (
                <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/60">
                  Sign in to view/mint balances.
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Your balances</div>
              <Badge tone={balances.length ? 'success' : 'neutral'}>{balances.length} assets</Badge>
            </div>

            <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
              <table className="w-full text-sm">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-white/70">Asset</th>
                    <th className="px-4 py-3 text-right font-medium text-white/70">Available</th>
                    <th className="px-4 py-3 text-right font-medium text-white/70">Held</th>
                  </tr>
                </thead>
                <tbody>
                  {balances.length ? (
                    balances.map((b) => (
                      <tr key={b.id} className="border-t border-white/10">
                        <td className="px-4 py-3">
                          <div className="font-medium">{b.asset}</div>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-white/80">{String(b.available)}</td>
                        <td className="px-4 py-3 text-right font-mono text-white/80">{String(b.held)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td className="px-4 py-6 text-white/60" colSpan={3}>
                        No balances yet. Mint funds to begin.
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
