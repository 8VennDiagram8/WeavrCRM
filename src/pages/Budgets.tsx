import { DollarSign, TrendingUp, Wallet } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, PageHead, Progress, StatCard } from '../components/ui'
import { money } from '../lib/utils'

export function Budgets() {
  const { db } = useStore()
  const { notify } = useToast()
  const spent = db.budgets.reduce((s, b) => s + b.spent, 0)
  const total = db.budgets.reduce((s, b) => s + b.total, 0)
  const pct = Math.round(spent / Math.max(total, 1) * 100)

  return (
    <div className="animate-rise">
      <PageHead
        title="Budgets"
        subtitle="Monitor spending across departments"
        actions={<Button variant="accent" size="sm" onClick={() => notify('Budget editor coming soon!')}>+ New budget</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={Wallet} label="Total budget" value={money(total)} foot={`${db.budgets.length} departments`} />
        <StatCard icon={DollarSign} tone="blue" label="Total spent" value={money(spent)} trend={`${pct}%`} foot="Of allocated budget" />
        <StatCard icon={TrendingUp} tone="green" label="Remaining" value={money(total - spent)} foot="Available to spend" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card className="overflow-hidden">
          <CardHead title="Department budgets" subtitle="Spending vs. allocation" />
          <div>
            {db.budgets.map(b => {
              const used = Math.min(Math.round(b.spent / Math.max(b.total, 1) * 100), 100)
              return (
                <div key={b.id} className="border-b border-line px-5 py-4 last:border-0">
                  <div className="mb-2.5 flex items-center">
                    <span className="text-[12.5px] font-semibold">{b.name}</span>
                    <span className="ml-auto text-xs text-ink2">{money(b.spent)} <span className="text-muted">/ {money(b.total)}</span></span>
                  </div>
                  <Progress value={used} />
                  <div className="mt-2 flex justify-between text-[10.5px] text-muted"><span>{used}% used</span><span>{money(b.total - b.spent)} remaining</span></div>
                </div>
              )
            })}
          </div>
        </Card>

        <Card>
          <CardHead title="Spending overview" subtitle="Q4 2026 allocation" />
          <div className="p-5 text-center">
            <div className="relative mx-auto h-[180px] w-[180px]">
              <div className="h-full w-full rounded-full" style={{ background: `conic-gradient(var(--accent) ${pct * 3.6}deg, var(--panel-3) 0)` }} />
              <div className="absolute inset-[18px] grid place-content-center rounded-full bg-panel">
                <span className="text-[28px] font-extrabold leading-none">{pct}%</span>
                <span className="mt-1 text-[11px] text-muted">of budget used</span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2.5 text-left">
              <div className="flex items-center text-xs"><span className="mr-2.5 h-2.5 w-2.5 rounded-[3px] bg-volt" /><span className="text-muted">Spent</span><span className="ml-auto font-semibold">{money(spent)}</span></div>
              <div className="flex items-center text-xs"><span className="mr-2.5 h-2.5 w-2.5 rounded-[3px] bg-panel3" /><span className="text-muted">Remaining</span><span className="ml-auto font-semibold">{money(total - spent)}</span></div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
