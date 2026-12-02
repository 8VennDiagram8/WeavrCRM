import { useState, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../data/store'
import { CONTACT_STATUSES, PRIORITIES, todayISO, mailCategories } from '../lib/utils'
import type { Appointment, ContactStatus, Mail, Priority } from '../types'
import { useToast } from './Toast'
import { LeadWizard } from './LeadWizard'
import { Button, Field, Modal } from './ui'

export type CreateKind = 'contact' | 'task' | 'deal' | 'appointment' | 'budget' | 'compose'

const TITLES: Record<CreateKind, string> = {
  contact: 'Add contact',
  task: 'New task',
  deal: 'New deal',
  appointment: 'Schedule appointment',
  budget: 'New budget',
  compose: 'New message',
}

export function CreateModal({ kind, onClose }: { kind: CreateKind | null; onClose: () => void }) {
  const store = useStore()
  const { notify } = useToast()
  const navigate = useNavigate()
  const [addCatOpen, setAddCatOpen] = useState(false)
  const [newCat, setNewCat] = useState('')

  const addCategory = (e: FormEvent) => {
    e.preventDefault()
    const name = newCat.trim()
    if (!name) return
    store.addMailCategory(name)
    setAddCatOpen(false)
    setNewCat('')
    notify('Category added', 'good')
  }

  if (!kind) return null
  if (kind === 'deal') return <LeadWizard onClose={onClose} />

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const str = (key: string) => String(fd.get(key) ?? '')
    const list = (key: string) => str(key).split(',').map(s => s.trim()).filter(Boolean)
    const billing = str('billing').split('\n').map(line => line.trim()).filter(Boolean).map((line, i) => {
      const [date = '', amount = '0', ...rest] = line.split('|').map(s => s.trim())
      return { id: `br-${Date.now()}-${i}`, date, amount: Number(amount) || 0, description: rest.join(' | ') }
    })

    switch (kind) {
      case 'contact':
        store.addContact({
          name: str('name'), company: str('company'), email: str('email'),
          phone: str('phone'), status: str('status') as ContactStatus, tag: 'New',
          address: str('address'), tags: list('tags'), notes: str('notes'),
          assets: list('assets'), billingHistory: billing,
        })
        notify('Contact added successfully', 'good')
        navigate('/contacts')
        break
      case 'task':
        store.addTask({
          title: str('title'), priority: str('priority') as Priority,
          due: str('due'), done: false, assignee: str('assignee'),
          value: Number(str('value')) || 0, customer: str('customer'),
        })
        notify('Task created', 'good')
        navigate('/tasks')
        break
      case 'appointment':
        store.addAppointment({
          title: str('title'), withPerson: str('with'), date: str('date'),
          time: str('time'), type: str('type') as 'call' | 'meeting',
          color: str('type') === 'call' ? '' : 'blue',
          value: Number(str('value')) || 0,
          status: str('status') as Appointment['status'],
          performance: str('performance') as Appointment['performance'],
          location: str('location'),
        })
        notify('Appointment scheduled', 'good')
        navigate('/appointments')
        break
      case 'budget':
        store.addBudget({
          name: str('name'), spent: Number(str('spent')) || 0, total: Number(str('total')) || 0,
        })
        notify('Budget created', 'good')
        navigate('/budgets')
        break
      case 'compose': {
        const body = str('body')
        store.addMail({
          from: 'You', subject: str('subject'), preview: body.slice(0, 90),
          body, time: 'Just now', unread: false, category: str('category') as Mail['category'],
        })
        notify('Message sent', 'good')
        navigate('/inbox')
        break
      }
    }
    onClose()
  }

  const fields = () => {
    switch (kind) {
      case 'contact': return <>
        <Field label="Full name"><input className="input" name="name" required /></Field>
        <Field label="Company"><input className="input" name="company" required /></Field>
        <Field label="Email address"><input className="input" name="email" type="email" /></Field>
        <Field label="Phone"><input className="input" name="phone" /></Field>
        <Field label="Address"><input className="input" name="address" /></Field>
        <Field label="Tags (comma separated)"><input className="input" name="tags" /></Field>
        <Field label="Status"><select className="input" name="status">{CONTACT_STATUSES.map(s => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Assets (comma separated)"><input className="input" name="assets" /></Field>
        <Field label="Notes"><textarea className="input" name="notes" rows={3} /></Field>
        <Field label="Billing history (one per line: date | amount | description)"><textarea className="input" name="billing" rows={3} /></Field>
      </>
      case 'task': return <>
        <Field label="Task title"><input className="input" name="title" required placeholder="What needs to be done?" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority"><select className="input" name="priority">{PRIORITIES.map(p => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}</select></Field>
          <Field label="Due"><select className="input" name="due"><option>Today</option><option>Tomorrow</option><option>This week</option></select></Field>
        </div>
        <Field label="Assignee (optional)"><input className="input" name="assignee" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Value (USD)"><input className="input" name="value" type="number" min="0" defaultValue={0} /></Field>
          <Field label="Customer"><input className="input" name="customer" /></Field>
        </div>
      </>
      case 'appointment': return <>
        <Field label="Title"><input className="input" name="title" required /></Field>
        <Field label="With"><input className="input" name="with" required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input className="input" name="date" type="date" defaultValue={todayISO()} /></Field>
          <Field label="Time"><input className="input" name="time" /></Field>
        </div>
        <Field label="Type"><select className="input" name="type"><option value="call">Call</option><option value="meeting">Meeting</option></select></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Value (USD)"><input className="input" name="value" type="number" min="0" defaultValue={0} /></Field>
          <Field label="Location"><input className="input" name="location" /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status"><select className="input" name="status"><option>Scheduled</option><option>In Progress</option><option>Completed</option><option>Cancelled</option></select></Field>
          <Field label="Performance"><select className="input" name="performance"><option>Pending</option><option>Good</option><option>Excellent</option><option>Needs Attention</option></select></Field>
        </div>
      </>
      case 'budget': return <>
        <Field label="Category name"><input className="input" name="name" required /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Spent ($)"><input className="input" name="spent" type="number" min="0" defaultValue={0} /></Field>
          <Field label="Budget ($)"><input className="input" name="total" type="number" min="1" required /></Field>
        </div>
      </>
      case 'compose': return <>
        <Field label="To"><input className="input" name="to" type="email" required /></Field>
        <Field label="Subject"><input className="input" name="subject" required placeholder="Subject" /></Field>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-muted">Category:</span>
          <select className="input" name="category" defaultValue="Inbox">
            {mailCategories(store.db).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <Button size="sm" variant="ghost" onClick={() => setAddCatOpen(true)}><Plus size={13} /> Add category</Button>
        </div>
        <Field label="Message"><textarea className="input" name="body" rows={5} required placeholder="Write your message..." /></Field>
      </>
    }
  }

  return (
    <>
      <Modal
        title={TITLES[kind]}
        onClose={onClose}
        footer={<>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="accent" type="submit" form="create-form">{kind === 'compose' ? 'Send message' : 'Create'}</Button>
        </>}
      >
        <form id="create-form" onSubmit={submit}>{fields()}</form>
      </Modal>
      {addCatOpen && (
        <Modal title="Add category" onClose={() => setAddCatOpen(false)} footer={<>
          <Button onClick={() => setAddCatOpen(false)}>Cancel</Button>
          <Button variant="accent" type="submit" form="add-cat-form">Add category</Button>
        </>}>
          <form id="add-cat-form" onSubmit={addCategory}>
            <Field label="Category name"><input className="input" autoFocus value={newCat} onChange={e => setNewCat(e.target.value)} /></Field>
          </form>
        </Modal>
      )}
    </>
  )
}
