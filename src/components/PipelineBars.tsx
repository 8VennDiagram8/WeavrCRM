import { useStore } from '../data/store'
import { money, STAGES } from '../lib/utils'
import { Empty, Progress, Tag, statusTone } from './ui'

export function PipelineBars() {
  const { db } = useStore()
  const rows = STAGES.map(stage => {
    const deals = db.leads.filter(l => l.stage === stage)
    return { stage, count: deals.length, value: deals.reduce((sum, l) => sum + l.value, 0) }
  })
  const max = Math.max(...rows.map(r => r.value), 1)

  if (!db.leads.length) return <Empty>No pipeline data yet. Add a deal to see it here.</Empty>

  return (
    <div className="flex flex-col gap-4 p-5">
      {rows.map(r => (
        <div key={r.stage}>
          <div className="mb-2 flex items-center gap-2">
            <Tag tone={statusTone(r.stage)}>{r.stage}</Tag>
            <span className="ml-auto text-[11px] text-muted">{r.count} {r.count === 1 ? 'deal' : 'deals'} · {money(r.value)}</span>
          </div>
          <Progress value={r.value / max * 100} />
        </div>
      ))}
    </div>
  )
}
