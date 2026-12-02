import { useState } from 'react'
import { Award, ChartNoAxesColumnIncreasing, Clock, DollarSign, Download, FileDown, Target, TrendingUp, Users, Wallet, type LucideIcon } from 'lucide-react'
import { PipelineBars } from '../components/PipelineBars'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, PageHead, Progress, StatCard, Tag } from '../components/ui'
import { useStore } from '../data/store'
import { cx, downloadCSV, money, PROCESS_JOBS, STAGES } from '../lib/utils'
import { downloadReportPDF } from '../lib/pdf'

type Tab = 'overview' | 'time' | 'financial' | 'rep-performance' | 'subs' | 'forecast' | 'invoicing' | 'job-timers'

const formatDuration = (ms: number) => {
  const total = Math.round(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return h ? `${h}h ${m}m ${s}s` : m ? `${m}m ${s}s` : `${s}s`
}

export function Reports() {
  const { db } = useStore()
  const { notify } = useToast()
  const [tab, setTab] = useState<Tab>('overview')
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

  const completed = db.processLogs.filter(l => l.endedAt && l.durationMs != null)
  const stats = PROCESS_JOBS.map(job => {
    const logs = completed.filter(l => l.job === job)
    const total = logs.reduce((s, l) => s + (l.durationMs || 0), 0)
    return { job, count: logs.length, total, average: logs.length ? Math.round(total / logs.length) : 0, last: logs.length ? new Date(logs[logs.length - 1].startedAt) : null }
  })
  const maxTotal = Math.max(...stats.map(s => s.total), 1)
  const grandTotal = stats.reduce((s, x) => s + x.total, 0)

  const budgetTotal = db.budgets.reduce((s, b) => s + b.total, 0)
  const budgetSpent = db.budgets.reduce((s, b) => s + b.spent, 0)
  const quotesValue = db.quotes.reduce((s, q) => s + q.value, 0)
  const appointmentsValue = db.appointments.reduce((s, a) => s + a.value, 0)

  const hasReportContent = tab === 'overview' || tab === 'time' || tab === 'financial'

  const pdfTitle = tab === 'overview' ? 'Overview Report' : tab === 'time' ? 'Time & Goals Report' : 'Financial Report'
  const pdfLines = tab === 'overview' ? [
    `Generated: ${new Date().toLocaleString()}`,
    `Pipeline value: ${money(pipeline)}`,
    `Won value: ${money(wonValue)}`,
    `Win rate: ${winRate}%`,
    `Deals won: ${won.length}`,
    '',
    'Performance by owner:',
    ...owners.map(o => `${o.name} — deals: ${o.leads}, won: ${o.won}, value: ${money(o.value)}, win rate: ${Math.round(o.won / o.leads * 100)}%`),
  ] : tab === 'time' ? [
    `Generated: ${new Date().toLocaleString()}`,
    `Total time logged: ${formatDuration(grandTotal)}`,
    `Completed runs: ${completed.length}`,
    `Job types tracked: ${PROCESS_JOBS.length}`,
    '',
    'Process details:',
    ...stats.map(s => `${s.job} — runs: ${s.count}, total: ${formatDuration(s.total)}, average: ${formatDuration(s.average)}`),
  ] : [
    `Generated: ${new Date().toLocaleString()}`,
    `Pipeline value: ${money(pipeline)}`,
    `Won value: ${money(wonValue)}`,
    `Quote value: ${money(quotesValue)}`,
    `Appointment value: ${money(appointmentsValue)}`,
    `Budget total: ${money(budgetTotal)}`,
    `Budget spent: ${money(budgetSpent)}`,
    `Budget remaining: ${money(budgetTotal - budgetSpent)}`,
    '',
    'Budgets:',
    ...db.budgets.map(b => `${b.name} — spent ${money(b.spent)} of ${money(b.total)} (${money(b.total - b.spent)} remaining)`),
    '',
    'Quotes:',
    ...db.quotes.map(q => `${q.name} — ${q.status}, ${money(q.value)}, ${q.date}`),
  ]

  const downloadPdf = () => {
    downloadReportPDF(`weavrcrm-${tab}-report.pdf`, pdfTitle, pdfLines)
    notify('PDF downloaded', 'good')
  }

  const exportCsv = () => {
    if (tab === 'overview') {
      downloadCSV('weavrcrm-report.csv', [
        ['Owner', 'Deals', 'Won', 'Value', 'Win rate'],
        ...owners.map(o => [o.name, o.leads, o.won, o.value, `${Math.round(o.won / o.leads * 100)}%`]),
      ])
    } else if (tab === 'time') {
      downloadCSV('weavrcrm-process.csv', [
        ['Job', 'Runs', 'Total duration', 'Average duration'],
        ...stats.map(s => [s.job, s.count, formatDuration(s.total), formatDuration(s.average)]),
      ])
    } else {
      downloadCSV('weavrcrm-financial.csv', [
        ['Category', 'Name', 'Amount', 'Status'],
        ...db.budgets.map(b => ['Budget', b.name, b.total - b.spent, 'Remaining']),
        ...db.quotes.map(q => ['Quote', q.name, q.value, q.status]),
        ...db.appointments.map(a => ['Appointment', a.title, a.value, a.status]),
      ])
    }
    notify('CSV exported', 'good')
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ChartNoAxesColumnIncreasing },
    { id: 'time', label: 'Time & Goals', icon: Clock },
    { id: 'financial', label: 'Financial', icon: Wallet },
    { id: 'rep-performance', label: 'Rep Performance', icon: Award },
    { id: 'subs', label: 'Subs', icon: Users },
    { id: 'forecast', label: 'Forecast', icon: TrendingUp },
    { id: 'invoicing', label: 'Invoicing', icon: DollarSign },
    { id: 'job-timers', label: 'Job Timers', icon: Clock },
  ] as const

  return (
    <div className="animate-rise">
      <PageHead
        title="Reports"
        subtitle="Insights from your workspace data"
        actions={hasReportContent ? (<>
          <Button size="sm" onClick={exportCsv}><Download size={14} /> Export CSV</Button>
          <Button variant="accent" size="sm" onClick={downloadPdf}><FileDown size={14} /> Download PDF</Button>
        </>) : undefined}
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

      {tab === 'overview' && (
        <div className="animate-rise">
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
      )}

      {tab === 'time' && (
        <div className="animate-rise">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Clock} label="Total time logged" value={formatDuration(grandTotal)} foot="Across all jobs" />
            <StatCard icon={Award} tone="green" label="Jobs completed" value={String(completed.length)} foot="Timer runs finished" />
            <StatCard icon={Target} tone="blue" label="Avg. per job" value={completed.length ? formatDuration(Math.round(grandTotal / completed.length)) : '0s'} foot="Mean duration" />
            <StatCard icon={TrendingUp} tone="amber" label="Job types" value={String(PROCESS_JOBS.length)} foot="Tracked processes" />
          </div>

          <Card className="mt-4">
            <CardHead title="Time by process" subtitle="Total logged duration per detailing job" />
            {completed.length ? (
              <div className="p-5">
                {stats.map(s => (
                  <div key={s.job} className="grid grid-cols-[150px_1fr_130px] items-center gap-3 py-2">
                    <span className="truncate text-[11.5px] text-ink2">{s.job}</span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-panel3"><div className="h-full rounded-full bg-gradient-to-r from-volt-lo to-volt-hi" style={{ width: `${s.total / maxTotal * 100}%` }} /></div>
                    <span className="text-right text-[11px] font-semibold text-volt">{formatDuration(s.total)}</span>
                  </div>
                ))}
              </div>
            ) : <Empty>No process data yet. Start a timer in Settings → Operations.</Empty>}
          </Card>

          <Card className="mt-4 overflow-hidden">
            <CardHead title="Process details" subtitle="Runs, totals and averages" />
            {completed.length ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                      {['Job', 'Runs', 'Total', 'Average', 'Last run'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map(s => (
                      <tr key={s.job} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                        <td className="px-5 py-3 text-[12.5px] font-semibold">{s.job}</td>
                        <td className="px-5 py-3 text-[12.5px]">{s.count}</td>
                        <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{formatDuration(s.total)}</td>
                        <td className="px-5 py-3 text-[12.5px]">{formatDuration(s.average)}</td>
                        <td className="px-5 py-3 text-[12px] text-muted">{s.last ? s.last.toLocaleString() : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <Empty>No runs recorded yet.</Empty>}
          </Card>
        </div>
      )}

      {tab === 'financial' && (
        <div className="animate-rise">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={DollarSign} label="Pipeline value" value={money(pipeline)} foot="All opportunities" />
            <StatCard icon={Award} tone="green" label="Won value" value={money(wonValue)} foot="Closed deals" />
            <StatCard icon={Wallet} tone="blue" label="Quote value" value={money(quotesValue)} foot={`${db.quotes.length} quotes`} />
            <StatCard icon={TrendingUp} tone="amber" label="Appointment value" value={money(appointmentsValue)} foot="Scheduled work" />
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
            <Card>
              <CardHead title="Budget overview" subtitle="Allocated vs. spent" right={<Tag tone={budgetSpent > budgetTotal ? 'red' : 'green'}>{money(budgetTotal - budgetSpent)} remaining</Tag>} />
              <div className="p-5">
                {db.budgets.length ? db.budgets.map(b => {
                  const pct = Math.min(Math.round(b.spent / Math.max(b.total, 1) * 100), 100)
                  return (
                    <div key={b.id} className="mb-4 last:mb-0">
                      <div className="mb-2 flex items-center text-[12px]"><span className="font-semibold">{b.name}</span><span className="ml-auto text-muted">{money(b.spent)} / {money(b.total)}</span></div>
                      <Progress value={pct} />
                    </div>
                  )
                }) : <Empty>No budgets yet.</Empty>}
              </div>
            </Card>
            <Card>
              <CardHead title="Financial summary" subtitle="Where the money stands" />
              <div className="p-5">
                {[
                  ['Total allocated', money(budgetTotal)],
                  ['Total spent', money(budgetSpent)],
                  ['Remaining', money(budgetTotal - budgetSpent)],
                  ['Quote value', money(quotesValue)],
                  ['Appointment value', money(appointmentsValue)],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center border-b border-line py-2.5 last:border-0 text-[12px]">
                    <span className="text-muted">{label}</span><span className="ml-auto font-bold text-volt">{value}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="mt-4 overflow-hidden">
            <CardHead title="Financial records" subtitle="Quotes and appointments with value" />
            {db.quotes.length || db.appointments.length ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                      {['Type', 'Name', 'Date', 'Value (USD)', 'Status'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {db.quotes.map(q => (
                      <tr key={q.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                        <td className="px-5 py-3 text-[12px] text-muted">Quote</td>
                        <td className="px-5 py-3 text-[12.5px] font-semibold">{q.name}</td>
                        <td className="px-5 py-3 text-[12px] text-muted">{q.date || '—'}</td>
                        <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{money(q.value)}</td>
                        <td className="px-5 py-3"><Tag tone={q.status === 'Accepted' ? 'green' : q.status === 'Rejected' ? 'red' : 'amber'}>{q.status}</Tag></td>
                      </tr>
                    ))}
                    {db.appointments.map(a => (
                      <tr key={a.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                        <td className="px-5 py-3 text-[12px] text-muted">Appointment</td>
                        <td className="px-5 py-3 text-[12.5px] font-semibold">{a.title}</td>
                        <td className="px-5 py-3 text-[12px] text-muted">{a.date}</td>
                        <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{money(a.value)}</td>
                        <td className="px-5 py-3"><Tag tone={a.status === 'Completed' ? 'green' : 'blue'}>{a.status}</Tag></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <Empty>No financial records yet.</Empty>}
          </Card>
        </div>
      )}

      {tab === 'rep-performance' && <ComingSoon icon={Award} title="Rep Performance" />}
      {tab === 'subs' && <ComingSoon icon={Users} title="Subs" />}
      {tab === 'forecast' && <ComingSoon icon={TrendingUp} title="Forecast" />}
      {tab === 'invoicing' && <ComingSoon icon={DollarSign} title="Invoicing" />}
      {tab === 'job-timers' && <ComingSoon icon={Clock} title="Job Timers" />}
    </div>
  )
}

function ComingSoon({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <Card className="animate-rise">
      <div className="grid min-h-[360px] place-items-center p-6">
        <div className="flex max-w-md flex-col items-center gap-3 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-[12px] border border-line bg-volt/10 text-volt">
            <Icon size={20} />
          </span>
          <h3 className="text-[16px] font-bold">{title}</h3>
          <p className="text-[12.5px] leading-relaxed text-muted">The {title.toLowerCase()} report content will be available soon.</p>
        </div>
      </div>
    </Card>
  )
}
