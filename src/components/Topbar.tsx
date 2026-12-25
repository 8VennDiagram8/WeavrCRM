import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  Bell, CalendarDays, ChevronDown, LogOut, Mail, Menu, Moon, Plus, Search,
  Settings, ShieldCheck, Sun, Target, UserPlus, UserRound, ListChecks, Wallet, type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useLogout } from '../auth/useLogout'
import { useStore } from '../data/store'
import { useIsAdmin } from '../lib/admin'
import { money, PAGE_META } from '../lib/utils'
import { useToast } from './Toast'
import { Button, Modal, Tag } from './ui'
import { CreateModal, type CreateKind } from './CreateModal'

const QUICK: { kind: CreateKind; label: string; desc: string; icon: LucideIcon }[] = [
  { kind: 'contact', label: 'New contact', desc: 'Add someone to your network', icon: UserPlus },
  { kind: 'deal', label: 'New deal', desc: 'Create a sales opportunity', icon: Target },
  { kind: 'task', label: 'New task', desc: 'Track something to do', icon: ListChecks },
  { kind: 'appointment', label: 'New appointment', desc: 'Schedule a meeting or call', icon: CalendarDays },
  { kind: 'budget', label: 'New budget', desc: 'Track a spending category', icon: Wallet },
]

export function Topbar({ onMenu, theme, onToggleTheme }: { onMenu: () => void; theme: 'dark' | 'light'; onToggleTheme: () => void }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { db, clearNotifications } = useStore()
  const { notify } = useToast()
  const { email, isDemo } = useAuth()
  const isAdmin = useIsAdmin()
  const logout = useLogout()
  const [quickOpen, setQuickOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [createKind, setCreateKind] = useState<CreateKind | null>(null)
  const quickRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const userRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const route = pathname.replace('/', '') || 'home'
  const meta = PAGE_META[route] || PAGE_META.home

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (quickRef.current && !quickRef.current.contains(target)) setQuickOpen(false)
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false)
      if (userRef.current && !userRef.current.contains(target)) setUserOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchRef.current?.focus() }
      if (e.key === 'Escape') { setQuickOpen(false); setNotifOpen(false); setUserOpen(false); setSearchOpen(false); setCreateKind(null); setConfirmLogout(false); setSubmitted('') }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey) }
  }, [])

  const ql = submitted.trim().toLowerCase()
  const results = ql.length >= 2 ? [
    ...db.contacts.filter(c => [c.name, c.company, c.email].some(v => v.toLowerCase().includes(ql)))
      .map(c => ({ type: 'Contact', label: c.name, sub: c.company, route: 'contacts', uid: c.id })),
    ...db.leads.filter(l => [l.name, l.company].some(v => v.toLowerCase().includes(ql)))
      .map(l => ({ type: 'Deal', label: l.company, sub: money(l.value), route: 'leads', uid: l.id })),
    ...db.tasks.filter(t => t.title.toLowerCase().includes(ql))
      .map(t => ({ type: 'Task', label: t.title, sub: t.due, route: 'tasks', uid: t.id })),
  ] : []

  return (
    <>
      <header className="relative z-20 flex h-[70px] flex-none items-center gap-4 border-b border-line bg-bg/70 px-4 backdrop-blur-xl sm:px-6">
        <Button size="icon" className="lg:hidden" onClick={onMenu} aria-label="Open menu"><Menu size={20} /></Button>
        <div className="min-w-0">
          <h1 className="text-[18px] font-bold tracking-tight">{meta.title}</h1>
          <span className="hidden text-[11.5px] text-muted sm:block">{meta.subtitle}</span>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <label className="hidden h-[38px] items-center gap-2 rounded-[10px] border border-line bg-panel px-3 text-muted focus-within:border-line-strong md:flex">
            <Search size={18} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => {
                const q = query.trim()
                if (e.key === 'Enter' && q.length >= 2) { setSubmitted(q); setSearchOpen(true); setQuery('') }
              }}
              placeholder="Search anything..."
              className="w-[170px] bg-transparent text-[12.5px] text-ink outline-none placeholder:text-muted2 xl:w-[220px]"
            />
            <kbd className="rounded border border-line bg-panel3 px-1.5 py-0.5 text-[10px] text-muted">⌘ K</kbd>
          </label>

          <Button size="icon" onClick={onToggleTheme} title="Toggle theme" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
          </Button>

          <div className="relative" ref={notifRef}>
            <Button size="icon" className="relative" onClick={() => { setNotifOpen(v => !v); setQuickOpen(false); setUserOpen(false) }} title="Notifications" aria-label="Notifications">
              <Bell size={19} />
              {db.notifications.length > 0 && <span className="absolute right-[7px] top-[7px] h-2 w-2 rounded-full bg-volt shadow-[0_0_0_2px_var(--panel),0_0_8px_rgba(198,255,0,.7)]" />}
            </Button>
            {notifOpen && (
              <div className="card absolute right-0 top-[46px] z-50 w-[min(330px,calc(100vw-32px))] overflow-hidden shadow-2xl">
                <div className="flex items-center border-b border-line px-4 py-3.5">
                  <strong className="text-[13px]">Notifications</strong>
                  <button className="ml-auto text-[11px] font-semibold text-volt hover:underline" onClick={() => { clearNotifications(); setNotifOpen(false); notify('All caught up!', 'good') }}>Mark all read</button>
                </div>
                {db.notifications.length ? db.notifications.map(n => (
                  <div key={n.id} className="flex gap-3 border-b border-line px-4 py-3 last:border-0 hover:bg-volt/[0.06]">
                    <span className="grid h-8 w-8 flex-none place-items-center rounded-[9px] border border-line bg-panel3 text-volt"><Bell size={15} /></span>
                    <div className="min-w-0">
                      <div className="text-xs">{n.text}</div>
                      <div className="mt-0.5 text-[10px] text-muted2">{n.time}</div>
                    </div>
                  </div>
                )) : <div className="px-4 py-8 text-center text-xs text-muted">You are all caught up!</div>}
              </div>
            )}
          </div>

          <div className="relative" ref={quickRef}>
            <Button variant="accent" size="sm" onClick={() => { setQuickOpen(v => !v); setNotifOpen(false); setUserOpen(false) }}>
              <Plus size={16} /> <span className="hidden sm:inline">New</span>
            </Button>
            {quickOpen && (
              <div className="card absolute right-0 top-[42px] z-50 w-[min(300px,calc(100vw-32px))] p-2 shadow-2xl">
                {QUICK.map(item => (
                  <button
                    key={item.kind}
                    className="flex w-full items-center gap-3 rounded-[9px] p-2 text-left hover:bg-volt/[0.08]"
                    onClick={() => { setCreateKind(item.kind); setQuickOpen(false); setUserOpen(false) }}
                  >
                    <span className="grid h-9 w-9 place-items-center rounded-[10px] border border-line bg-panel3 text-volt"><item.icon size={17} /></span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold">{item.label}</span>
                      <span className="block text-[10.5px] text-muted">{item.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative" ref={userRef}>
            <button
              className="flex h-[38px] items-center gap-2 rounded-[10px] border border-line bg-panel p-1 pr-2 text-ink2 hover:border-line-strong hover:text-ink"
              onClick={() => { setUserOpen(v => !v); setQuickOpen(false); setNotifOpen(false) }}
              aria-label="Account menu"
              title={isDemo ? 'Demo workspace' : email ?? 'Account'}
            >
              <span className="grid h-7 w-7 place-items-center rounded-[8px] border border-line bg-panel3 text-muted"><UserRound size={15} /></span>
              <ChevronDown size={14} className={`transition-transform ${userOpen ? 'rotate-180' : ''}`} />
            </button>
            {userOpen && (
              <div className="card absolute right-0 top-[46px] z-50 w-[min(260px,calc(100vw-32px))] p-2 shadow-2xl">
                <div className="border-b border-line px-2 pb-3 pt-2">
                  <div className="text-[11px] text-muted">{isDemo ? 'Sandbox session' : 'Signed in as'}</div>
                  <div className="truncate text-[12.5px] font-semibold">{isDemo ? 'Demo workspace' : email ?? 'Local workspace'}</div>
                  {isAdmin && <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-volt">Administrator · full access</div>}
                </div>
                {isAdmin && (
                  <button
                    className="mt-1 flex w-full items-center gap-2.5 rounded-[9px] px-2 py-2 text-left text-[12.5px] text-volt-hi hover:bg-volt/[0.08]"
                    onClick={() => { navigate('/admin'); setUserOpen(false) }}
                  >
                    <ShieldCheck size={15} /> Admin Control
                  </button>
                )}
                <button
                  className="mt-1 flex w-full items-center gap-2.5 rounded-[9px] px-2 py-2 text-left text-[12.5px] text-ink2 hover:bg-volt/[0.08]"
                  onClick={() => { navigate('/settings'); setUserOpen(false) }}
                >
                  <Settings size={15} /> Settings
                </button>
                <button
                  className="flex w-full items-center gap-2.5 rounded-[9px] px-2 py-2 text-left text-[12.5px] text-bad hover:bg-bad/10"
                  onClick={() => { setConfirmLogout(true); setUserOpen(false) }}
                >
                  <LogOut size={15} /> {isDemo ? 'Exit demo' : 'Sign out'}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <CreateModal kind={createKind} onClose={() => setCreateKind(null)} />

      {confirmLogout && (
        <Modal
          title={isDemo ? 'Exit demo workspace?' : 'Sign out?'}
          onClose={() => setConfirmLogout(false)}
          footer={<>
            <Button onClick={() => setConfirmLogout(false)}>Cancel</Button>
            <Button className="border-bad/40 text-bad" onClick={() => { setConfirmLogout(false); void logout() }}><LogOut size={14} /> {isDemo ? 'Exit demo' : 'Sign out'}</Button>
          </>}
        >
          <p className="text-[12.5px] leading-relaxed text-muted">
            {isDemo
              ? "You'll return to the sign-in screen. Demo changes stay in this browser and are never synced."
              : "You'll need to sign in again to access your workspace."}
          </p>
        </Modal>
      )}

      {searchOpen && (
        <Modal title={`Search results for “${submitted}”`} onClose={() => setSearchOpen(false)}>
          <div className="max-h-[420px] space-y-1 overflow-y-auto">
            {results.length ? results.map(r => (
              <button
                key={`${r.route}-${r.uid}`}
                className="flex w-full items-center gap-3 rounded-[9px] p-2.5 text-left hover:bg-volt/[0.08]"
                onClick={() => { navigate(`/${r.route}`); setSearchOpen(false) }}
              >
                <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-panel3 text-volt">
                  {r.type === 'Contact' ? <UserPlus size={15} /> : r.type === 'Deal' ? <Target size={15} /> : <ListChecks size={15} />}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold">{r.label}</span>
                  <span className="block text-[10.5px] text-muted">{r.type} · {r.sub}</span>
                </span>
              </button>
            )) : <div className="py-10 text-center text-xs text-muted">No results found.</div>}
          </div>
          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
            <Tag><Mail size={12} /> Tip</Tag>
            <span className="text-[11px] text-muted">Search covers contacts, deals and tasks.</span>
          </div>
        </Modal>
      )}
    </>
  )
}
