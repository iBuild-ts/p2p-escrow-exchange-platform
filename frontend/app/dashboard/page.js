'use client'

import Link from 'next/link'
import { ArrowRight, Landmark, ScrollText, Wallet } from 'lucide-react'

import { AppShell } from '../components/AppShell.js'
import { Badge, Card, CardContent } from '../components/ui.js'
import { decodeJwt, getToken } from '../lib/auth.js'

function ActionCard({ href, icon: Icon, title, desc }) {
  return (
    <Link href={href} className="card p-6 transition hover:bg-white/[0.06]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-glow">
              <Icon className="h-5 w-5 text-neon-cyan" />
            </div>
            <div className="font-semibold">{title}</div>
          </div>
          <div className="mt-3 text-sm text-white/60">{desc}</div>
        </div>
        <ArrowRight className="h-4 w-4 text-white/50" />
      </div>
    </Link>
  )
}

export default function Dashboard() {
  const token = getToken()
  const me = token ? decodeJwt(token) : null

  return (
    <AppShell
      active="dashboard"
      title="Dashboard"
      subtitle="Everything you need to create offers, lock escrow, and complete trades—fast and clearly."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        <ActionCard href="/balances" icon={Wallet} title="Balances" desc="Mint test funds, view available vs held escrow." />
        <ActionCard href="/offers" icon={Landmark} title="Offers" desc="Create buy/sell offers with clear limits and payment methods." />
        <ActionCard href="/trades" icon={ScrollText} title="Trades" desc="Track trade status timeline with realtime updates." />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">Session</div>
                <div className="mt-2 text-sm text-white/60">Signed in as:</div>
              </div>
              <Badge tone={token ? 'success' : 'warn'}>{token ? 'Active' : 'Not signed in'}</Badge>
            </div>
            <div className="mt-4 grid gap-1 text-sm">
              <div className="text-white/60">Email</div>
              <div className="font-medium">{me?.email || '—'}</div>
              <div className="mt-3 text-white/60">User ID</div>
              <div className="font-medium truncate">{me?.sub || '—'}</div>
            </div>
            {!token ? (
              <div className="mt-5">
                <Link href="/auth" className="btn-primary w-full">Sign in</Link>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="text-sm font-semibold">Quick start</div>
            <div className="mt-3 grid gap-2 text-sm text-white/60">
              <div>1. Mint seller funds in Balances</div>
              <div>2. Create an offer</div>
              <div>3. Start a trade as a different user</div>
              <div>4. Mark paid → Release</div>
            </div>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Link href="/balances" className="btn-ghost w-full">Go to balances</Link>
              <Link href="/offers" className="btn-primary w-full">Create offer</Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
