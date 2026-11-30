import { useState } from 'react'
import { Award, Clock, Download, Plus, Sparkles, Target, Trash2, TrendingUp } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Amount, Button, PageHead, StatCard, Tag, statusTone } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'
import { downloadCSV, money, STAGES } from '../lib/utils'
import type { Stage } from '../types'

export function Leads() {
  const { db, moveLead, removeLead } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState<CreateKind | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<Stage | null>(null)

  const total = db.leads.reduce((s, l) => s + l.value, 0)
  const won = db.leads.filter(l => l.stage === 'Won').reduce((s, l) => s + l.value, 0)

  const drop = (stage: Stage) => {
    if (dragging) {
      const lead = db.leads.find(l => l.id === dragging)
      if (lead && lead.stage !== stage) { moveLead(dragging, stage); notify(`Deal moved to ${stage}`, 'good') }
    }
    setDragging(null); setOver(null)
  }

  return (
    <div className="animate-rise">
      <PageHead
        title="Leads"
        subtitle={`${db.leads.length} deals · ${money(total)} in pipeline`}
        actions={<>
          <Button size="sm" onClick={() => {
            downloadCSV('weavrcrm-deals.csv', [
              ['Company', 'Contact', 'Stage', 'Value', 'Owner'],
              ...db.leads.map(l => [l.company, l.name, l.stage, l.value, l.owner]),
            ])
            notify('Pipeline exported', 'good')
          }}><Download size={14} /> Export</Button>
          <Button variant="accent" size="sm" onClick={() => setAdding('deal')}><Plus size={14} /> New deal</Button>
        </>}
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Target} label="Total pipeline" value={money(total)} trend="+12.4%" foot="All open deals" />
        <StatCard icon={Award} tone="green" label="Won this period" value={money(won)} trend="+8.1%" foot={`${db.leads.filter(l => l.stage === 'Won').length} deals`} />
        <StatCard icon={TrendingUp} tone="blue" label="Avg. deal size" value={money(total / Math.max(db.leads.length, 1))} trend="+5.2%" foot="Per opportunity" />
        <StatCard icon={Clock} tone="amber" label="Open deals" value={String(db.leads.filter(l => l.stage !== 'Won').length)} foot="In progress" />
      </div>

      <div className="flex gap-3.5 overflow-x-auto pb-2">
        {STAGES.map(stage => {
          const deals = db.leads.filter(l => l.stage === stage)
          const sum = deals.reduce((s, l) => s + l.value, 0)
          return (
            <section
              key={stage}
              onDragOver={e => { e.preventDefault(); setOver(stage) }}
              onDragLeave={() => setOver(prev => prev === stage ? null : prev)}
              onDrop={() => drop(stage)}
              className={`min-h-[220px] w-[260px] flex-none rounded-[14px] border bg-panel transition-colors ${over === stage ? 'border-volt bg-volt/[0.06]' : 'border-line'}`}
            >
              <div className="flex items-center gap-2 border-b border-line px-3.5 py-3">
                <h4 className="text-xs font-semibold">{stage}</h4>
                <span className="ml-auto rounded-full bg-panel3 px-2 py-0.5 text-[10px] text-muted">{deals.length} · {money(sum)}</span>
              </div>
              <div className="flex flex-col gap-2.5 p-2.5">
                {deals.map(l => (
                  <article
                    key={l.id}
                    draggable
                    onDragStart={() => setDragging(l.id)}
                    onDragEnd={() => { setDragging(null); setOver(null) }}
                    className={`cursor-grab rounded-[10px] border border-line bg-panel2 p-3 transition-transform hover:-translate-y-0.5 hover:border-line-strong active:cursor-grabbing ${dragging === l.id ? 'opacity-40' : ''}`}
                  >
                    <div className="flex items-center">
                      <Tag tone={statusTone(stage)}>{stage}</Tag>
                      <span className="ml-auto text-[10px] text-muted">{l.owner}</span>
                    </div>
                    <div className="mt-2.5 text-[12.5px] font-semibold">{l.company}</div>
                    <div className="text-[10.5px] text-muted">{l.name}</div>
                    <div className="mt-2.5"><Amount value={l.value} /></div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="flex items-center gap-1 text-[10px] text-muted"><Clock size={11} /> Updated today</span>
                      <button className="text-muted hover:text-bad" onClick={() => { removeLead(l.id); notify('Deal removed') }} aria-label="Delete deal"><Trash2 size={12} /></button>
                    </div>
                  </article>
                ))}
                {!deals.length && <div className="px-3 py-8 text-center text-[11px] text-muted">Drop deals here</div>}
              </div>
            </section>
          )
        })}
      </div>

      <p className="mt-3 flex items-center gap-2 text-[11px] text-muted"><Sparkles size={12} /> Tip: drag deals between columns to update their stage.</p>

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
