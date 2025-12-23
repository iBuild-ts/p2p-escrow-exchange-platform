import Link from 'next/link'
import { CheckCircle2, CircleDollarSign, Lock, Zap } from 'lucide-react'
import { Reveal } from './components/Reveal'

function Stat({ label, value }) {
  return (
    <div className="card p-5">
      <div className="text-xs text-white/50">{label}</div>
      <div className="mt-2 text-xl font-semibold tracking-tight">{value}</div>
    </div>
  )
}

function Feature({ icon: Icon, title, text }) {
  return (
    <div className="card p-6">
      <div className="flex items-start gap-3">
        <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-glow">
          <Icon className="h-5 w-5 text-neon-cyan" />
        </div>
        <div>
          <div className="font-semibold">{title}</div>
          <div className="mt-2 text-sm text-white/60">{text}</div>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <main>
      <section className="container-pad py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <Reveal>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/70">
                <span className="h-2 w-2 rounded-full bg-neon-green" />
                Escrow-first P2P trading
              </div>
              <h1 className="mt-4 text-4xl sm:text-5xl font-semibold tracking-tight">
                Trade crypto P2P with
                <span className="text-neon-cyan"> clarity</span>,
                <span className="text-neon-violet"> speed</span>, and
                <span className="text-neon-green"> escrow safety</span>.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-white/60">
                A sleek, responsive experience that guides users through offers, escrow lock, payment, release, and disputes—without confusion.
              </p>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link href="/dashboard" className="btn-primary">Launch app</Link>
                <Link href="#how" className="btn-ghost">How it works</Link>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Stat label="Escrow" value="Off-chain holds" />
                <Stat label="Updates" value="Realtime trade status" />
                <Stat label="Flow" value="Offer → Trade → Release" />
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.08}>
            <div className="card p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">Live preview</div>
                <div className="text-xs text-white/50">Demo UI</div>
              </div>
              <div className="mt-4 grid gap-3">
                <div className="glass rounded-xl p-4">
                  <div className="text-xs text-white/50">Step 1</div>
                  <div className="mt-1 font-medium">Seller creates an offer</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-xs text-white/50">Step 2</div>
                  <div className="mt-1 font-medium">Funds lock into escrow</div>
                </div>
                <div className="glass rounded-xl p-4">
                  <div className="text-xs text-white/50">Step 3</div>
                  <div className="mt-1 font-medium">Buyer pays & releases</div>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/offers" className="btn-ghost">Browse offers</Link>
                <Link href="/trades" className="btn-ghost">View trades</Link>
                <Link href="/auth" className="btn-primary">Sign in</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="how" className="container-pad py-14">
        <Reveal>
          <h2 className="h2">How it works</h2>
          <p className="mt-3 muted max-w-2xl">
            A guided flow built to prevent mistakes: clear statuses, gated actions, and realtime updates.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Reveal delay={0.02}>
            <Feature icon={Zap} title="Create or take offers" text="Buy or sell via offers with limits, pricing, and payment method clarity." />
          </Reveal>
          <Reveal delay={0.05}>
            <Feature icon={Lock} title="Escrow locks funds" text="Seller funds move into held balance immediately to protect the buyer." />
          </Reveal>
          <Reveal delay={0.08}>
            <Feature icon={CheckCircle2} title="Release or dispute" text="Buyer confirms payment and releases; disputes go through admin resolution." />
          </Reveal>
        </div>
      </section>

      <section id="safety" className="container-pad py-14">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <h2 className="h2">Escrow & safety</h2>
            <p className="mt-3 muted">
              Escrow is enforced by the backend state machine. Every transition is logged; actions are role-gated; and trade status updates in realtime.
            </p>
            <div className="mt-6 grid gap-3">
              <div className="glass rounded-xl p-4">
                <div className="text-sm font-semibold">Atomic transitions</div>
                <div className="mt-1 text-sm text-white/60">Trade actions run inside DB transactions with idempotency.</div>
              </div>
              <div className="glass rounded-xl p-4">
                <div className="text-sm font-semibold">Role-based controls</div>
                <div className="mt-1 text-sm text-white/60">Buyer/seller actions are gated by both UI and backend permissions.</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">State timeline</div>
                <div className="text-xs text-white/50">Example</div>
              </div>
              <div className="mt-5 grid gap-3">
                {['FUNDS_LOCKED', 'PAYMENT_MARKED', 'RELEASED'].map((s) => (
                  <div key={s} className="glass rounded-xl p-4 flex items-center justify-between">
                    <div className="text-sm font-medium">{s}</div>
                    <div className="text-xs text-white/50">ok</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="fees" className="container-pad py-14">
        <Reveal>
          <h2 className="h2">Fees</h2>
          <p className="mt-3 muted max-w-2xl">Transparent fee cards (replace with your real fee schedule).</p>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <Reveal delay={0.02}>
            <div className="card p-6">
              <CircleDollarSign className="h-5 w-5 text-neon-green" />
              <div className="mt-3 font-semibold">Maker</div>
              <div className="mt-2 text-3xl font-semibold">0.0%</div>
              <div className="mt-2 text-sm text-white/60">Create offers with predictable costs.</div>
            </div>
          </Reveal>
          <Reveal delay={0.05}>
            <div className="card p-6">
              <CircleDollarSign className="h-5 w-5 text-neon-cyan" />
              <div className="mt-3 font-semibold">Taker</div>
              <div className="mt-2 text-3xl font-semibold">0.5%</div>
              <div className="mt-2 text-sm text-white/60">Pay only when you complete a trade.</div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card p-6">
              <CircleDollarSign className="h-5 w-5 text-neon-violet" />
              <div className="mt-3 font-semibold">Dispute</div>
              <div className="mt-2 text-3xl font-semibold">0%</div>
              <div className="mt-2 text-sm text-white/60">Admin resolution included (customize later).</div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="faq" className="container-pad py-14">
        <Reveal>
          <h2 className="h2">FAQ</h2>
          <p className="mt-3 muted max-w-2xl">Everything a user needs to understand the P2P flow at a glance.</p>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            { q: 'When does escrow lock?', a: 'At trade creation. Seller funds move into held balance immediately.' },
            { q: 'Who can release funds?', a: 'The buyer, after marking payment as sent.' },
            { q: 'Can the seller cancel after escrow?', a: 'Not after funds are locked (prevents griefing).' },
            { q: 'What if there is a dispute?', a: 'Either party can open a dispute after payment is marked; admin resolves it.' },
          ].map((item, idx) => (
            <Reveal key={item.q} delay={idx * 0.03}>
              <div className="card p-6">
                <div className="font-semibold">{item.q}</div>
                <div className="mt-2 text-sm text-white/60">{item.a}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  )
}
