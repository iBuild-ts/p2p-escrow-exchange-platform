'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { RefreshCw, ScrollText } from 'lucide-react'

import { AppShell } from '../components/AppShell.js'
import { Badge, Button, Card, CardContent } from '../components/ui.js'
import { getToken } from '../lib/auth.js'
import { api } from '../lib/api.js'

export default function TradesPage() {
  const [token, setToken] = useState('')
  const [trades, setTrades] = useState([])
  const [error, setError] = useState('')

  async function refresh(t = token) {
    if (!t) return
    const out = await api('/api/trades/me', { token: t })
    setTrades(out.trades || [])
  }

  useEffect(() => {
    const t = getToken()
    setToken(t)
    if (t) refresh(t).catch((e) => setError(e.message))
  }, [])

  return (
    <AppShell
      active="trades"
      title="Trades"
      subtitle="Monitor your trade timeline, escrow status, and next actions—updated in realtime."
    >
      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-glow">
                <ScrollText className="h-5 w-5 text-neon-cyan" />
              </div>
              <div>
                <div className="text-sm font-semibold">Your trades</div>
                <div className="text-sm text-white/60">Open a trade to view actions and status timeline.</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={token ? 'success' : 'warn'}>{token ? 'Signed in' : 'Sign in required'}</Badge>
              <Button variant="ghost" onClick={() => refresh().catch((e) => setError(e.message))} type="button" disabled={!token}>
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>

          {error ? (
            <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div>
          ) : null}

          {!token ? (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm text-white/60">
              Sign in to view your trades.
              <div className="mt-3">
                <Link href="/auth" className="btn-primary w-full">Sign in</Link>
              </div>
            </div>
          ) : null}

          <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-white/70">Trade</th>
                  <th className="px-4 py-3 text-left font-medium text-white/70 hidden md:table-cell">Offer</th>
                  <th className="px-4 py-3 text-right font-medium text-white/70">Status</th>
                  <th className="px-4 py-3 text-right font-medium text-white/70">Action</th>
                </tr>
              </thead>
              <tbody>
                {trades.length ? (
                  trades.map((t) => (
                    <tr key={t.id} className="border-t border-white/10">
                      <td className="px-4 py-3">
                        <div className="font-medium">{t.asset} <span className="font-mono text-white/80">{String(t.amount)}</span></div>
                        <div className="mt-1 text-xs text-white/50">Trade ID: {t.id}</div>
                      </td>
                      <td className="px-4 py-3 text-white/60 hidden md:table-cell">{t.offerId}</td>
                      <td className="px-4 py-3 text-right">
                        <Badge tone={t.status === 'RELEASED' ? 'success' : t.status === 'DISPUTED' ? 'warn' : 'neutral'}>{t.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link href={`/trades/${t.id}`} className="btn-ghost">Open</Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td className="px-4 py-6 text-white/60" colSpan={4}>
                      No trades yet. Start one from an offer.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  )
}
