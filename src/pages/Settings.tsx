import { useState, type FormEvent } from 'react'
import { Building2, Check, Clock, LogOut, Moon, Play, Plus, SlidersHorizontal, Square, Sun, Timer, Trash2, UserRound, Wrench } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useLogout } from '../auth/useLogout'
import { useStore } from '../data/store'
import { NAV, PROCESS_JOBS, cx, money } from '../lib/utils'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, Field, Modal, PageHead, Tag } from '../components/ui'

type Tab = 'preferences' | 'operations' | 'vendors' | 'services'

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
  const { db, setNavVisibility, startProcess, stopProcess, addVendor, removeVendor, addService, removeService } = useStore()
  const [tab, setTab] = useState<Tab>('preferences')
  const [vendorOpen, setVendorOpen] = useState(false)
  const [serviceOpen, setServiceOpen] = useState(false)
  const [vendor, setVendor] = useState({ name: '', contact: '', email: '', phone: '', category: '' })
  const [service, setService] = useState({ name: '', description: '', price: '', duration: '', active: true })

  const save = (e: FormEvent) => { e.preventDefault(); notify('Settings saved successfully', 'good') }
  const toggleNav = (id: string) => setNavVisibility({ ...db.navVisibility, [id]: db.navVisibility[id] === false })
  const activeFor = (job: string) => db.processLogs.find(l => l.job === job && !l.endedAt)
  const completed = db.processLogs.filter(l => l.endedAt).slice().reverse()

  const saveVendor = (e: FormEvent) => {
    e.preventDefault()
    if (!vendor.name.trim()) return
    addVendor({ ...vendor, name: vendor.name.trim() })
    notify('Vendor added', 'good')
    setVendor({ name: '', contact: '', email: '', phone: '', category: '' })
    setVendorOpen(false)
  }
  const saveService = (e: FormEvent) => {
    e.preventDefault()
    if (!service.name.trim()) return
    addService({ name: service.name.trim(), description: service.description, price: Number(service.price) || 0, duration: service.duration, active: service.active })
    notify('Service added', 'good')
    setService({ name: '', description: '', price: '', duration: '', active: true })
    setServiceOpen(false)
  }

  const tabs = [
    { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
    { id: 'operations', label: 'Operations', icon: Timer },
    { id: 'vendors', label: 'Vendors', icon: Building2 },
    { id: 'services', label: 'Services', icon: Wrench },
  ] as const

  return (
    <div className="animate-rise">
      <PageHead
        title="Settings"
        subtitle="Configure your workspace and routines"
        actions={<Button size="sm" onClick={() => { void logout() }}><LogOut size={14} /> Sign out</Button>}
      />

      <div className="mb-5 flex flex-wrap gap-2 border-b border-line">
        {tabs.map(t => (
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

      {tab === 'preferences' && (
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
            <CardHead title="Notifications" subtitle="Choose what you want to hear about" />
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
      )}

      {tab === 'operations' && (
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

      {tab === 'vendors' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Vendors" subtitle="Suppliers and partners you work with" right={<Button variant="accent" size="sm" onClick={() => setVendorOpen(true)}><Plus size={14} /> Add vendor</Button>} />
          {db.vendors.length ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                    {['Vendor', 'Contact', 'Email', 'Phone', 'Category', ''].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {db.vendors.map(v => (
                    <tr key={v.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                      <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={v.name} size={30} /><span className="text-[12.5px] font-semibold">{v.name}</span></div></td>
                      <td className="px-5 py-3 text-[12.5px]">{v.contact || '—'}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{v.email || '—'}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{v.phone || '—'}</td>
                      <td className="px-5 py-3"><Tag tone="gray">{v.category || 'Uncategorized'}</Tag></td>
                      <td className="px-5 py-3"><button className="text-muted hover:text-bad" onClick={() => { removeVendor(v.id); notify('Vendor removed') }} aria-label="Delete vendor"><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty>No vendors yet. Add one to get started.</Empty>}
        </Card>
      )}

      {tab === 'services' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Services" subtitle="Services you offer and their pricing" right={<Button variant="accent" size="sm" onClick={() => setServiceOpen(true)}><Plus size={14} /> Add service</Button>} />
          {db.services.length ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                    {['Service', 'Description', 'Price', 'Duration', 'Status', ''].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {db.services.map(s => (
                    <tr key={s.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                      <td className="px-5 py-3 text-[12.5px] font-semibold">{s.name}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{s.description || '—'}</td>
                      <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{money(s.price)}</td>
                      <td className="px-5 py-3 text-[12.5px]">{s.duration || '—'}</td>
                      <td className="px-5 py-3"><Tag tone={s.active ? 'green' : 'gray'}>{s.active ? 'Active' : 'Inactive'}</Tag></td>
                      <td className="px-5 py-3"><button className="text-muted hover:text-bad" onClick={() => { removeService(s.id); notify('Service removed') }} aria-label="Delete service"><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty>No services yet. Add one to get started.</Empty>}
        </Card>
      )}

      {vendorOpen && (
        <Modal title="Add vendor" onClose={() => setVendorOpen(false)} footer={<>
          <Button onClick={() => setVendorOpen(false)}>Cancel</Button>
          <Button variant="accent" type="submit" form="vendor-form">Add vendor</Button>
        </>}>
          <form id="vendor-form" onSubmit={saveVendor}>
            <Field label="Name"><input className="input" autoFocus required value={vendor.name} onChange={e => setVendor({ ...vendor, name: e.target.value })} /></Field>
            <Field label="Contact person"><input className="input" value={vendor.contact} onChange={e => setVendor({ ...vendor, contact: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Email"><input className="input" type="email" value={vendor.email} onChange={e => setVendor({ ...vendor, email: e.target.value })} /></Field>
              <Field label="Phone"><input className="input" value={vendor.phone} onChange={e => setVendor({ ...vendor, phone: e.target.value })} /></Field>
            </div>
            <Field label="Category"><input className="input" value={vendor.category} onChange={e => setVendor({ ...vendor, category: e.target.value })} /></Field>
          </form>
        </Modal>
      )}

      {serviceOpen && (
        <Modal title="Add service" onClose={() => setServiceOpen(false)} footer={<>
          <Button onClick={() => setServiceOpen(false)}>Cancel</Button>
          <Button variant="accent" type="submit" form="service-form">Add service</Button>
        </>}>
          <form id="service-form" onSubmit={saveService}>
            <Field label="Name"><input className="input" autoFocus required value={service.name} onChange={e => setService({ ...service, name: e.target.value })} /></Field>
            <Field label="Description"><input className="input" value={service.description} onChange={e => setService({ ...service, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Price ($)"><input className="input" type="number" min="0" value={service.price} onChange={e => setService({ ...service, price: e.target.value })} /></Field>
              <Field label="Duration"><input className="input" value={service.duration} onChange={e => setService({ ...service, duration: e.target.value })} /></Field>
            </div>
            <label className="flex cursor-pointer items-center gap-3 rounded-[9px] border border-line bg-panel2 p-3">
              <span className="text-[12.5px]">Active</span>
              <input type="checkbox" className="checkbox ml-auto" checked={service.active} onChange={e => setService({ ...service, active: e.target.checked })} />
            </label>
          </form>
        </Modal>
      )}
    </div>
  )
}
