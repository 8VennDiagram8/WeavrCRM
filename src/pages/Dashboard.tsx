import { Award, Clock, DollarSign, Download, Target, TrendingUp, Users } from 'lucide-react'
import { useStore } from '../data/store'
import { ChartLegend, LineChart } from '../components/charts'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, PageHead, Progress, StatCard, Tag } from '../components/ui'
import { STAGES } from '../lib/utils'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const PERFORMERS = [
  { name: 'Alex Kimani', revenue: '$128,400', pct: 100 },
  { name: 'Grace Wambui', revenue: '$86,200', pct: 72 },
  { name: 'James Mwangi', revenue: '$64,800', pct: 54 },
  { name: 'Emily Chen', revenue: '$42,100', pct: 35 },
]

export function Dashboard() {
  const { db } = useStore()
  const { notify } = useToast()
  const count = (stage: string) => db.leads.filter(l => l.stage === stage).length

  return (
    <div className="animate-rise">
      <PageHead
        title="Dashboard"
        subtitle="A complete view of your workspace performance"
        actions={<>
          <Button size="sm" onClick={() => notify('Report exported successfully', 'good')}><Download size={14} /> Export</Button>
          <Button variant="accent" size="sm" onClick={() => notify('Use the New menu to create a deal')}><Target size={14} /> New deal</Button>
        </>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Total revenue" value="$1.24M" trend="+18.2%" foot="vs. $1.05M last year" />
        <StatCard icon={Target} tone="blue" label="Conversion rate" value="32.8%" trend="+4.1%" foot="Leads to customers" />
        <StatCard icon={Clock} tone="amber" label="Avg. deal cycle" value="24 days" trend="-2.3%" foot="Faster than last month" />
        <StatCard icon={Users} tone="green" label="New customers" value="148" trend="+12" foot="This quarter" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card>
          <CardHead title="Revenue trend" subtitle="Growth over the past 12 months" right={<Tag tone="green">+18.2% YoY</Tag>} />
          <div className="px-3.5 pt-3.5">
            <LineChart series={[{ data: db.revenue, color: '#c6ff00', area: true }, { data: db.revenuePrev, color: '#7fd1ff' }]} labels={MONTHS} height={240} />
          </div>
          <ChartLegend items={[{ label: 'This year', color: '#c6ff00' }, { label: 'Last year', color: '#7fd1ff' }]} />
        </Card>
        <Card>
          <CardHead title="Pipeline health" subtitle="Deals by stage" />
          <div className="flex flex-col gap-4 p-5">
            {STAGES.map((stage, i) => (
              <div key={stage}>
                <div className="mb-2 flex items-center">
                  <Tag tone={['blue', 'amber', 'volt', 'green'][i]}>{stage}</Tag>
                  <span className="ml-auto text-[11px] text-muted">{count(stage)} deals</span>
                </div>
                <Progress value={count(stage) / Math.max(db.leads.length, 1) * 100} tone={i === 1 ? 'blue' : 'volt'} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHead title="Top performers" subtitle="By revenue closed this month" />
          <div>
            {PERFORMERS.map((p, i) => (
              <div key={p.name} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-gradient-to-br from-volt to-volt-lo text-[11px] font-bold text-[#0a0d06]">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-semibold">{p.name}</div>
                  <div className="mt-1.5 w-[120px]"><Progress value={p.pct} /></div>
                </div>
                <span className="text-[12.5px] font-bold text-volt">{p.revenue}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="overflow-hidden">
          <CardHead title="Activity" subtitle="What's happening now" />
          <div>
            {db.notifications.map(n => (
              <div key={n.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-panel3 text-volt"><Award size={15} /></span>
                <div className="min-w-0">
                  <div className="truncate text-[12.5px] font-semibold">{n.text}</div>
                  <div className="text-[10.5px] text-muted">{n.time}</div>
                </div>
                <TrendingUp size={14} className="ml-auto text-good" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
