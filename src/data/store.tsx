import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { seed } from './seed'
import { supabase } from '../lib/supabase'
import { uid } from '../lib/utils'
import type {
  Appointment, Contact, DBShape, ID, Lead, Mail, Stage, Task,
} from '../types'

const LOCAL_KEY = 'weavrcrm_v1'

function loadLocal(): DBShape {
  try {
    const raw = localStorage.getItem(LOCAL_KEY)
    if (raw) return { ...seed, ...JSON.parse(raw) } as DBShape
  } catch { /* corrupted storage — fall back to seed */ }
  return structuredClone(seed)
}

type Row = Record<string, any>
type Loader = { key: keyof DBShape; table: string; map: (r: Row) => unknown }

const loaders: Loader[] = [
  { key: 'contacts', table: 'contacts', map: r => ({ id: r.id, name: r.name, company: r.company, email: r.email, phone: r.phone, status: r.status, tag: r.tag }) },
  { key: 'leads', table: 'leads', map: r => ({ id: r.id, name: r.name, company: r.company, value: Number(r.value), stage: r.stage, owner: r.owner }) },
  { key: 'tasks', table: 'tasks', map: r => ({ id: r.id, title: r.title, priority: r.priority, due: r.due, done: r.done, assignee: r.assignee }) },
  { key: 'inbox', table: 'inbox_messages', map: r => ({ id: r.id, from: r.sender, subject: r.subject, preview: r.preview, body: r.body, time: r.time, unread: r.unread }) },
  { key: 'chatThreads', table: 'chat_threads', map: r => ({ id: r.id, name: r.name, status: r.status, messages: r.messages ?? [] }) },
  { key: 'appointments', table: 'appointments', map: r => ({ id: r.id, title: r.title, withPerson: r.with_person, date: r.date, time: r.time, type: r.type, color: r.color }) },
  { key: 'notifications', table: 'notifications', map: r => ({ id: r.id, text: r.text, time: r.time, icon: r.icon }) },
  { key: 'training', table: 'training_courses', map: r => ({ id: r.id, title: r.title, desc: r.desc, progress: r.progress, color: r.color, icon: r.icon }) },
  { key: 'budgets', table: 'budgets', map: r => ({ id: r.id, name: r.name, spent: Number(r.spent), total: Number(r.total) }) },
]

function push(table: string, row: Row) {
  if (!supabase) return
  void supabase.from(table).upsert(row).then(({ error }) => {
    if (error) console.warn(`[WeavrCRM] Could not sync ${table}:`, error.message)
  })
}

function drop(table: string, id: ID) {
  if (!supabase) return
  void supabase.from(table).delete().eq('id', id).then(({ error }) => {
    if (error) console.warn(`[WeavrCRM] Could not delete from ${table}:`, error.message)
  })
}

interface StoreValue {
  db: DBShape
  loading: boolean
  source: 'supabase' | 'local'
  addContact: (input: Omit<Contact, 'id'>) => void
  removeContact: (id: ID) => void
  addTask: (input: Omit<Task, 'id'>) => void
  toggleTask: (id: ID) => void
  removeTask: (id: ID) => void
  addLead: (input: Omit<Lead, 'id'>) => void
  moveLead: (id: ID, stage: Stage) => void
  removeLead: (id: ID) => void
  addAppointment: (input: Omit<Appointment, 'id'>) => void
  removeAppointment: (id: ID) => void
  readMail: (id: ID) => void
  removeMail: (id: ID) => void
  sendMessage: (threadId: ID, text: string) => void
  clearNotifications: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DBShape>(loadLocal)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    let active = true
    void (async () => {
      const results = await Promise.all(loaders.map(async loader => {
        const { data, error } = await supabase!.from(loader.table).select('*')
        if (error) { console.warn(`[WeavrCRM] Could not load ${loader.table}:`, error.message); return null }
        return { key: loader.key, rows: (data ?? []).map(loader.map) }
      }))
      const anyRows = results.some(r => r && r.rows.length > 0)
      if (anyRows && active) {
        const next = { ...seed } as Row
        results.forEach(r => { if (r) next[r.key] = r.rows })
        setDb(next as DBShape)
      }
      if (active) setLoading(false)
    })()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (loading) return
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(db)) } catch { /* storage unavailable */ }
  }, [db, loading])

  const addContact = (input: Omit<Contact, 'id'>) => {
    const row: Contact = { id: uid(), ...input }
    setDb({ ...db, contacts: [row, ...db.contacts] })
    push('contacts', row)
  }
  const removeContact = (id: ID) => {
    setDb({ ...db, contacts: db.contacts.filter(c => c.id !== id) })
    drop('contacts', id)
  }

  const addTask = (input: Omit<Task, 'id'>) => {
    const row: Task = { id: uid(), ...input }
    setDb({ ...db, tasks: [row, ...db.tasks] })
    push('tasks', row)
  }
  const toggleTask = (id: ID) => {
    const next = db.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    setDb({ ...db, tasks: next })
    const updated = next.find(t => t.id === id)
    if (updated) push('tasks', updated)
  }
  const removeTask = (id: ID) => {
    setDb({ ...db, tasks: db.tasks.filter(t => t.id !== id) })
    drop('tasks', id)
  }

  const addLead = (input: Omit<Lead, 'id'>) => {
    const row: Lead = { id: uid(), ...input }
    setDb({ ...db, leads: [row, ...db.leads] })
    push('leads', row)
  }
  const moveLead = (id: ID, stage: Stage) => {
    const next = db.leads.map(l => l.id === id ? { ...l, stage } : l)
    setDb({ ...db, leads: next })
    const updated = next.find(l => l.id === id)
    if (updated) push('leads', updated)
  }
  const removeLead = (id: ID) => {
    setDb({ ...db, leads: db.leads.filter(l => l.id !== id) })
    drop('leads', id)
  }

  const addAppointment = (input: Omit<Appointment, 'id'>) => {
    const row: Appointment = { id: uid(), ...input }
    setDb({ ...db, appointments: [...db.appointments, row] })
    push('appointments', { id: row.id, title: row.title, with_person: row.withPerson, date: row.date, time: row.time, type: row.type, color: row.color })
  }
  const removeAppointment = (id: ID) => {
    setDb({ ...db, appointments: db.appointments.filter(a => a.id !== id) })
    drop('appointments', id)
  }

  const readMail = (id: ID) => {
    const next = db.inbox.map((m: Mail) => m.id === id ? { ...m, unread: false } : m)
    setDb({ ...db, inbox: next })
    const updated = next.find(m => m.id === id)
    if (updated) push('inbox_messages', { id: updated.id, sender: updated.from, subject: updated.subject, preview: updated.preview, body: updated.body, time: updated.time, unread: false })
  }
  const removeMail = (id: ID) => {
    setDb({ ...db, inbox: db.inbox.filter(m => m.id !== id) })
    drop('inbox_messages', id)
  }

  const sendMessage = (threadId: ID, text: string) => {
    const thread = db.chatThreads.find(c => c.id === threadId)
    if (!thread || !text.trim()) return
    const updated = {
      ...thread,
      messages: [...thread.messages, { id: uid(), author: 'Me', text: text.trim(), time: 'Just now', mine: true }],
    }
    setDb({ ...db, chatThreads: db.chatThreads.map(c => c.id === threadId ? updated : c) })
    push('chat_threads', { id: updated.id, name: updated.name, status: updated.status, messages: updated.messages })
  }

  const clearNotifications = () => {
    db.notifications.forEach(n => drop('notifications', n.id))
    setDb({ ...db, notifications: [] })
  }

  const value: StoreValue = {
    db, loading, source: supabase ? 'supabase' : 'local',
    addContact, removeContact, addTask, toggleTask, removeTask,
    addLead, moveLead, removeLead, addAppointment, removeAppointment,
    readMail, removeMail, sendMessage, clearNotifications,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
