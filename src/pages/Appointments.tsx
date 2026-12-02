import { useEffect, useState } from 'react'
import { CalendarDays, ChevronLeft, ChevronRight, Phone, Plus, Users, X } from 'lucide-react'
import { useStore } from '../data/store'
import { isoDate, money } from '../lib/utils'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, PageHead, Tag } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'

function currentWeek() {
  const monday = new Date()
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7)
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday)
    day.setDate(monday.getDate() + i)
    return day
  })
}

function monthGrid(view: Date) {
  const first = new Date(view.getFullYear(), view.getMonth(), 1)
  const start = new Date(first)
  start.setDate(first.getDate() - (first.getDay() + 6) % 7)
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

const eventTone = (color: string) =>
  color === 'blue' ? 'border-info bg-info/10 text-info' : color === 'amber' ? 'border-warn bg-warn/10 text-warn' : 'border-volt bg-volt/10 text-volt-hi'

export function Appointments() {
  const { db, removeAppointment } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState<CreateKind | null>(null)
  const [view, setView] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selected, setSelected] = useState<string | null>(null)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const week = currentWeek()
  const today = isoDate(new Date())
  const weekTitle = `This week · ${week[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${week[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
  const liveTime = now.toLocaleString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div className="animate-rise">
      <PageHead
        title="Appointments"
        subtitle="Manage your meetings and calls"
        actions={<Button variant="accent" size="sm" onClick={() => setAdding('appointment')}><Plus size={14} /> Schedule</Button>}
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(280px,1fr)_minmax(0,1.9fr)]">
        <Card className="overflow-hidden">
          <CardHead title="Upcoming" subtitle={`${db.appointments.length} scheduled`} />
          {db.appointments.length ? (
            <div>
              {db.appointments.slice().sort((a, b) => a.date.localeCompare(b.date)).map(a => (
                <div key={a.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0 hover:bg-volt/[0.06]">
                  <span className={`grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] border border-line ${a.color === 'blue' ? 'bg-info/10 text-info' : a.color === 'amber' ? 'bg-warn/10 text-warn' : 'bg-volt/10 text-volt'}`}>
                    {a.type === 'call' ? <Phone size={16} /> : <Users size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12px] font-semibold">{a.title}</div>
                    <div className="truncate text-[10.5px] text-muted">{a.withPerson} · {a.date}{a.location ? ` · ${a.location}` : ''}</div>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <Tag tone={a.status === 'Completed' ? 'green' : a.status === 'Cancelled' ? 'red' : 'blue'}>{a.status}</Tag>
                      <Tag tone={a.performance === 'Excellent' || a.performance === 'Good' ? 'green' : a.performance === 'Needs Attention' ? 'amber' : 'gray'}>{a.performance}</Tag>
                      <span className="text-[10px] font-bold text-volt">{money(a.value)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-volt">{a.time}</div>
                    <button className="mt-0.5 text-muted hover:text-bad" onClick={() => { removeAppointment(a.id); notify('Appointment removed') }} aria-label="Delete appointment"><X size={13} /></button>
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty>No appointments scheduled.</Empty>}
        </Card>

        <Card>
          <CardHead title={weekTitle} subtitle={liveTime} right={<Tag>{db.appointments.length} events</Tag>} />
          <div className="p-5">
            <div className="grid grid-cols-7 gap-2">
              {week.map(day => {
                const key = isoDate(day)
                return (
                  <div key={key} className={`min-h-[120px] rounded-[11px] border bg-panel p-2.5 ${key === today ? 'border-volt shadow-[inset_0_0_0_1px_rgba(198,255,0,.25)]' : 'border-line'}`}>
                    <div className={`text-[11px] font-semibold ${key === today ? 'text-volt' : 'text-muted'}`}>
                      {day.toLocaleDateString('en-US', { weekday: 'short' })} {day.getDate()}
                    </div>
                    {db.appointments.filter(a => a.date === key).map(a => (
                      <div key={a.id} className={`mt-1.5 rounded-md border-l-2 px-1.5 py-1 text-[10px] leading-tight ${a.color === 'blue' ? 'border-info bg-info/10 text-info' : a.color === 'amber' ? 'border-warn bg-warn/10 text-warn' : 'border-volt bg-volt/10 text-volt-hi'}`}>
                        {a.time}<br />{a.title}
                      </div>
                    ))}
                  </div>
                )
              })}
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHead
          title={view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          subtitle="Month calendar · appointments appear here automatically"
          right={<div className="flex items-center gap-2">
            <Button size="sm" onClick={() => setView(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Today</Button>
            <Button size="icon" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() - 1, 1))} aria-label="Previous month"><ChevronLeft size={15} /></Button>
            <Button size="icon" onClick={() => setView(new Date(view.getFullYear(), view.getMonth() + 1, 1))} aria-label="Next month"><ChevronRight size={15} /></Button>
          </div>}
        />
        <div className="p-5">
          <div className="mb-2 grid grid-cols-7 gap-2 text-center text-[10px] font-bold uppercase tracking-wider text-muted2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {monthGrid(view).map(day => {
              const key = isoDate(day)
              const events = db.appointments.filter(a => a.date === key)
              const inMonth = day.getMonth() === view.getMonth()
              return (
                <button
                  key={key}
                  onClick={() => setSelected(selected === key ? null : key)}
                  className={`min-h-[96px] rounded-[11px] border p-2 text-left transition-colors ${inMonth ? 'bg-panel' : 'bg-panel2/40'} ${key === today ? 'border-volt shadow-[inset_0_0_0_1px_rgba(198,255,0,.25)]' : selected === key ? 'border-line-strong' : 'border-line'} hover:border-line-strong`}
                >
                  <div className={`text-[11px] font-semibold ${key === today ? 'text-volt' : inMonth ? 'text-ink2' : 'text-muted2'}`}>{day.getDate()}</div>
                  {events.slice(0, 2).map(a => (
                    <div key={a.id} className={`mt-1 truncate rounded border-l-2 px-1 py-0.5 text-[9px] ${eventTone(a.color)}`}>{a.time} {a.title}</div>
                  ))}
                  {events.length > 2 && <div className="mt-1 text-[9px] text-muted">+{events.length - 2} more</div>}
                </button>
              )
            })}
          </div>
          {selected && (
            <div className="mt-4 border-t border-line pt-4">
              <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted2">{new Date(selected + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
              {db.appointments.filter(a => a.date === selected).length ? (
                db.appointments.filter(a => a.date === selected).map(a => (
                  <div key={a.id} className="flex items-center gap-3 border-b border-line py-2 last:border-0 text-[12px]">
                    <span className="font-semibold text-volt">{a.time}</span>
                    <span className="flex-1">{a.title}</span>
                    <span className="text-muted">{a.withPerson}</span>
                  </div>
                ))
              ) : <div className="text-[11px] text-muted">No appointments on this day.</div>}
            </div>
          )}
        </div>
      </Card>

      <p className="mt-3 flex items-center gap-2 text-[11px] text-muted"><CalendarDays size={12} /> Use Schedule to add a meeting or call — it appears in the week card and month calendar instantly.</p>

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
