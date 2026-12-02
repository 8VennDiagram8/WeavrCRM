import { useState, type FormEvent } from 'react'
import { Award, Clock, Download, FileText, Inbox, Plus, Sparkles, Target, Trash2, TrendingUp } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Amount, Button, Card, CardHead, Empty, Field, Modal, PageHead, StatCard, Tag, statusTone } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'
import { cx, downloadCSV, money, STAGES, todayISO } from '../lib/utils'
import type { QuoteStatus, RequestStatus, Stage } from '../types'

type Tab = 'pipeline' | 'requests' | 'quotes'

export function Leads() {
  const { db, moveLead, removeLead, addRequest, setRequestStatus, removeRequest, addQuote, setQuoteStatus, removeQuote } = useStore()
  const { notify } = useToast()
  const [tab, setTab] = useState<Tab>('pipeline')
  const [adding, setAdding] = useState<CreateKind | null>(null)
  const [modal, setModal] = useState<Exclude<Tab, 'pipeline'> | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [over, setOver] = useState<Stage | null>(null)
  const [request, setRequest] = useState({ name: '', contact: '', status: 'New' as RequestStatus, source: '', date: todayISO() })
  const [quote, setQuote] = useState({ name: '', contact: '', status: 'Draft' as QuoteStatus, value: '', date: todayISO() })

  const total = db.leads.reduce((s, l) => s + l.value, 0)
  const won = db.leads.filter(l => l.stage === 'Won').reduce((s, l) => s + l.value, 0)

  const drop = (stage: Stage) => {
    if (dragging) {
      const lead = db.leads.find(l => l.id === dragging)
      if (lead && lead.stage !== stage) { moveLead(dragging, stage); notify(`Deal moved to ${stage}`, 'good') }
    }
    setDragging(null); setOver(null)
  }

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (modal === 'requests') {
      if (!request.name.trim()) return
      addRequest(request)
      notify('Request added', 'good')
      setRequest({ name: '', contact: '', status: 'New', source: '', date: todayISO() })
    } else if (modal === 'quotes') {
      if (!quote.name.trim()) return
      addQuote({ ...quote, value: Number(quote.value) || 0 })
      notify('Quote created', 'good')
      setQuote({ name: '', contact: '', status: 'Draft', value: '', date: todayISO() })
    }
    setModal(null)
  }

  const tabs = [
    { id: 'pipeline', label: 'Pipeline', icon: Target },
    { id: 'requests', label: 'Requests', icon: Inbox },
    { id: 'quotes', label: 'Quotes', icon: FileText },
  ] as const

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

      {tab === 'pipeline' && (
        <div className="animate-rise">
          <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Target} label="Total pipeline" value={money(total)} foot="All open deals" />
            <StatCard icon={Award} tone="green" label="Won this period" value={money(won)} foot={`${db.leads.filter(l => l.stage === 'Won').length} deals`} />
            <StatCard icon={TrendingUp} tone="blue" label="Avg. deal size" value={money(total / Math.max(db.leads.length, 1))} foot="Per opportunity" />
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
                        <div className="flex items-center"><Tag tone={statusTone(stage)}>{stage}</Tag><span className="ml-auto text-[10px] text-muted">{l.owner}</span></div>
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
        </div>
      )}

      {tab === 'requests' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Requests" subtitle="Incoming lead requests" right={<Button variant="accent" size="sm" onClick={() => setModal('requests')}><Plus size={14} /> Add request</Button>} />
          {db.requests.length ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                    {['Name', 'Contact', 'Status', 'Source', 'Date', 'Actions'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {db.requests.map(r => (
                    <tr key={r.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                      <td className="px-5 py-3 text-[12.5px] font-semibold">{r.name}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{r.contact || '—'}</td>
                      <td className="px-5 py-3">
                        <select className="input h-8 w-auto py-0 text-[11px]" value={r.status} onChange={e => { setRequestStatus(r.id, e.target.value as RequestStatus); notify('Status updated', 'good') }} aria-label="Request status">
                          <option>New</option><option>Contacted</option><option>Converted</option><option>Closed</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-[12.5px]">{r.source || '—'}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{r.date || '—'}</td>
                      <td className="px-5 py-3"><button className="text-muted hover:text-bad" onClick={() => { removeRequest(r.id); notify('Request removed') }} aria-label="Delete request"><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty>No requests yet.</Empty>}
        </Card>
      )}

      {tab === 'quotes' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Quotes" subtitle="Prepared quotes and their values" right={<Button variant="accent" size="sm" onClick={() => setModal('quotes')}><Plus size={14} /> New quote</Button>} />
          {db.quotes.length ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                    {['Name', 'Contact', 'Status', 'Value (USD)', 'Date', 'Actions'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {db.quotes.map(q => (
                    <tr key={q.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                      <td className="px-5 py-3 text-[12.5px] font-semibold">{q.name}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{q.contact || '—'}</td>
                      <td className="px-5 py-3">
                        <select className="input h-8 w-auto py-0 text-[11px]" value={q.status} onChange={e => { setQuoteStatus(q.id, e.target.value as QuoteStatus); notify('Status updated', 'good') }} aria-label="Quote status">
                          <option>Draft</option><option>Sent</option><option>Accepted</option><option>Rejected</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{money(q.value)}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{q.date || '—'}</td>
                      <td className="px-5 py-3"><button className="text-muted hover:text-bad" onClick={() => { removeQuote(q.id); notify('Quote removed') }} aria-label="Delete quote"><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty>No quotes yet.</Empty>}
        </Card>
      )}

      {modal && (
        <Modal
          title={modal === 'requests' ? 'Add request' : 'New quote'}
          onClose={() => setModal(null)}
          footer={<><Button onClick={() => setModal(null)}>Cancel</Button><Button variant="accent" type="submit" form="leads-form">Create</Button></>}
        >
          <form id="leads-form" onSubmit={save}>
            {modal === 'requests' ? <>
              <Field label="Name"><input className="input" autoFocus required value={request.name} onChange={e => setRequest({ ...request, name: e.target.value })} /></Field>
              <Field label="Contact"><input className="input" value={request.contact} onChange={e => setRequest({ ...request, contact: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Status"><select className="input" value={request.status} onChange={e => setRequest({ ...request, status: e.target.value as RequestStatus })}><option>New</option><option>Contacted</option><option>Converted</option><option>Closed</option></select></Field>
                <Field label="Source"><input className="input" value={request.source} onChange={e => setRequest({ ...request, source: e.target.value })} /></Field>
              </div>
              <Field label="Date"><input className="input" type="date" value={request.date} onChange={e => setRequest({ ...request, date: e.target.value })} /></Field>
            </> : <>
              <Field label="Name"><input className="input" autoFocus required value={quote.name} onChange={e => setQuote({ ...quote, name: e.target.value })} /></Field>
              <Field label="Contact"><input className="input" value={quote.contact} onChange={e => setQuote({ ...quote, contact: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Status"><select className="input" value={quote.status} onChange={e => setQuote({ ...quote, status: e.target.value as QuoteStatus })}><option>Draft</option><option>Sent</option><option>Accepted</option><option>Rejected</option></select></Field>
                <Field label="Value (USD)"><input className="input" type="number" min="0" value={quote.value} onChange={e => setQuote({ ...quote, value: e.target.value })} /></Field>
              </div>
              <Field label="Date"><input className="input" type="date" value={quote.date} onChange={e => setQuote({ ...quote, date: e.target.value })} /></Field>
            </>}
          </form>
        </Modal>
      )}

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
