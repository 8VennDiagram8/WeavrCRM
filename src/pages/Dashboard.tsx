import { Check, Clock, DollarSign, Download, Target, Users } from 'lucide-react'
import { PipelineBars } from '../components/PipelineBars'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, PageHead, Progress, StatCard, Tag } from '../components/ui'
import { useStore } from '../data/store'
import { downloadCSV, money, STAGES } from '../lib/utils'

export function Dashboard() {
  const { db, clearNotifications } = useStore()
  const { notify } = useToast()
  const pipeline = db.leads.reduce((s, l) => s + l.value, 0)
  const wonValue = db.leads.filter(l => l.stage === 'Won').reduce((s, l) => s + l.value, 0)

  const owners = Object.values(db.leads.reduce<Record<string, { name: string; value: number; count: number }>>((acc, lead) => {
    const owner = lead.owner || 'Unassigned'
    acc[owner] ??= { name: owner, value: 0, count: 0 }
    acc[owner].value += lead.value
    acc[owner].count += 1
    return acc
  }, {})).sort((a, b) => b.value - a.value).slice(0, 4)
  const maxOwner = Math.max(...owners.map(o => o.value), 1)

  return (
    <div className="animate-rise">
      <PageHead
        title="Dashboard"
        subtitle="A complete view of your workspace performance"
        actions={<Button size="sm" onClick={() => {
          downloadCSV('weavrcrm-pipeline.csv', [
            ['Company', 'Contact', 'Stage', 'Value', 'Owner'],
            ...db.leads.map(l => [l.company, l.name, l.stage, l.value, l.owner]),
          ])
          notify('Pipeline exported', 'good')
        }}><Download size={14} /> Export</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Pipeline value" value={money(pipeline)} foot="Across all deals" />
        <StatCard icon={Target} tone="blue" label="Won value" value={money(wonValue)} foot="Closed successfully" />
        <StatCard icon={Clock} tone="amber" label="Open deals" value={String(db.leads.filter(l => l.stage !== 'Won').length)} foot="Still in progress" />
        <StatCard icon={Users} tone="green" label="Contacts" value={String(db.contacts.length)} foot="In your network" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card>
          <CardHead title="Pipeline overview" subtitle="Value by stage" />
          <PipelineBars />
        </Card>
        <Card>
          <CardHead title="Pipeline health" subtitle="Deals by stage" />
          <div className="flex flex-col gap-4 p-5">
            {STAGES.map((stage, i) => {
              const count = db.leads.filter(l => l.stage === stage).length
              return (
                <div key={stage}>
                  <div className="mb-2 flex items-center">
                    <Tag tone={['blue', 'amber', 'volt', 'green'][i]}>{stage}</Tag>
                    <span className="ml-auto text-[11px] text-muted">{count} {count === 1 ? 'deal' : 'deals'}</span>
                  </div>
                  <Progress value={count / Math.max(db.leads.length, 1) * 100} tone={i === 1 ? 'blue' : 'volt'} />
                </div>
              )
            })}
            {!db.leads.length && <Empty>No deals yet.</Empty>}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHead title="Deals by owner" subtitle="Pipeline value per team member" />
          {owners.length ? (
            <div>
              {owners.map(o => (
                <div key={o.name} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
                  <Avatar name={o.name} size={30} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px] font-semibold">{o.name}</div>
                    <div className="mt-1.5"><Progress value={o.value / maxOwner * 100} /></div>
                  </div>
                  <div className="text-right">
                    <div className="text-[12.5px] font-bold text-volt">{money(o.value)}</div>
                    <div className="text-[10px] text-muted">{o.count} {o.count === 1 ? 'deal' : 'deals'}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty>No deals assigned yet.</Empty>}
        </Card>
        <Card className="overflow-hidden">
          <CardHead title="Activity" subtitle="Updates in your workspace" right={
            <Button size="sm" onClick={() => { clearNotifications(); notify('Activity cleared', 'good') }}><Check size={14} /> Dismiss</Button>
          } />
          {db.notifications.length ? (
            <div>
              {db.notifications.map(n => (
                <div key={n.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
                  <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-panel3 text-volt"><Download size={15} /></span>
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-semibold">{n.text}</div>
                    <div className="text-[10.5px] text-muted">{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : <Empty>No recent activity.</Empty>}
        </Card>
      </div>
    </div>
  )
}
