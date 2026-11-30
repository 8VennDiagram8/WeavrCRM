import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../data/store'
import { CONTACT_STATUSES, PRIORITIES, STAGES } from '../lib/utils'
import type { ContactStatus, Priority, Stage } from '../types'
import { useToast } from './Toast'
import { Button, Field, Modal } from './ui'

export type CreateKind = 'contact' | 'task' | 'deal' | 'appointment' | 'compose'

const TITLES: Record<CreateKind, string> = {
  contact: 'Add contact',
  task: 'New task',
  deal: 'New deal',
  appointment: 'Schedule appointment',
  compose: 'New message',
}

export function CreateModal({ kind, onClose }: { kind: CreateKind | null; onClose: () => void }) {
  const store = useStore()
  const { notify } = useToast()
  const navigate = useNavigate()

  if (!kind) return null

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const str = (key: string) => String(fd.get(key) ?? '')

    switch (kind) {
      case 'contact':
        store.addContact({
          name: str('name'), company: str('company'), email: str('email'),
          phone: str('phone'), status: str('status') as ContactStatus, tag: 'New',
        })
        notify('Contact added successfully', 'good')
        navigate('/contacts')
        break
      case 'task':
        store.addTask({
          title: str('title'), priority: str('priority') as Priority,
          due: str('due'), done: false, assignee: str('assignee'),
        })
        notify('Task created', 'good')
        navigate('/tasks')
        break
      case 'deal':
        store.addLead({
          name: str('name'), company: str('company'),
          value: Number(str('value')) || 0, stage: str('stage') as Stage, owner: 'AK',
        })
        notify('Deal created', 'good')
        navigate('/leads')
        break
      case 'appointment':
        store.addAppointment({
          title: str('title'), withPerson: str('with'), date: str('date'),
          time: str('time'), type: str('type') as 'call' | 'meeting',
          color: str('type') === 'call' ? '' : 'blue',
        })
        notify('Appointment scheduled', 'good')
        navigate('/appointments')
        break
      case 'compose':
        notify('Message sent successfully', 'good')
        break
    }
    onClose()
  }

  const fields = () => {
    switch (kind) {
      case 'contact': return <>
        <Field label="Full name"><input className="input" name="name" required placeholder="e.g. Jane Doe" /></Field>
        <Field label="Company"><input className="input" name="company" required placeholder="e.g. Acme Inc." /></Field>
        <Field label="Email address"><input className="input" name="email" type="email" placeholder="jane@acme.com" /></Field>
        <Field label="Phone"><input className="input" name="phone" placeholder="+1 555 000 0000" /></Field>
        <Field label="Status"><select className="input" name="status">{CONTACT_STATUSES.map(s => <option key={s}>{s}</option>)}</select></Field>
      </>
      case 'task': return <>
        <Field label="Task title"><input className="input" name="title" required placeholder="What needs to be done?" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Priority"><select className="input" name="priority">{PRIORITIES.map(p => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}</select></Field>
          <Field label="Due"><select className="input" name="due"><option>Today</option><option>Tomorrow</option><option>This week</option></select></Field>
        </div>
        <Field label="Assignee"><select className="input" name="assignee"><option>Alex Kimani</option><option>Grace Wambui</option><option>James Mwangi</option></select></Field>
      </>
      case 'deal': return <>
        <Field label="Contact name"><input className="input" name="name" required placeholder="e.g. Jane Doe" /></Field>
        <Field label="Company"><input className="input" name="company" required placeholder="e.g. Acme Inc." /></Field>
        <Field label="Deal value ($)"><input className="input" name="value" type="number" required placeholder="10000" /></Field>
        <Field label="Stage"><select className="input" name="stage">{STAGES.map(s => <option key={s}>{s}</option>)}</select></Field>
      </>
      case 'appointment': return <>
        <Field label="Title"><input className="input" name="title" required placeholder="e.g. Discovery call" /></Field>
        <Field label="With"><input className="input" name="with" required placeholder="e.g. Sarah Mitchell" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date"><input className="input" name="date" type="date" defaultValue="2026-12-01" /></Field>
          <Field label="Time"><input className="input" name="time" defaultValue="10:00 AM" /></Field>
        </div>
        <Field label="Type"><select className="input" name="type"><option value="call">Call</option><option value="meeting">Meeting</option></select></Field>
      </>
      case 'compose': return <>
        <Field label="To"><input className="input" name="to" required placeholder="recipient@example.com" /></Field>
        <Field label="Subject"><input className="input" name="subject" required placeholder="Subject" /></Field>
        <Field label="Message"><textarea className="input" name="body" rows={5} required placeholder="Write your message..." /></Field>
      </>
    }
  }

  return (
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
  )
}
