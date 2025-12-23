import { cn } from '../lib/utils.js'

export function Card({ className, ...props }) {
  return <div className={cn('card', className)} {...props} />
}

export function CardHeader({ className, ...props }) {
  return <div className={cn('p-6 pb-0', className)} {...props} />
}

export function CardContent({ className, ...props }) {
  return <div className={cn('p-6', className)} {...props} />
}

export function Button({ className, variant = 'primary', ...props }) {
  const base = 'btn'
  const variants = {
    primary: 'btn-primary',
    ghost: 'btn-ghost',
    subtle: 'bg-white/5 hover:bg-white/10 border border-white/10 text-white',
    danger: 'bg-red-500/15 hover:bg-red-500/20 border border-red-500/25 text-red-100',
  }
  return <button className={cn(base, variants[variant] || variants.primary, className)} {...props} />
}

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-xl border border-white/10 bg-ink-900/40 px-3 text-sm text-white placeholder:text-white/40 outline-none ring-0 focus:border-white/20 focus:bg-ink-900/55 transition',
        className
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }) {
  return (
    <textarea
      className={cn(
        'min-h-[120px] w-full rounded-xl border border-white/10 bg-ink-900/40 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none ring-0 focus:border-white/20 focus:bg-ink-900/55 transition',
        className
      )}
      {...props}
    />
  )
}

export function Label({ className, ...props }) {
  return <label className={cn('text-xs font-medium text-white/70', className)} {...props} />
}

export function Badge({ className, tone = 'neutral', ...props }) {
  const tones = {
    neutral: 'bg-white/5 text-white/70 border-white/10',
    success: 'bg-neon-green/10 text-neon-green border-neon-green/20',
    warn: 'bg-amber-500/10 text-amber-200 border-amber-500/20',
    danger: 'bg-red-500/10 text-red-200 border-red-500/20',
    info: 'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/20',
  }
  return <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs', tones[tone] || tones.neutral, className)} {...props} />
}
