import { useState, type FormEvent } from 'react'
import { Lightbulb, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, Empty, Field, Modal, PageHead, Tag } from '../components/ui'
import type { FeedbackStatus } from '../types'

const STATUSES: FeedbackStatus[] = ['New', 'Reviewed', 'Planned', 'Closed']
const TONES: Record<FeedbackStatus, string> = { New: 'blue', Reviewed: 'amber', Planned: 'volt', Closed: 'green' }
const TYPES = ['Idea', 'Bug', 'Praise', 'Question'] as const

export function UserFeedback() {
  const { db, addFeedback, updateFeedbackStatus, removeFeedback } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState(false)
  const [author, setAuthor] = useState('')
  const [type, setType] = useState<(typeof TYPES)[number]>('Idea')
  const [message, setMessage] = useState('')
  const [filter, setFilter] = useState<FeedbackStatus | 'All'>('All')

  const list = db.feedback.filter(f => filter === 'All' || f.status === filter)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !message.trim()) return
    addFeedback({
      author: author.trim(), type, message: message.trim(), status: 'New', createdAt: new Date().toISOString(),
    })
    notify('Feedback submitted', 'good')
    setAuthor(''); setMessage(''); setType('Idea'); setAdding(false)
  }

  return (
    <div className="animate-rise">
      <PageHead
        title="User Feedback"
        subtitle={`${db.feedback.length} ${db.feedback.length === 1 ? 'item' : 'items'} from your users`}
        actions={<Button variant="accent" size="sm" onClick={() => setAdding(true)}><Plus size={14} /> Add feedback</Button>}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {(['All', ...STATUSES] as const).map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors ${filter === status ? 'border-volt bg-volt/10 text-volt-hi' : 'border-line bg-panel text-muted hover:text-ink'}`}
          >
            {status}
            <span className="ml-1.5 text-[10px] opacity-70">{status === 'All' ? db.feedback.length : db.feedback.filter(f => f.status === status).length}</span>
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {list.map(f => (
            <Card key={f.id} className="p-5">
              <div className="flex items-start gap-3">
                <Avatar name={f.author} size={30} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[12.5px] font-semibold">{f.author}</span>
                    <Tag>{f.type}</Tag>
                    <span className="ml-auto text-[10px] text-muted2">{new Date(f.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-[12.5px] leading-relaxed text-ink2">{f.message}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <Tag tone={TONES[f.status]}>{f.status}</Tag>
                    <select
                      className="input ml-auto h-8 w-auto py-0 text-[11px]"
                      value={f.status}
                      onChange={e => { updateFeedbackStatus(f.id, e.target.value as FeedbackStatus); notify('Status updated', 'good') }}
                      aria-label="Update status"
                    >
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button className="rounded-md border border-line p-1.5 text-muted hover:text-bad" onClick={() => { removeFeedback(f.id); notify('Feedback removed') }} aria-label="Delete feedback"><Trash2 size={13} /></button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card><Empty>{filter === 'All' ? 'No feedback yet. Add the first item to get started.' : `No ${filter.toLowerCase()} feedback.`}</Empty></Card>
      )}

      {adding && (
        <Modal
          title="Add feedback"
          onClose={() => setAdding(false)}
          footer={<>
            <Button onClick={() => setAdding(false)}>Cancel</Button>
            <Button variant="accent" type="submit" form="feedback-form">Submit feedback</Button>
          </>}
        >
          <form id="feedback-form" onSubmit={submit}>
            <Field label="Author"><input className="input" autoFocus required value={author} onChange={e => setAuthor(e.target.value)} /></Field>
            <Field label="Type"><select className="input" value={type} onChange={e => setType(e.target.value as typeof type)}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></Field>
            <Field label="Message"><textarea className="input" rows={5} required value={message} onChange={e => setMessage(e.target.value)} /></Field>
          </form>
        </Modal>
      )}
      <p className="mt-4 flex items-center gap-2 text-[11px] text-muted"><Lightbulb size={12} /> Use status filters to track what has been reviewed and planned.</p>
    </div>
  )
}
