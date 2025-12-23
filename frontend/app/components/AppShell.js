'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Landmark, LayoutDashboard, LogOut, ScrollText, ShieldCheck, Wallet } from 'lucide-react'

import { decodeJwt, getToken, setToken } from '../lib/auth.js'
import { cn } from '../lib/utils.js'
import { Button } from './ui.js'

function NavItem({ href, icon: Icon, title, active }) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition',
        active ? 'bg-white/10 text-white' : 'text-white/70 hover:text-white hover:bg-white/5'
      )}
    >
      <Icon className="h-4 w-4" />
      <span>{title}</span>
    </Link>
  )
}

export function AppShell({ title, subtitle, children, active }) {
  const [tokenState, setTokenState] = useState('')
  const [me, setMe] = useState(null)

  useEffect(() => {
    const t = getToken()
    setTokenState(t)
    setMe(t ? decodeJwt(t) : null)
  }, [])

  const email = me?.email
  const userId = me?.sub

  const authed = useMemo(() => Boolean(tokenState), [tokenState])

  return (
    <div className="container-pad py-8">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="card p-4 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-glow">
              <ShieldCheck className="h-4 w-4 text-neon-green" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">App</div>
              <div className="text-xs text-white/50">P2P Exchange</div>
            </div>
          </div>

          <div className="mt-3 grid gap-1">
            <NavItem href="/dashboard" icon={LayoutDashboard} title="Dashboard" active={active === 'dashboard'} />
            <NavItem href="/balances" icon={Wallet} title="Balances" active={active === 'balances'} />
            <NavItem href="/offers" icon={Landmark} title="Offers" active={active === 'offers'} />
            <NavItem href="/trades" icon={ScrollText} title="Trades" active={active === 'trades'} />
          </div>

          <div className="mt-4 border-t border-white/10 pt-4 px-2">
            {!authed ? (
              <div className="text-sm text-white/60">
                You’re not signed in.
                <div className="mt-3">
                  <Link href="/auth" className="btn-primary w-full">Sign in</Link>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-xs text-white/50">Signed in</div>
                <div className="mt-1 text-sm font-medium truncate">{email || 'unknown'}</div>
                <div className="mt-1 text-xs text-white/40 truncate">{userId || ''}</div>
                <Button
                  className="mt-4 w-full"
                  variant="ghost"
                  onClick={() => {
                    setToken('')
                    setTokenState('')
                    setMe(null)
                    window.location.href = '/'
                  }}
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            )}
          </div>
        </aside>

        <section className="min-w-0">
          <div className="mb-5">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
            {subtitle ? <p className="mt-2 text-white/60">{subtitle}</p> : null}
          </div>
          {children}
        </section>
      </div>
    </div>
  )
}
