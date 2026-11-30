import {
  BarChart3, CalendarDays, ChevronRight, GraduationCap, Home,
  Inbox, LayoutGrid, ListChecks, LogOut, MessagesSquare, Settings, Target, UserRound, Users, Wallet, X,
  type LucideIcon,
} from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { useStore } from '../data/store'
import { useToast } from './Toast'
import { cx, NAV } from '../lib/utils'

const ICONS: Record<string, LucideIcon> = {
  home: Home, inbox: Inbox, 'layout-grid': LayoutGrid, 'list-checks': ListChecks,
  'messages-square': MessagesSquare, 'graduation-cap': GraduationCap, users: Users,
  target: Target, 'calendar-days': CalendarDays, 'chart-no-axes-column-increasing': BarChart3,
  wallet: Wallet, settings: Settings,
}

export function BrandMark() {
  return (
    <div className="grid h-[38px] w-[38px] flex-none place-items-center rounded-[11px] border border-line-strong bg-gradient-to-br from-[#1b2214] to-[#101409] shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_6px_16px_rgba(0,0,0,.4)]">
      <svg viewBox="0 0 32 32" width="27" height="27" aria-hidden="true">
        <defs>
          <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e8ff6b" /><stop offset="0.5" stopColor="#c6ff00" /><stop offset="1" stopColor="#8fc000" />
          </linearGradient>
        </defs>
        <path fill="url(#brandGrad)" d="M6 5.5h6.4L16 12l3.6-6.5H26L18.4 19c1.9 3.4 1 8-3.6 8-2.1 0-3.8-1.2-4.6-3l3-1.6c.4 1 1 1.5 1.7 1.5 1.3 0 1.8-1.7.9-3.3L6 5.5Z" />
        <path fill="url(#brandGrad)" d="M2.5 9.5h5l3.8 6.9-3.1 2.1-5.7-9Z" opacity="0.85" />
        <path fill="url(#brandGrad)" d="M29.5 9.5h-5l-3.8 6.9 3.1 2.1 5.7-9Z" opacity="0.85" />
      </svg>
    </div>
  )
}

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { db } = useStore()
  const { mode, email, signOut } = useAuth()
  const { notify } = useToast()
  const route = pathname.replace('/', '') || 'home'
  const badges: Record<string, number> = {
    inbox: db.inbox.filter(m => m.unread).length,
    tasks: db.tasks.filter(t => !t.done).length,
  }

  const go = (id: string) => { navigate(`/${id}`); onClose() }

  return (
    <aside className={cx(
      'fixed inset-y-0 left-0 z-30 flex w-[252px] flex-col border-r border-line bg-gradient-to-b from-bg to-bg-soft transition-transform duration-300 lg:static lg:translate-x-0',
      open ? 'translate-x-0' : '-translate-x-full',
    )}>
      <div className="flex h-[70px] flex-none items-center gap-3 border-b border-line px-5">
        <BrandMark />
        <div className="min-w-0 leading-tight">
          <div className="text-[17px] font-extrabold tracking-tight">Weavr<span className="metallic-text">CRM</span></div>
          <div className="mt-0.5 text-[10px] tracking-wide text-muted">Work beautifully.</div>
        </div>
        <button className="ml-auto text-muted hover:text-volt lg:hidden" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-3 py-3.5" aria-label="Main navigation">
        {NAV.map((group, gi) => (
          <div key={gi} className="mb-4">
            {group.group && (
              <div className="mb-2 flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-[1.3px] text-muted2">
                {group.group}<span className="h-px flex-1 bg-line" />
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map(item => {
                const Icon = ICONS[item.icon]
                const active = route === item.id
                const badge = badges[item.id] || 0
                return (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={cx(
                      'flex w-full items-center gap-3 rounded-[9px] px-3 py-2.5 text-left text-[13.5px] transition-colors',
                      active
                        ? 'bg-volt/10 font-semibold text-volt-hi shadow-[inset_3px_0_0_var(--accent)]'
                        : 'font-medium text-ink2 hover:bg-volt/[0.06] hover:text-ink',
                    )}
                  >
                    <Icon size={18} className="flex-none opacity-90" />
                    <span>{item.label}</span>
                    {badge > 0 && (
                      <span className={cx(
                        'ml-auto grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10.5px] font-extrabold',
                        item.id === 'tasks' ? 'bg-panelhi text-ink2' : 'bg-volt text-[#0b0e07]',
                      )}>{badge}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="flex-none border-t border-line p-3">
        <button className="flex w-full items-center gap-2.5 rounded-[9px] border border-line bg-panel p-2 text-left hover:border-line-strong hover:bg-panel2" onClick={() => go('settings')}>
          <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-panel3 text-muted"><UserRound size={17} /></span>
          <span className="min-w-0 leading-tight">
            <span className="block text-xs font-semibold">Your account</span>
            <span className="block max-w-[150px] truncate text-[10.5px] text-muted">{email ?? 'Open settings'}</span>
          </span>
          <ChevronRight size={16} className="ml-auto rotate-90 text-muted" />
        </button>
        {mode === 'supabase' && (
          <button
            className="mt-1.5 flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[12px] text-muted hover:bg-bad/10 hover:text-bad"
            onClick={async () => {
              try { await signOut(); navigate('/signin'); notify('Signed out', 'good') }
              catch (err) { notify(err instanceof Error ? err.message : 'Unable to sign out', 'bad') }
            }}
          >
            <LogOut size={15} /> Sign out
          </button>
        )}
      </div>
    </aside>
  )
}
