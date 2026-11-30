import { CalendarDays, Check, DollarSign, Mail, Phone, Plus, Sparkles, Target, Users } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../data/store'
import { LineChart, ChartLegend } from '../components/charts'
import { Avatar, Button, Card, CardHead, StatCard, Tag, statusTone } from '../components/ui'
import { money } from '../lib/utils'

export function Home() {
  const { db, toggleTask } = useStore()
  const navigate = useNavigate()
  const openTasks = db.tasks.filter(t => !t.done).length
  const unread = db.inbox.filter(m => m.unread).length
  const pipeline = db.leads.reduce((s, l) => s + l.value, 0)

  return (
    <div className="animate-rise space-y-4">
      <section className="relative flex flex-wrap items-center gap-6 overflow-hidden rounded-[14px] border border-line-strong bg-panel px-6 py-6" style={{ backgroundImage: 'linear-gradient(105deg, rgba(198,255,0,.10), rgba(198,255,0,.02) 42%, transparent 70%)' }}>
        <div className="grid-fade pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full opacity-60" />
        <div className="relative min-w-[240px] flex-1">
          <Tag className="mb-2.5"><Sparkles size={12} /> Today</Tag>
          <h2 className="text-[21px] font-bold tracking-tight">Good morning, Alex.</h2>
          <p className="mt-1.5 max-w-[520px] text-[12.5px] text-muted">
            You have <b className="text-volt">{openTasks} tasks</b> pending and <b className="text-volt">{unread} unread messages</b>. Your pipeline is looking strong — keep the momentum going.
          </p>
          <div className="relative mt-4 flex flex-wrap gap-2">
            <Button variant="accent" size="sm" onClick={() => navigate('/tasks')}><Check size={15} /> View tasks</Button>
            <Button size="sm" onClick={() => navigate('/inbox')}><Mail size={15} /> Open inbox</Button>
          </div>
        </div>
        <div className="relative hidden w-[150px] flex-none sm:block">
          <svg viewBox="0 0 160 120" className="h-[120px] w-full drop-shadow-[0_10px_30px_rgba(198,255,0,.25)]">
            <defs><linearGradient id="wg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e8ff6b" /><stop offset="1" stopColor="#8fc000" /></linearGradient></defs>
            <circle cx="80" cy="60" r="46" stroke="url(#wg)" strokeWidth="1" opacity=".35" />
            <circle cx="80" cy="60" r="34" stroke="url(#wg)" strokeWidth="1" opacity=".55" />
            <rect x="52" y="34" width="56" height="52" rx="10" fill="#12160f" stroke="url(#wg)" strokeWidth="2" />
            <rect x="62" y="46" width="20" height="3" rx="1.5" fill="url(#wg)" />
            <rect x="62" y="55" width="36" height="3" rx="1.5" fill="#7aa800" />
            <rect x="62" y="64" width="28" height="3" rx="1.5" fill="#7aa800" />
            <circle cx="96" cy="78" r="9" fill="url(#wg)" />
            <path d="M92 78l3 3 5-6" stroke="#0a0c08" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Pipeline value" value={money(pipeline)} trend="+12.4%" foot="Across all stages" />
        <StatCard icon={Target} tone="blue" label="Active deals" value={String(db.leads.filter(l => l.stage !== 'Won').length)} trend="+3" foot="2 closing this week" />
        <StatCard icon={Check} tone="green" label="Tasks completed" value={`${db.tasks.filter(t => t.done).length}/${db.tasks.length}`} trend="+8%" foot="This week" />
        <StatCard icon={Users} tone="amber" label="Total contacts" value={String(db.contacts.length)} trend="+5" foot="3 added this month" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card>
          <CardHead title="Revenue overview" subtitle="Monthly performance, in thousands" right={<Button size="sm" onClick={() => navigate('/reports')}>Full report</Button>} />
          <div className="px-3.5 pt-3.5"><LineChart series={[{ data: db.revenue, color: '#c6ff00', area: true }, { data: db.revenuePrev, color: '#7fd1ff' }]} labels={['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']} /></div>
          <ChartLegend items={[{ label: 'This year', color: '#c6ff00' }, { label: 'Last year', color: '#7fd1ff' }]} />
        </Card>
        <Card className="overflow-hidden">
          <CardHead title="Recent contacts" subtitle="Latest people in your network" right={<Button size="icon" onClick={() => navigate('/contacts')} aria-label="View all">→</Button>} />
          <div>
            {db.contacts.slice(0, 5).map(c => (
              <div key={c.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0 hover:bg-volt/[0.06]">
                <Avatar name={c.name} />
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold">{c.name}</div>
                  <div className="truncate text-[10.5px] text-muted">{c.company}</div>
                </div>
                <div className="ml-auto"><Tag tone={statusTone(c.status)}>{c.status}</Tag></div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHead title="Today's priorities" subtitle="Tasks due soon" right={<Button variant="accent" size="sm" onClick={() => navigate('/tasks')}><Plus size={14} /> Add task</Button>} />
          <div>
            {db.tasks.filter(t => !t.done).slice(0, 4).map(t => (
              <label key={t.id} className="flex cursor-pointer items-center gap-3 border-b border-line px-5 py-3 last:border-0 hover:bg-volt/[0.06]">
                <input type="checkbox" className="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
                <span className="text-[12.5px]">{t.title}</span>
                <span className="ml-auto flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${t.priority === 'high' ? 'bg-bad/10 text-bad' : t.priority === 'medium' ? 'bg-warn/10 text-warn' : 'bg-panel3 text-muted'}`}>{t.priority}</span>
                  <span className="text-[10.5px] text-muted">{t.due}</span>
                </span>
              </label>
            ))}
          </div>
        </Card>
        <Card className="overflow-hidden">
          <CardHead title="Upcoming appointments" subtitle="Your next meetings" right={<Button size="sm" onClick={() => navigate('/appointments')}><CalendarDays size={14} /> Calendar</Button>} />
          <div>
            {db.appointments.slice(0, 4).map(a => (
              <div key={a.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0 hover:bg-volt/[0.06]">
                <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-[10px] border border-line bg-volt/10 text-volt">{a.type === 'call' ? <Phone size={16} /> : <Users size={16} />}</span>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold">{a.title}</div>
                  <div className="truncate text-[10.5px] text-muted">{a.withPerson}</div>
                </div>
                <div className="ml-auto text-right">
                  <div className="text-[11px] font-semibold text-volt">{a.time}</div>
                  <div className="text-[10px] text-muted">{a.date}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
