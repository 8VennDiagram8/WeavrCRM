import { useState, type FormEvent } from 'react'
import { Check, Clock, Filter, ListChecks, Plus, Trash2, TrendingUp } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, Field, Modal, PageHead, StatCard } from '../components/ui'
import { PRIORITIES } from '../lib/utils'
import type { Priority, Task } from '../types'

export function Tasks() {
  const { db, toggleTask, removeTask, addTask } = useStore()
  const { notify } = useToast()
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [due, setDue] = useState('Today')
  const [assignee, setAssignee] = useState('')

  const pending = db.tasks.filter(t => !t.done)
  const done = db.tasks.filter(t => t.done)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addTask({ title: title.trim(), priority, due, done: false, assignee: assignee.trim() })
    notify('Task created', 'good')
    setTitle(''); setAssignee(''); setAdding(false)
  }

  const row = (t: Task) => (
    <div key={t.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0 hover:bg-volt/[0.06]">
      <input type="checkbox" className="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
      <span className={`text-[12.5px] ${t.done ? 'text-muted2 line-through' : ''}`}>{t.title}</span>
      <span className="ml-auto flex items-center gap-2.5">
        <span className="hidden text-[10.5px] text-muted sm:inline">{t.assignee}</span>
        <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${t.priority === 'high' ? 'bg-bad/10 text-bad' : t.priority === 'medium' ? 'bg-warn/10 text-warn' : 'bg-panel3 text-muted'}`}>{t.priority}</span>
        <span className="flex items-center gap-1 text-[10.5px] text-muted"><Clock size={12} /> {t.due}</span>
        <button
          className="rounded-md border border-line p-1 text-muted hover:text-bad"
          onClick={e => { e.preventDefault(); removeTask(t.id); notify('Task deleted') }}
          aria-label="Delete task"
        ><Trash2 size={13} /></button>
      </span>
    </div>
  )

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
        <CardHead title="My tasks" subtitle="Organize and track your work" />
        <div className="px-5 pb-2 pt-4 text-[11px] font-bold uppercase tracking-wider text-muted">Pending ({pending.length})</div>
        <div>{pending.length ? pending.map(row) : <Empty>No pending tasks. Great work!</Empty>}</div>
        <div className="px-5 pb-2 pt-4 text-[11px] font-bold uppercase tracking-wider text-muted">Completed ({done.length})</div>
        <div>{done.length ? done.map(row) : <Empty>No completed tasks yet.</Empty>}</div>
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
            <Field label="Assignee (optional)"><input className="input" value={assignee} onChange={e => setAssignee(e.target.value)} /></Field>
          </form>
        </Modal>
      )}
    </div>
  )
}
