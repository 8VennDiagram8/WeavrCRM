import { createPortal } from 'react-dom'
import { Check, ChevronDown, TrendingDown, TrendingUp, X } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { avatarGradient, cx, initials, money } from '../lib/utils'

/* ---------- Button ---------- */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'accent' | 'ghost'
  size?: 'sm' | 'icon'
}
export function Button({ variant = 'ghost', size, className, ...props }: ButtonProps) {
  return (
    <button
      className={cx(
        'btn',
        variant === 'accent' ? 'btn-accent' : 'btn-ghost',
        size === 'sm' && 'btn-sm',
        size === 'icon' && 'btn-icon',
        className,
      )}
      {...props}
    />
  )
}

/* ---------- Cards ---------- */
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cx('card', className)}>{children}</section>
}

export function CardHead({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="flex items-center gap-3 border-b border-line px-5 py-4">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-[11px] text-muted">{subtitle}</p>}
      </div>
      {right && <div className="ml-auto">{right}</div>}
    </header>
  )
}

export function PageHead({ title, subtitle, actions }: { title: string; subtitle: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end gap-4">
      <div className="min-w-[220px] flex-1">
        <h2 className="text-[22px] font-bold tracking-tight">{title}</h2>
        <p className="mt-1 text-[12.5px] text-muted">{subtitle}</p>
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

/* ---------- Stat card ---------- */
const STAT_TONES: Record<string, string> = {
  volt: 'bg-volt/10 text-volt border-volt/20',
  blue: 'bg-info/10 text-info border-info/20',
  green: 'bg-good/10 text-good border-good/20',
  amber: 'bg-warn/10 text-warn border-warn/20',
}

export function StatCard({
  icon: Icon, tone = 'volt', label, value, trend, dir = 'up', foot,
}: {
  icon: LucideIcon
  tone?: keyof typeof STAT_TONES | string
  label: string
  value: string
  trend?: string
  dir?: 'up' | 'down'
  foot?: string
}) {
  return (
    <Card className="relative overflow-hidden p-[18px]">
      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-volt/5 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <span className={cx('grid h-9 w-9 place-items-center rounded-[10px] border', STAT_TONES[tone] || STAT_TONES.volt)}>
          <Icon size={19} />
        </span>
        {trend && (
          <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold', dir === 'up' ? 'bg-good/10 text-good' : 'bg-bad/10 text-bad')}>
            {dir === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}{trend}
          </span>
        )}
      </div>
      <div className="relative mt-3.5 text-[30px] font-extrabold leading-none tracking-tight">{value}</div>
      <div className="relative mt-2 text-xs text-muted">{label}</div>
      {foot && <div className="relative mt-3 text-[10.5px] text-muted2">{foot}</div>}
    </Card>
  )
}

/* ---------- Avatar & Tag ---------- */
export function Avatar({ name, size = 34 }: { name: string; size?: number }) {
  return (
    <span
      className="inline-grid flex-none place-items-center rounded-[10px] border border-transparent font-bold"
      style={{ width: size, height: size, fontSize: size <= 30 ? 10 : 11, background: avatarGradient(name), color: '#0a0d06' }}
    >
      {initials(name)}
    </span>
  )
}

const TAG_TONES: Record<string, { fg: string; bg: string; border: string }> = {
  volt: { fg: 'var(--accent-hi)', bg: 'rgba(198,255,0,.12)', border: 'rgba(198,255,0,.2)' },
  green: { fg: 'var(--good)', bg: 'rgba(126,226,168,.1)', border: 'rgba(126,226,168,.2)' },
  amber: { fg: 'var(--warn)', bg: 'rgba(255,207,92,.1)', border: 'rgba(255,207,92,.2)' },
  red: { fg: 'var(--bad)', bg: 'rgba(255,122,122,.1)', border: 'rgba(255,122,122,.2)' },
  blue: { fg: 'var(--info)', bg: 'rgba(127,209,255,.1)', border: 'rgba(127,209,255,.2)' },
  gray: { fg: 'var(--muted)', bg: 'var(--panel-3)', border: 'var(--line)' },
}
export function Tag({ tone = 'volt', children, className }: { tone?: keyof typeof TAG_TONES | string; children: ReactNode; className?: string }) {
  const t = TAG_TONES[tone] || TAG_TONES.volt
  return <span className={cx('tag', className)} style={{ color: t.fg, background: t.bg, borderColor: t.border }}>{children}</span>
}

export function statusTone(status: string) {
  const map: Record<string, string> = {
    Customer: 'green', Lead: 'amber', Prospect: 'blue', VIP: 'amber', Hot: 'red',
    Warm: 'amber', New: 'blue', Active: 'green', Won: 'green', Proposal: 'amber', Qualified: 'blue',
  }
  return map[status] || 'gray'
}

/* ---------- Progress ---------- */
export function Progress({ value, tone = 'volt' }: { value: number; tone?: 'volt' | 'blue' }) {
  return (
    <div className={cx('progress', tone === 'blue' && '[&>span]:bg-gradient-to-r [&>span]:from-info [&>span]:to-info')}>
      <span style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }} />
    </div>
  )
}

/* ---------- Field / Modal ---------- */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">{label}</span>
      {children}
    </label>
  )
}

export function Modal({
  title, onClose, children, footer, wide = false,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={cx('card animate-rise relative z-10 max-h-[calc(100vh-32px)] w-full overflow-y-auto shadow-2xl', wide ? 'max-w-2xl' : 'max-w-lg')}>
        <header className="flex items-center border-b border-line px-5 py-4">
          <h3 className="text-[15px] font-bold">{title}</h3>
          <Button size="icon" onClick={onClose} className="ml-auto" aria-label="Close">
            <X size={16} />
          </Button>
        </header>
        <div className="p-5">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t border-line px-5 py-3.5">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}

/* ---------- Misc ---------- */
export function Empty({ children }: { children: ReactNode }) {
  return <div className="px-5 py-9 text-center text-xs text-muted">{children}</div>
}

export function Amount({ value }: { value: number }) {
  return <span className="font-bold text-volt">{money(value)}</span>
}

export function SelectChevron() {
  return <ChevronDown size={14} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
}

export function CheckMark() {
  return <Check size={14} />
}
