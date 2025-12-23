'use client'

import Link from 'next/link'
import { useState } from 'react'
import { KeyRound, LogIn, UserPlus } from 'lucide-react'

import { getToken, setToken } from '../lib/auth.js'
import { api } from '../lib/api.js'
import { Button, Card, CardContent, Input, Label, Textarea } from '../components/ui.js'

async function post(path, body) {
  return api(path, { method: 'POST', body })
}

export default function AuthPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [token, setTokenState] = useState(getToken())
  const [error, setError] = useState('')

  return (
    <main className="container-pad py-12">
      <div className="mx-auto max-w-xl">
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
            <KeyRound className="h-3.5 w-3.5 text-neon-cyan" />
            Sign in to launch the app
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight">Authentication</h1>
          <p className="mt-2 text-white/60">
            Register or login to create offers, start trades, and use escrow.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/dashboard" className="btn-ghost">Dashboard</Link>
            <Link href="/" className="btn-ghost">Back to site</Link>
          </div>
        </div>

        <Card>
          <CardContent>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label>Email</Label>
                <Input placeholder="you@domain.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Password</Label>
                <Input placeholder="Minimum 8 characters" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label>Display name (optional)</Label>
                <Input placeholder="e.g. Satoshi" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              </div>

              {error ? <div className="rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">{error}</div> : null}

              <div className="flex flex-col gap-2 sm:flex-row">
                <Button
                  className="w-full"
                  onClick={async () => {
                    setError('')
                    try {
                      const out = await post('/api/auth/register', { email, password, displayName: displayName || undefined })
                      setToken(out.token)
                      setTokenState(out.token)
                      window.location.href = '/dashboard'
                    } catch (e) {
                      setError(e.message)
                    }
                  }}
                >
                  <UserPlus className="h-4 w-4" />
                  Create account
                </Button>
                <Button
                  className="w-full"
                  variant="ghost"
                  onClick={async () => {
                    setError('')
                    try {
                      const out = await post('/api/auth/login', { email, password })
                      setToken(out.token)
                      setTokenState(out.token)
                      window.location.href = '/dashboard'
                    } catch (e) {
                      setError(e.message)
                    }
                  }}
                >
                  <LogIn className="h-4 w-4" />
                  Login
                </Button>
              </div>

              <Button
                variant="subtle"
                onClick={() => {
                  setError('')
                  setToken('')
                  setTokenState('')
                }}
              >
                Logout
              </Button>

              {token ? (
                <div className="grid gap-2">
                  <div className="text-xs font-medium text-white/70">Token</div>
                  <Textarea value={token} readOnly />
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
