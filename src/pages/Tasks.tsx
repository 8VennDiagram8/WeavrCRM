import { useState, type FormEvent } from 'react'
import { Check, ChevronDown, Clock, Filter, ListChecks, Plus, Trash2, TrendingUp } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, Field, Modal, PageHead, StatCard, Tag } from '../components/ui'
import { money, PRIORITIES } from '../lib/utils'
import type { Priority, Task } from '../types'

export function Tasks() {
  const { db, toggleTask, removeTask, addTask } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [due, setDue] = useState('Today')
  const [assignee, setAssignee] = useState('')
  const [value, setValue] = useState('')
  const [customer, setCustomer] = useState('')
  const [completedOpen, setCompletedOpen] = useState(false)

  const pending = db.tasks.filter(t => !t.done)
  const done = db.tasks.filter(t => t.done)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addTask({
      title: title.trim(), priority, due, done: false, assignee: assignee.trim(),
      value: Number(value) || 0, customer: customer.trim(),
    })
    notify('Task created', 'good')
    setTitle(''); setAssignee(''); setValue(''); setCustomer(''); setAdding(false)
  }

  const row = (t: Task) => (
    <tr key={t.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
      <td className="px-5 py-3">
        <div className="flex items-center gap-3">
          <input type="checkbox" className="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} aria-label={`Complete ${t.title}`} />
          <div className="min-w-0">
            <div className={`text-[12.5px] font-semibold ${t.done ? 'text-muted2 line-through' : ''}`}>{t.title}</div>
            {t.assignee && <div className="text-[10.5px] text-muted">{t.assignee}</div>}
          </div>
          <button className="ml-auto text-muted hover:text-bad" onClick={() => { removeTask(t.id); notify('Task deleted') }} aria-label="Delete task"><Trash2 size={13} /></button>
        </div>
      </td>
      <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{money(t.value)}</td>
      <td className="px-5 py-3 text-[12.5px]">{t.customer || '—'}</td>
      <td className="px-5 py-3"><Tag tone={t.done ? 'green' : 'blue'}>{t.done ? 'Completed' : 'Pending'}</Tag></td>
      <td className="px-5 py-3 text-[12.5px]"><span className="flex items-center gap-1.5 text-muted"><Clock size={12} /> {t.due}</span></td>
      <td className="px-5 py-3">
        <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${t.priority === 'high' ? 'bg-bad/10 text-bad' : t.priority === 'medium' ? 'bg-warn/10 text-warn' : 'bg-panel3 text-muted'}`}>{t.priority}</span>
      </td>
    </tr>
  )

  const table = (items: Task[], empty: string) => items.length ? (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
            {['Name', 'Value (USD)', 'Customer', 'Status', 'Due Date', 'Priority'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
          </tr>
        </thead>
        <tbody>{items.map(row)}</tbody>
      </table>
    </div>
  ) : <Empty>{empty}</Empty>

  return (
    <div className="animate-rise">
      <PageHead
        title="Tasks"
        subtitle={`${pending.length} pending · ${done.length} completed`}
        actions={<>
          <Button size="sm" onClick={() => notify('Showing all tasks')}><Filter size={14} /> Filter</Button>
          <Button variant="accent" size="sm" onClick={() => setAdding(true)}><Plus size={14} /> New task</Button>
        </>}
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={ListChecks} label="All tasks" value={String(db.tasks.length)} foot="Total in workspace" />
        <StatCard icon={Clock} tone="amber" label="Pending" value={String(pending.length)} foot="Need your attention" />
        <StatCard icon={Check} tone="green" label="Completed" value={String(done.length)} foot="Nicely done" />
        <StatCard icon={TrendingUp} tone="blue" label="Completion rate" value={`${Math.round(done.length / Math.max(db.tasks.length, 1) * 100)}%`} foot="Of all tasks" />
      </div>

      <Card className="overflow-hidden">
        <CardHead title="My tasks" subtitle="Organize and track your work" right={<Tag tone="green">{money(db.tasks.reduce((s, t) => s + t.value, 0))} total</Tag>} />
        {table(pending, 'No pending tasks. Great work!')}

        <button
          onClick={() => setCompletedOpen(v => !v)}
          className="flex w-full items-center gap-2 border-t border-line px-5 py-3 text-left text-[12px] font-semibold text-ink2 transition-colors hover:bg-volt/[0.06]"
          aria-expanded={completedOpen}
        >
          <ChevronDown size={16} className={`transition-transform ${completedOpen ? '' : '-rotate-90'}`} />
          Completed ({done.length})
          <span className="ml-auto text-[11px] font-normal text-muted">{completedOpen ? 'Hide' : 'Show'}</span>
        </button>
        {completedOpen && table(done, 'No completed tasks yet.')}
      </Card>

      {adding && (
        <Modal
          title="New task"
          onClose={() => setAdding(false)}
          footer={<><Button onClick={() => setAdding(false)}>Cancel</Button><Button variant="accent" type="submit" form="task-form">Create task</Button></>}
        >
          <form id="task-form" onSubmit={submit}>
            <Field label="Task title"><input className="input" autoFocus required value={title} onChange={e => setTitle(e.target.value)} placeholder="What needs to be done?" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Priority"><select className="input" value={priority} onChange={e => setPriority(e.target.value as Priority)}>{PRIORITIES.map(p => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}</select></Field>
              <Field label="Due"><select className="input" value={due} onChange={e => setDue(e.target.value)}><option>Today</option><option>Tomorrow</option><option>This week</option></select></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Value (USD)"><input className="input" type="number" min="0" value={value} onChange={e => setValue(e.target.value)} /></Field>
              <Field label="Customer"><input className="input" value={customer} onChange={e => setCustomer(e.target.value)} /></Field>
            </div>
            <Field label="Assignee (optional)"><input className="input" value={assignee} onChange={e => setAssignee(e.target.value)} /></Field>
          </form>
        </Modal>
      )}
    </div>
  )
}
