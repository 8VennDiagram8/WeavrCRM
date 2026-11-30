import { Clock, DollarSign, Download, Target, TrendingUp, Users } from 'lucide-react'
import { useStore } from '../data/store'
import { ChartLegend, LineChart } from '../components/charts'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, PageHead, StatCard, Tag } from '../components/ui'
import { money } from '../lib/utils'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const SEGMENTS = [['Enterprise', 92], ['Mid-market', 74], ['Small business', 58], ['Startup', 41], ['Non-profit', 28]] as const
const TEAM = [
  { name: 'Alex Kimani', leads: 82, won: 27, revenue: '$128,400', rate: '32.9%' },
  { name: 'Grace Wambui', leads: 64, won: 19, revenue: '$86,200', rate: '29.7%' },
  { name: 'James Mwangi', leads: 51, won: 14, revenue: '$64,800', rate: '27.5%' },
  { name: 'Emily Chen', leads: 43, won: 11, revenue: '$42,100', rate: '25.6%' },
]

export function Reports() {
  const { db } = useStore()
  const { notify } = useToast()

  return (
    <div className="animate-rise">
      <PageHead
        title="Reports"
        subtitle="Insights to help you make better decisions"
        actions={<Button size="sm" onClick={() => notify('Report exported successfully', 'good')}><Download size={14} /> Export report</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Revenue" value="$1.24M" trend="+18.2%" foot="Year to date" />
        <StatCard icon={Target} tone="blue" label="Win rate" value="32.8%" trend="+4.1%" foot="Leads to won" />
        <StatCard icon={Users} tone="green" label="New leads" value="486" trend="+36" foot="This quarter" />
        <StatCard icon={Clock} tone="amber" label="Avg. response" value="1.8h" trend="-0.4h" foot="Faster replies" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card>
          <CardHead title="Sales performance" subtitle="Closed revenue by month" right={<Tag>2026</Tag>} />
          <div className="px-3.5 pt-3.5"><LineChart series={[{ data: db.revenue, color: '#c6ff00', area: true }]} labels={MONTHS} height={240} /></div>
          <ChartLegend items={[{ label: 'Revenue ($k)', color: '#c6ff00' }]} />
        </Card>
        <Card>
          <CardHead title="Deals by segment" subtitle="Share of total revenue" />
          <div className="p-5">
            {SEGMENTS.map(([label, pct]) => (
              <div key={label} className="grid grid-cols-[100px_1fr_38px] items-center gap-3 py-2">
                <span className="text-[11.5px] text-ink2">{label}</span>
                <div className="h-2 overflow-hidden rounded-full bg-panel3"><div className="h-full rounded-full bg-gradient-to-r from-volt-lo to-volt-hi" style={{ width: `${pct}%` }} /></div>
                <span className="text-right text-[11px] text-muted">{pct}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-4 overflow-hidden">
        <CardHead title="Detailed breakdown" subtitle="Performance by team member" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                {['Team member', 'Leads', 'Deals won', 'Revenue', 'Win rate', 'Trend'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {TEAM.map((m, i) => (
                <tr key={m.name} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={m.name} size={28} /><span className="text-[12.5px] font-semibold">{m.name}</span></div></td>
                  <td className="px-5 py-3 text-[12.5px]">{m.leads}</td>
                  <td className="px-5 py-3 text-[12.5px]">{m.won}</td>
                  <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{m.revenue}</td>
                  <td className="px-5 py-3 text-[12.5px]">{m.rate}</td>
                  <td className="px-5 py-3"><Tag tone="green" className="[&::before]:hidden"><TrendingUp size={12} /> +{8 - i * 2}%</Tag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-3 text-[11px] text-muted">All figures are sample data. Total pipeline: <span className="font-semibold text-volt">{money(db.leads.reduce((s, l) => s + l.value, 0))}</span>.</p>
    </div>
  )
}
