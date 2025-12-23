import Link from 'next/link'
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react'

function NavLink({ href, children }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition"
    >
      {children}
    </Link>
  )
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-950/70 backdrop-blur-xl">
      <div className="container-pad flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-glow">
            <Sparkles className="h-4 w-4 text-neon-cyan" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">P2P Exchange</div>
            <div className="text-xs text-white/50">Escrow-first trading</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink href="#how">How it works</NavLink>
          <NavLink href="#safety">Escrow & safety</NavLink>
          <NavLink href="#fees">Fees</NavLink>
          <NavLink href="#faq">FAQ</NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/auth" className="btn-ghost">Sign in</Link>
          <Link href="/dashboard" className="btn-primary">
            Launch app <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="container-pad py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                <ShieldCheck className="h-4 w-4 text-neon-green" />
              </div>
              <div className="font-semibold">P2P Exchange</div>
            </div>
            <p className="text-sm text-white/60">
              A sleek, escrow-first P2P trading experience designed for speed, clarity, and trust.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="text-white/70 font-medium">Product</div>
              <div className="space-y-1">
                <Link href="/offers" className="block text-white/60 hover:text-white">Offers</Link>
                <Link href="/trades" className="block text-white/60 hover:text-white">Trades</Link>
                <Link href="/balances" className="block text-white/60 hover:text-white">Balances</Link>
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-white/70 font-medium">Company</div>
              <div className="space-y-1">
                <Link href="#safety" className="block text-white/60 hover:text-white">Security</Link>
                <Link href="#fees" className="block text-white/60 hover:text-white">Pricing</Link>
                <Link href="#faq" className="block text-white/60 hover:text-white">Support</Link>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <div className="text-sm font-semibold">Status</div>
            <div className="mt-2 text-sm text-white/60">
              V1 demo running locally. Connect backend + frontend to test end-to-end escrow flows.
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-4 border-t border-white/10 pt-6 text-xs text-white/50 md:grid-cols-3 md:items-start">
          <div className="space-y-1">
            <div>© 2025 P2P Exchange™</div>
            <div>Built with ❤️ by Olaoluwa</div>
            <div>
              Made with ❤️ by{' '}
              <a
                className="text-white/70 hover:text-white"
                href="https://x.com/lahwealth"
                target="_blank"
                rel="noreferrer"
              >
                @lahwealth
              </a>
            </div>
          </div>

          <div className="space-y-1">
            <div className="text-white/70 font-medium">Buy me a coffee with ETH</div>
            <div className="font-mono text-white/60 break-all">0xdf49e29b6840d7ba57e4b5acddc770047f67ff13</div>
            <div>
              <a
                className="text-white/70 hover:text-white"
                href="https://etherscan.io/address/0xdf49e29b6840d7ba57e4b5acddc770047f67ff13"
                target="_blank"
                rel="noreferrer"
              >
                💰 Send ETH
              </a>
            </div>
          </div>

          <div className="space-y-1 md:text-right">
            <div className="text-white/70 font-medium">Follow & Connect</div>
            <div>
              <a
                className="text-white/70 hover:text-white"
                href="https://x.com/lahwealth"
                target="_blank"
                rel="noreferrer"
              >
                Twitter/X: @lahwealth
              </a>
            </div>
            <div>
              <a
                className="text-white/70 hover:text-white"
                href="https://www.upwork.com/freelancers/~01857093015b424e00"
                target="_blank"
                rel="noreferrer"
              >
                Hire me on Upwork
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
