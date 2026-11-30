import { useState } from 'react'
import { CalendarDays, Phone, Plus, Users, X } from 'lucide-react'
import { useStore } from '../data/store'
import { isoDate } from '../lib/utils'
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

export function Appointments() {
  const { db, removeAppointment } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState<CreateKind | null>(null)
  const week = currentWeek()
  const today = isoDate(new Date())
  const weekTitle = `Week of ${week[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`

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
                    <div className="truncate text-[10.5px] text-muted">{a.withPerson} · {a.date}</div>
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
          <CardHead title={weekTitle} subtitle="Your calendar" right={<Tag>{db.appointments.length} events</Tag>} />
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

      <p className="mt-3 flex items-center gap-2 text-[11px] text-muted"><CalendarDays size={12} /> Use Schedule to add a meeting or call.</p>

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
