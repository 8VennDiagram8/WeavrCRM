import { useEffect, useState } from 'react'
import { ArrowRight, Check, ShieldCheck, Sparkles, Target, type LucideIcon, X } from 'lucide-react'
import { BrandMark } from './Sidebar'
import { cx } from '../lib/utils'

const AUTOPLAY_MS = 6000

const SLIDES: Array<{
  icon: LucideIcon
  kicker: string
  title: string
  body: string
  points: string[]
}> = [
  {
    icon: Sparkles,
    kicker: 'Welcome to WeavrCRM',
    title: 'Your whole pipeline, one beautiful place.',
    body: 'Contacts, deals, tasks and conversations finally live together — so your team always knows the next move.',
    points: ['Relationships, deals and tasks in sync', 'Pipeline value at a glance', 'Messages close to the deal'],
  },
  {
    icon: Target,
    kicker: 'Know your numbers',
    title: 'See exactly where every deal stands.',
    body: 'Track pipeline value and stage health without scattered notes and spreadsheets.',
    points: ['Live pipeline value by stage', 'Priority tasks & upcoming meetings', 'Reports your whole team can read'],
  },
  {
    icon: ShieldCheck,
    kicker: 'Private by design',
    title: 'Beautifully secure, ready for your team.',
    body: 'Your data stays yours. WeavrCRM keeps everything organized and private — on any device, for your whole team.',
    points: ['Private by default', 'Your data, your control', 'Works on desktop & mobile'],
  },
]

export function LoginPromo({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setIndex(i => (i + 1) % SLIDES.length), AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [])

  const slide = SLIDES[index]

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="card slide-in relative z-10 w-full max-w-[540px] overflow-hidden">
        <header className="flex items-center gap-3 border-b border-line px-5 py-4">
          <BrandMark />
          <div className="min-w-0 leading-tight">
            <div className="text-[14px] font-extrabold tracking-tight">Weavr<span className="metallic-text">CRM</span></div>
            <div className="text-[10px] tracking-wide text-muted">Work beautifully.</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close welcome banner"
            className="ml-auto grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-panel text-muted transition-colors hover:border-bad/40 hover:bg-bad/10 hover:text-bad"
          >
            <X size={15} />
          </button>
        </header>

        <div key={index} className="animate-rise px-5 pb-2 pt-6">
          <div className="flex items-start gap-3.5">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-[11px] border border-line bg-volt/10 text-volt">
              <slide.icon size={19} />
            </span>
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold uppercase tracking-[1.2px] text-volt-hi">{slide.kicker}</div>
              <h3 className="mt-1 text-[19px] font-extrabold leading-[1.15] tracking-tight">{slide.title}</h3>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{slide.body}</p>
            </div>
          </div>
          <ul className="mt-4 space-y-2.5">
            {slide.points.map(p => (
              <li key={p} className="flex items-center gap-2.5 text-[12.5px] text-ink2">
                <span className="grid h-5 w-5 flex-none place-items-center rounded-[7px] bg-volt/10 text-volt"><Check size={12} /></span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <footer className="flex items-center justify-between px-5 pb-5 pt-4">
          <div className="flex items-center gap-1.5">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show slide ${i + 1}`}
                className={cx('h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-volt' : 'w-1.5 bg-panel-3 hover:bg-line-strong')}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIndex(i => (i + 1) % SLIDES.length)}
            className="btn btn-sm btn-ghost"
          >
            Next <ArrowRight size={14} />
          </button>
        </footer>
      </div>
    </div>
  )
}
