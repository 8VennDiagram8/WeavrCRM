import { useState, type FormEvent } from 'react'
import { Check, Clock, LogOut, Moon, Play, SlidersHorizontal, Square, Sun, Timer, UserRound } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useLogout } from '../auth/useLogout'
import { useStore } from '../data/store'
import { isSupabaseConfigured } from '../lib/supabase'
import { NAV, PROCESS_JOBS, cx } from '../lib/utils'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, Field, PageHead, Tag } from '../components/ui'

type Tab = 'preferences' | 'operations'

const formatDuration = (ms: number) => {
  const total = Math.round(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return h ? `${h}h ${m}m ${s}s` : m ? `${m}m ${s}s` : `${s}s`
}

export function Settings({ theme, onToggleTheme }: { theme: 'dark' | 'light'; onToggleTheme: () => void }) {
  const { notify } = useToast()
  const { email } = useAuth()
  const logout = useLogout()
  const { db, setNavVisibility, startProcess, stopProcess } = useStore()
  const [tab, setTab] = useState<Tab>('preferences')

  const save = (e: FormEvent) => { e.preventDefault(); notify('Settings saved successfully', 'good') }

  const toggleNav = (id: string) => {
    const next = { ...db.navVisibility, [id]: db.navVisibility[id] === false }
    setNavVisibility(next)
  }

  const activeFor = (job: string) => db.processLogs.find(l => l.job === job && !l.endedAt)
  const completed = db.processLogs.filter(l => l.endedAt).slice().reverse()

  return (
    <div className="animate-rise">
      <PageHead
        title="Settings"
        subtitle="Configure your workspace and routines"
        actions={<Button size="sm" onClick={() => { void logout() }}><LogOut size={14} /> Sign out</Button>}
      />

      <div className="mb-5 flex gap-2 border-b border-line">
        {([
          { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
          { id: 'operations', label: 'Operations', icon: Timer },
        ] as const).map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              'flex items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors',
              tab === t.id ? 'border-volt text-volt-hi' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'preferences' ? (
        <div className="animate-rise">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHead title="Profile" subtitle="Your personal information" />
              <form className="p-5" onSubmit={save}>
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid h-14 w-14 place-items-center rounded-[11px] border border-line bg-panel3 text-muted"><UserRound size={24} /></span>
                  <div>
                    <div className="text-[12.5px] font-semibold">Profile photo</div>
                    <div className="text-[11px] text-muted">Profile picture</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="First name"><input className="input" /></Field>
                  <Field label="Last name"><input className="input" /></Field>
                </div>
                <Field label="Email address"><input className="input" type="email" defaultValue={email ?? ''} /></Field>
                <Field label="Role"><select className="input" defaultValue=""><option value="">Select a role</option><option>Sales Manager</option><option>Sales Representative</option><option>Administrator</option></select></Field>
                <Button variant="accent" size="sm" type="submit"><Check size={14} /> Save changes</Button>
              </form>
            </Card>

            <Card>
              <CardHead title="Workspace" subtitle="General preferences" />
              <form className="p-5" onSubmit={save}>
                <Field label="Workspace name"><input className="input" /></Field>
                <Field label="Currency"><select className="input" defaultValue="USD"><option value="USD">USD ($)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option><option value="KES">KES (KSh)</option></select></Field>
                <Field label="Time zone"><select className="input" defaultValue="EAT"><option value="EAT">(GMT+3) East Africa</option><option value="ET">(GMT-5) Eastern Time</option><option value="UTC">(GMT+0) UTC</option></select></Field>
                <div className="mb-4">
                  <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Appearance</span>
                  <button type="button" onClick={onToggleTheme} className="flex w-full items-center gap-3 rounded-[9px] border border-line bg-panel2 p-3 text-left hover:border-line-strong">
                    <span className="grid h-9 w-9 place-items-center rounded-[9px] border border-line bg-panel3 text-volt">{theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold">Dark mode</span>
                      <span className="block text-[10.5px] text-muted">Currently using {theme} theme</span>
                    </span>
                    <span className={`ml-auto rounded-full px-2 py-1 text-[10px] font-bold ${theme === 'dark' ? 'bg-volt/10 text-volt' : 'bg-warn/10 text-warn'}`}>{theme === 'dark' ? 'On' : 'Off'}</span>
                  </button>
                </div>
                <Button variant="accent" size="sm" type="submit"><Check size={14} /> Save settings</Button>
              </form>
            </Card>
          </div>

          <Card className="mt-4">
            <CardHead title="Notifications" subtitle="Choose what you want to hear about" right={<Tag tone={isSupabaseConfigured ? 'green' : 'gray'}>{isSupabaseConfigured ? 'Supabase connected' : 'Local storage mode'}</Tag>} />
            <div className="flex flex-col gap-1 p-4">
              {[
                ['Email notifications', 'Get updates via email', true],
                ['Deal updates', 'When a deal changes stage', true],
                ['Task reminders', 'Before tasks are due', true],
                ['Weekly digest', 'Summary every Monday', false],
              ].map(([title, desc, enabled]) => (
                <label key={String(title)} className="flex cursor-pointer items-center gap-3 rounded-[9px] px-3 py-3 hover:bg-volt/[0.06]">
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold">{title}</span>
                    <span className="block text-[10.5px] text-muted">{desc}</span>
                  </span>
                  <input type="checkbox" className="checkbox ml-auto" defaultChecked={Boolean(enabled)} />
                </label>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <div className="animate-rise grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHead title="Configure" subtitle="Choose which sidebar tabs you see" right={<Button size="sm" onClick={() => { setNavVisibility({}); notify('Sidebar restored to default', 'good') }}>Reset</Button>} />
            <div className="p-4">
              {NAV.map((group, gi) => (
                <div key={gi} className="mb-4 last:mb-0">
                  <div className="mb-2 text-[10px] font-bold uppercase tracking-[1.2px] text-muted2">{group.group || 'Main'}</div>
                  {group.items.map(item => {
                    const visible = db.navVisibility[item.id] !== false
                    return (
                      <label key={item.id} className="flex cursor-pointer items-center gap-3 rounded-[9px] px-2 py-2 hover:bg-volt/[0.06]">
                        <span className="text-[12.5px]">{item.label}</span>
                        <input type="checkbox" className="checkbox ml-auto" checked={visible} onChange={() => toggleNav(item.id)} />
                      </label>
                    )
                  })}
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <CardHead title="Process" subtitle="Start and stop each detailing job to log its time" right={<Tag tone="green">{completed.length} logs</Tag>} />
            <div className="p-4">
              <div className="grid gap-2 sm:grid-cols-2">
                {PROCESS_JOBS.map(job => {
                  const active = activeFor(job)
                  return (
                    <button
                      key={job}
                      onClick={() => {
                        if (active) { stopProcess(job); notify(`${job} finished`, 'good') }
                        else { startProcess(job); notify(`${job} started`) }
                      }}
                      className={cx(
                        'flex items-center gap-2 rounded-[9px] border px-3 py-2.5 text-left text-[12px] font-semibold transition-colors',
                        active ? 'border-volt bg-volt/10 text-volt-hi' : 'border-line bg-panel2 text-ink2 hover:border-line-strong',
                      )}
                    >
                      {active ? <Square size={13} /> : <Play size={13} />}
                      <span className="min-w-0 flex-1 truncate">{job}</span>
                      {active && <span className="text-[10px] opacity-70">Running</span>}
                    </button>
                  )
                })}
              </div>

              <div className="mt-5 border-t border-line pt-4">
                <div className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-muted2"><Clock size={13} /> Recent logs</div>
                {completed.length ? (
                  <div>
                    {completed.slice(0, 8).map(log => (
                      <div key={log.id} className="flex items-center gap-2 border-b border-line py-2 last:border-0 text-[11.5px]">
                        <span className="font-semibold">{log.job}</span>
                        <span className="ml-auto text-muted">{new Date(log.startedAt).toLocaleString()}</span>
                        <span className="w-14 text-right font-bold text-volt">{formatDuration(log.durationMs || 0)}</span>
                      </div>
                    ))}
                  </div>
                ) : <Empty>No completed jobs yet. Tap a job above to start a timer.</Empty>}
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
