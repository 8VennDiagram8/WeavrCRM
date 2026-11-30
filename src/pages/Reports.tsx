import { Award, DollarSign, Download, Target, TrendingUp } from 'lucide-react'
import { PipelineBars } from '../components/PipelineBars'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, PageHead, StatCard, Tag } from '../components/ui'
import { useStore } from '../data/store'
import { downloadCSV, money, STAGES } from '../lib/utils'

export function Reports() {
  const { db } = useStore()
  const { notify } = useToast()
  const pipeline = db.leads.reduce((s, l) => s + l.value, 0)
  const won = db.leads.filter(l => l.stage === 'Won')
  const wonValue = won.reduce((s, l) => s + l.value, 0)
  const winRate = db.leads.length ? Math.round(won.length / db.leads.length * 100) : 0

  const owners = Object.values(db.leads.reduce<Record<string, { name: string; leads: number; won: number; value: number }>>((acc, lead) => {
    const owner = lead.owner || 'Unassigned'
    acc[owner] ??= { name: owner, leads: 0, won: 0, value: 0 }
    acc[owner].leads += 1
    acc[owner].value += lead.value
    if (lead.stage === 'Won') acc[owner].won += 1
    return acc
  }, {})).sort((a, b) => b.value - a.value)

  const maxStage = Math.max(...STAGES.map(s => db.leads.filter(l => l.stage === s).length), 1)

  return (
    <div className="animate-rise">
      <PageHead
        title="Reports"
        subtitle="Insights from your workspace data"
        actions={<Button size="sm" onClick={() => {
          downloadCSV('weavrcrm-report.csv', [
            ['Owner', 'Deals', 'Won', 'Value', 'Win rate'],
            ...owners.map(o => [o.name, o.leads, o.won, o.value, `${Math.round(o.won / o.leads * 100)}%`]),
          ])
          notify('Report exported', 'good')
        }}><Download size={14} /> Export report</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={DollarSign} label="Pipeline value" value={money(pipeline)} foot="All opportunities" />
        <StatCard icon={Award} tone="green" label="Won value" value={money(wonValue)} foot="Closed deals" />
        <StatCard icon={Target} tone="blue" label="Win rate" value={`${winRate}%`} foot="Won ÷ total deals" />
        <StatCard icon={TrendingUp} tone="amber" label="Deals won" value={String(won.length)} foot="This workspace" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card>
          <CardHead title="Pipeline by stage" subtitle="Value of open and closed opportunities" />
          <PipelineBars />
        </Card>
        <Card>
          <CardHead title="Deal distribution" subtitle="Number of deals per stage" />
          <div className="flex flex-col gap-4 p-5">
            {STAGES.map((stage, i) => {
              const count = db.leads.filter(l => l.stage === stage).length
              return (
                <div key={stage} className="grid grid-cols-[90px_1fr_30px] items-center gap-3">
                  <Tag tone={['blue', 'amber', 'volt', 'green'][i]}>{stage}</Tag>
                  <div className="h-2 overflow-hidden rounded-full bg-panel3"><div className="h-full rounded-full bg-gradient-to-r from-volt-lo to-volt-hi" style={{ width: `${count / maxStage * 100}%` }} /></div>
                  <span className="text-right text-[11px] text-muted">{count}</span>
                </div>
              )
            })}
            {!db.leads.length && <Empty>No deals to report on yet.</Empty>}
          </div>
        </Card>
      </div>

      <Card className="mt-4 overflow-hidden">
        <CardHead title="Performance by owner" subtitle="Generated from your deals" />
        {owners.length ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                  {['Owner', 'Deals', 'Won', 'Value', 'Win rate'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {owners.map(o => (
                  <tr key={o.name} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                    <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={o.name} size={28} /><span className="text-[12.5px] font-semibold">{o.name}</span></div></td>
                    <td className="px-5 py-3 text-[12.5px]">{o.leads}</td>
                    <td className="px-5 py-3 text-[12.5px]">{o.won}</td>
                    <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{money(o.value)}</td>
                    <td className="px-5 py-3 text-[12.5px]">{Math.round(o.won / o.leads * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>No performance data yet.</Empty>}
      </Card>
    </div>
  )
}
