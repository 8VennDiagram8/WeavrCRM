import { useMemo, useState, type FormEvent } from 'react'
import { Mail, Pencil, Plus, Send, Trash2 } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, Field, Modal, Tag } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'
import type { MailCategory } from '../types'

type Filter = 'All' | 'Unread' | MailCategory
const BASE_CATEGORIES: MailCategory[] = ['Inbox', 'Work', 'Personal', 'Updates']
const CATEGORY_TONE: Record<string, string> = { Inbox: 'gray', Work: 'blue', Personal: 'green', Updates: 'amber' }

export function Inbox() {
  const { db, readMail, removeMail, setMailCategory } = useStore()
  const { notify } = useToast()
  const [selected, setSelected] = useState(db.inbox[0]?.id ?? '')
  const [composing, setComposing] = useState<CreateKind | null>(null)
  const [filter, setFilter] = useState<Filter>('All')
  const [customCategories, setCustomCategories] = useState<MailCategory[]>([])
  const [addCatOpen, setAddCatOpen] = useState(false)
  const [newCat, setNewCat] = useState('')
  const mail = db.inbox.find(m => m.id === selected) ?? db.inbox[0]

  const categories = useMemo<MailCategory[]>(() => {
    const used = Array.from(new Set(db.inbox.map(m => m.category).filter(c => c)))
    const merged = Array.from(new Set([...BASE_CATEGORIES, ...used, ...customCategories.filter(c => c)]))
    return merged.filter(c => c && c !== 'All' && c !== 'Unread')
  }, [db.inbox, customCategories])

  const filters: Filter[] = useMemo(() => ['All', 'Unread', ...categories], [categories])

  const visible = db.inbox.filter(m =>
    filter === 'All' ? true : filter === 'Unread' ? m.unread : m.category === filter,
  )

  const open = (id: string) => { setSelected(id); readMail(id) }

  const addCategory = (e: FormEvent) => {
    e.preventDefault()
    const name = newCat.trim()
    if (!name) return
    if (categories.some(c => c.toLowerCase() === name.toLowerCase())) { notify('Category already exists', 'bad'); return }
    setCustomCategories(prev => [...prev, name])
    setAddCatOpen(false)
    setNewCat('')
    notify('Category added', 'good')
  }

  return (
    <div className="animate-rise grid gap-4 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <CardHead
          title="Inbox"
          subtitle={`${db.inbox.filter(m => m.unread).length} unread messages`}
          right={<Button size="icon" onClick={() => setComposing('compose')} aria-label="Compose"><Pencil size={15} /></Button>}
        />
        <div className="flex flex-wrap gap-1.5 border-b border-line px-3 py-2.5">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${filter === f ? 'bg-volt/15 text-volt-hi' : 'bg-panel3 text-muted hover:text-ink'}`}
            >
              {f}
              <span className="ml-1.5 text-[10px] opacity-70">
                {f === 'All' ? db.inbox.length : f === 'Unread' ? db.inbox.filter(m => m.unread).length : db.inbox.filter(m => m.category === f).length}
              </span>
            </button>
          ))}
        </div>
        <div className="max-h-[600px] overflow-y-auto">
          {visible.length ? visible.map(m => (
            <button
              key={m.id}
              onClick={() => open(m.id)}
              className={`flex w-full gap-3 border-b border-line px-4 py-3 text-left last:border-0 hover:bg-volt/[0.06] ${mail?.id === m.id ? 'bg-volt/10 shadow-[inset_3px_0_0_var(--accent)]' : ''}`}
            >
              <Avatar name={m.from} size={28} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                  <span className="truncate">{m.from}</span>
                  {m.unread && <span className="h-[7px] w-[7px] flex-none rounded-full bg-volt" />}
                  <span className="ml-auto flex-none text-[10px] font-normal text-muted2">{m.time}</span>
                </div>
                <div className="mt-0.5 truncate text-xs text-ink2">{m.subject}</div>
                <div className="mt-1 flex items-center gap-2">
                  <Tag tone={CATEGORY_TONE[m.category] || 'gray'}>{m.category}</Tag>
                  <span className="truncate text-[11px] text-muted">{m.preview}</span>
                </div>
              </div>
            </button>
          )) : <Empty>{filter === 'All' ? 'Your inbox is empty.' : `No messages in “${filter}”.`}</Empty>}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {mail ? (
          <div className="p-6">
            <div className="flex items-center gap-3">
              <Avatar name={mail.from} />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold">{mail.from}</div>
                <div className="text-[11px] text-muted">to me</div>
              </div>
              <div className="ml-auto flex gap-2">
                <Button size="sm" onClick={() => setComposing('compose')}><Send size={14} /> Reply</Button>
                <Button size="icon" onClick={() => { removeMail(mail.id); setSelected(''); notify('Message deleted') }} aria-label="Delete"><Trash2 size={15} /></Button>
              </div>
            </div>
            <h3 className="mt-5 text-[18px] font-bold">{mail.subject}</h3>
            <div className="mt-1 flex items-center gap-2 text-[11.5px] text-muted">
              <span>{mail.time} · Received</span>
              <Tag tone={CATEGORY_TONE[mail.category] || 'gray'}>{mail.category}</Tag>
            </div>
            <div className="mt-6 whitespace-pre-line text-[13px] leading-[1.8] text-ink2">{mail.body}</div>
            <div className="mt-7">
              <Button variant="accent" size="sm" onClick={() => setComposing('compose')}><Send size={14} /> Send reply</Button>
            </div>
          </div>
        ) : (
          <div className="grid h-full min-h-[300px] place-items-center text-muted"><div className="flex flex-col items-center gap-3"><Mail size={30} /><span className="text-xs">Select a message to read.</span></div></div>
        )}
        <div className="border-t border-line p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-muted">Move to bucket:</span>
            <select
              className="input h-8 w-auto py-0 text-[11px]"
              value={mail?.category ?? ''}
              onChange={e => { if (mail) { setMailCategory(mail.id, e.target.value); notify('Category updated', 'good') } }}
              disabled={!mail}
              aria-label="Move to bucket"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <Button size="sm" variant="ghost" onClick={() => setAddCatOpen(true)}><Plus size={13} /> Add category</Button>
          </div>
        </div>
      </Card>
      {addCatOpen && (
        <Modal title="Add category" onClose={() => setAddCatOpen(false)} footer={<>
          <Button onClick={() => setAddCatOpen(false)}>Cancel</Button>
          <Button variant="accent" type="submit" form="category-form">Add category</Button>
        </>}>
          <form id="category-form" onSubmit={addCategory}>
            <Field label="Category name">
              <input className="input" autoFocus value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="e.g. Clients" />
            </Field>
          </form>
        </Modal>
      )}
      <CreateModal kind={composing} onClose={() => setComposing(null)} />
    </div>
  )
}
