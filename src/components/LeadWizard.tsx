import { useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../data/store'
import { cx, money, todayISO } from '../lib/utils'
import { useToast } from './Toast'
import { Button, Field, Modal } from './ui'
import type { QuoteStatus, RequestStatus, Stage } from '../types'

const STEPS = [
  'Who is this lead for?',
  'What did the customer request?',
  'Build the quote',
  'What happened with the quote?',
]

const nowLocal = () => {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function LeadWizard({ onClose }: { onClose: () => void }) {
  const { db, addLead, addRequest, addQuote } = useStore()
  const { notify } = useToast()
  const [step, setStep] = useState(0)
  const [leadName, setLeadName] = useState('')
  const [contact, setContact] = useState('')
  const [owner, setOwner] = useState('')
  const [source, setSource] = useState('')
  const [details, setDetails] = useState('')
  const [location, setLocation] = useState('')
  const [items, setItems] = useState<{ service: string; price: string }[]>([{ service: '', price: '' }])
  const [outcome, setOutcome] = useState<'accepted' | 'awaiting' | 'declined'>('awaiting')
  const [dateTime, setDateTime] = useState(nowLocal)

  const total = items.reduce((s, item) => s + (Number(item.price) || 0), 0)

  const finish = () => {
    if (!leadName.trim()) return
    const stage: Stage = outcome === 'accepted' ? 'Won' : outcome === 'awaiting' ? 'Proposal' : 'New'
    const quoteStatus: QuoteStatus = outcome === 'accepted' ? 'Accepted' : outcome === 'awaiting' ? 'Sent' : 'Rejected'
    const requestStatus: RequestStatus = outcome === 'accepted' ? 'Converted' : outcome === 'awaiting' ? 'Contacted' : 'Closed'
    const date = dateTime ? dateTime.replace('T', ' ') : todayISO()

    addLead({ name: leadName.trim(), company: location.trim() || contact.trim(), value: total, stage, owner: owner.trim() || 'Unassigned' })
    addRequest({ name: leadName.trim(), contact: contact.trim(), status: requestStatus, source: source.trim(), date: todayISO() })
    addQuote({ name: leadName.trim(), contact: contact.trim(), status: quoteStatus, value: total, date })
    notify('Lead, request and quote created', 'good')
    onClose()
  }

  return (
    <Modal
      title="New lead"
      onClose={onClose}
      wide
      footer={<>
        {step > 0 && <Button onClick={() => setStep(s => s - 1)}><ChevronLeft size={14} /> Back</Button>}
        {step < STEPS.length - 1 ? (
          <Button variant="accent" onClick={() => setStep(s => s + 1)} disabled={step === 0 && !leadName.trim()}>Next <ChevronRight size={14} /></Button>
        ) : (
          <Button variant="accent" onClick={finish} disabled={!leadName.trim()}><Check size={14} /> Finish</Button>
        )}
      </>}
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {STEPS.map((label, i) => (
          <div key={label} className={cx(
            'flex items-center gap-2 rounded-full border px-3 py-1 text-[10.5px] font-semibold',
            i === step ? 'border-volt bg-volt/10 text-volt-hi' : i < step ? 'border-good/30 bg-good/10 text-good' : 'border-line bg-panel3 text-muted',
          )}>
            <span className="grid h-4 w-4 place-items-center rounded-full bg-current/10 text-[9px]">{i + 1}</span>
            {label}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="animate-rise">
          <h3 className="mb-4 text-[15px] font-bold">Who is this lead for?</h3>
          <Field label="Lead Name"><input className="input" autoFocus required value={leadName} onChange={e => setLeadName(e.target.value)} /></Field>
          <Field label="Contact"><input className="input" value={contact} onChange={e => setContact(e.target.value)} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Lead Owner"><input className="input" value={owner} onChange={e => setOwner(e.target.value)} /></Field>
            <Field label="Lead Source"><input className="input" value={source} onChange={e => setSource(e.target.value)} /></Field>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="animate-rise">
          <h3 className="mb-4 text-[15px] font-bold">What did the customer request?</h3>
          <Field label="Request details"><textarea className="input" rows={6} autoFocus value={details} onChange={e => setDetails(e.target.value)} placeholder="Describe what the customer asked for..." /></Field>
        </div>
      )}

      {step === 2 && (
        <div className="animate-rise">
          <h3 className="mb-4 text-[15px] font-bold">Build the quote</h3>
          <Field label="Service location"><input className="input" value={location} onChange={e => setLocation(e.target.value)} /></Field>
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted2">Services & pricing</div>
          {items.map((item, i) => (
            <div key={i} className="mb-2 flex items-end gap-2">
              <div className="flex-1">
                <Field label="Service">
                  <select className="input" value={item.service} onChange={e => setItems(prev => prev.map((x, j) => j === i ? { ...x, service: e.target.value } : x))}>
                    <option value="">Select a service</option>
                    {db.services.map(s => <option key={s.id} value={s.name}>{s.name} ({money(s.price)})</option>)}
                    <option value="Custom">Custom</option>
                  </select>
                </Field>
              </div>
              <div className="w-32">
                <Field label="Price (USD)"><input className="input" type="number" min="0" value={item.price} onChange={e => setItems(prev => prev.map((x, j) => j === i ? { ...x, price: e.target.value } : x))} /></Field>
              </div>
              <button className="mb-4 text-muted hover:text-bad" onClick={() => setItems(prev => prev.filter((_, j) => j !== i))} aria-label="Remove service"><Trash2 size={14} /></button>
            </div>
          ))}
          <Button size="sm" onClick={() => setItems(prev => [...prev, { service: '', price: '' }])}><Plus size={13} /> Add service</Button>
          <div className="mt-4 rounded-[9px] border border-line bg-panel2 px-4 py-3 text-right">
            <span className="text-[11px] text-muted">Quote total </span>
            <span className="text-[16px] font-bold text-volt">{money(total)}</span>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="animate-rise">
          <h3 className="mb-4 text-[15px] font-bold">What happened with the quote?</h3>
          <div className="mb-4 grid gap-2">
            {([
              { id: 'accepted', label: 'Accepted', tone: 'green', hint: 'The customer approved the quote' },
              { id: 'awaiting', label: 'Awaiting decision', tone: 'amber', hint: 'Sent, waiting for a response' },
              { id: 'declined', label: 'Declined', tone: 'red', hint: 'The customer said no' },
            ] as const).map(o => (
              <button
                key={o.id}
                onClick={() => setOutcome(o.id)}
                className={cx(
                  'flex items-center gap-3 rounded-[9px] border px-4 py-3 text-left transition-colors',
                  outcome === o.id ? 'border-volt bg-volt/10' : 'border-line bg-panel2 hover:border-line-strong',
                )}
              >
                <span className={cx('h-3 w-3 rounded-full', o.id === 'accepted' ? 'bg-good' : o.id === 'awaiting' ? 'bg-warn' : 'bg-bad')} />
                <span>
                  <span className="block text-[12.5px] font-semibold">{o.label}</span>
                  <span className="block text-[10.5px] text-muted">{o.hint}</span>
                </span>
              </button>
            ))}
          </div>
          <Field label="Date & time"><input className="input" type="datetime-local" value={dateTime} onChange={e => setDateTime(e.target.value)} /></Field>
        </div>
      )}
    </Modal>
  )
}
