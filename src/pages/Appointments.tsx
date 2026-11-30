import { useState } from 'react'
import { CalendarDays, Phone, Plus, Users, X } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, PageHead, Tag } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'

const DAYS = ['Mon 30', 'Tue 1', 'Wed 2', 'Thu 3', 'Fri 4', 'Sat 5', 'Sun 6']
const DATES = ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']

export function Appointments() {
  const { db, removeAppointment } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState<CreateKind | null>(null)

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
        </Card>

        <Card>
          <CardHead title="Week of Nov 30, 2026" subtitle="Your calendar" right={<Tag>{db.appointments.length} events</Tag>} />
          <div className="p-5">
            <div className="grid grid-cols-7 gap-2 overflow-x-auto">
              {DAYS.map((day, i) => (
                <div key={day} className={`min-h-[120px] rounded-[11px] border bg-panel p-2.5 ${i === 0 ? 'border-volt shadow-[inset_0_0_0_1px_rgba(198,255,0,.25)]' : 'border-line'}`}>
                  <div className={`text-[11px] font-semibold ${i === 0 ? 'text-volt' : 'text-muted'}`}>{day}</div>
                  {db.appointments.filter(a => a.date === DATES[i]).map(a => (
                    <div key={a.id} className={`mt-1.5 rounded-md border-l-2 px-1.5 py-1 text-[10px] leading-tight ${a.color === 'blue' ? 'border-info bg-info/10 text-info' : a.color === 'amber' ? 'border-warn bg-warn/10 text-warn' : 'border-volt bg-volt/10 text-volt-hi'}`}>
                      {a.time}<br />{a.title}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <p className="mt-3 flex items-center gap-2 text-[11px] text-muted"><CalendarDays size={12} /> Tip: use Schedule to add a new meeting or call.</p>

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
