import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { readDemoSession } from '../auth/demo'
import { demoDB } from './demo'
import { emptyDB } from './empty'
import { supabase } from '../lib/supabase'
import { uid } from '../lib/utils'
import type {
  Appointment, Assignment, AssignmentStatus, Budget, Contact, Curriculum, DBShape, Feedback, FeedbackStatus, ID, Lead, LeadRequest, Lesson, Mail, MailCategory, Member, ProcessLog, Quote, QuoteStatus, RequestStatus, Service, Stage, Task, TrainingCategory, Vendor, WorkSession,
} from '../types'
import type { ChatThread } from '../types'

const LOCAL_KEY = 'weavrcrm_v2'
const DEMO_KEY = 'weavrcrm_demo_v2'

function loadLocal(key: string, fallback: () => DBShape = emptyDB): DBShape {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return { ...fallback(), ...JSON.parse(raw) } as DBShape
  } catch { /* corrupted storage — start with a blank workspace */ }
  return fallback()
}

type Row = Record<string, any>
type Loader = { key: keyof DBShape; table: string; map: (r: Row) => unknown }

const loaders: Loader[] = [
  { key: 'contacts', table: 'contacts', map: r => ({
    id: r.id, name: r.name, company: r.company, email: r.email, phone: r.phone,
    status: r.status, tag: r.tag, address: r.address || '', notes: r.notes || '',
    tags: Array.isArray(r.tags) ? r.tags : [], assets: Array.isArray(r.assets) ? r.assets : [],
    billingHistory: Array.isArray(r.billing_history) ? r.billing_history : [],
  }) },
  { key: 'leads', table: 'leads', map: r => ({ id: r.id, name: r.name, company: r.company, value: Number(r.value), stage: r.stage, owner: r.owner }) },
  { key: 'tasks', table: 'tasks', map: r => ({ id: r.id, title: r.title, priority: r.priority, due: r.due, done: r.done, assignee: r.assignee, value: Number(r.value) || 0, customer: r.customer || '' }) },
  { key: 'inbox', table: 'inbox_messages', map: r => ({ id: r.id, from: r.sender, subject: r.subject, preview: r.preview, body: r.body, time: r.time, unread: r.unread, category: r.category || 'Inbox' }) },
  { key: 'chatThreads', table: 'chat_threads', map: r => ({ id: r.id, name: r.name, status: r.status, messages: r.messages ?? [], ownerEmail: r.owner_email || undefined }) },
  { key: 'appointments', table: 'appointments', map: r => ({ id: r.id, title: r.title, withPerson: r.with_person, date: r.date, time: r.time, type: r.type, color: r.color, value: Number(r.value) || 0, status: r.status || 'Scheduled', performance: r.performance || 'Pending', location: r.location || '' }) },
  { key: 'notifications', table: 'notifications', map: r => ({ id: r.id, text: r.text, time: r.time, icon: r.icon }) },
  { key: 'training', table: 'training_courses', map: r => ({ id: r.id, title: r.title, desc: r.description, progress: r.progress, color: r.color, icon: r.icon }) },
  { key: 'budgets', table: 'budgets', map: r => ({ id: r.id, name: r.name, spent: Number(r.spent), total: Number(r.total) }) },
  { key: 'members', table: 'workspace_members', map: r => ({ id: r.id, name: r.name, email: r.email, role: r.role, active: r.active }) },
  { key: 'feedback', table: 'user_feedback', map: r => ({ id: r.id, author: r.author, type: r.type, message: r.message, status: r.status, createdAt: r.created_at }) },
  { key: 'processLogs', table: 'process_logs', map: r => ({ id: r.id, job: r.job, startedAt: r.started_at, endedAt: r.ended_at, durationMs: r.duration_ms == null ? null : Number(r.duration_ms) }) },
  { key: 'vendors', table: 'vendors', map: r => ({ id: r.id, name: r.name, contact: r.contact, email: r.email, phone: r.phone, category: r.category }) },
  { key: 'services', table: 'services', map: r => ({ id: r.id, name: r.name, description: r.description, price: Number(r.price), duration: r.duration, active: r.active }) },
  { key: 'curricula', table: 'curricula', map: r => ({ id: r.id, name: r.name, description: r.description, level: r.level }) },
  { key: 'lessons', table: 'lessons', map: r => ({ id: r.id, title: r.title, course: r.course, duration: r.duration, completed: r.completed }) },
  { key: 'categories', table: 'training_categories', map: r => ({ id: r.id, name: r.name, description: r.description }) },
  { key: 'assignments', table: 'assignments', map: r => ({ id: r.id, title: r.title, member: r.member, due: r.due, status: r.status }) },
  { key: 'requests', table: 'lead_requests', map: r => ({ id: r.id, name: r.name, contact: r.contact, status: r.status, source: r.source, date: r.date }) },
  { key: 'quotes', table: 'quotes', map: r => ({ id: r.id, name: r.name, contact: r.contact, status: r.status, value: Number(r.value), date: r.date }) },
  { key: 'workSessions', table: 'work_sessions', map: r => ({ id: r.id, checkIn: r.check_in, checkOut: r.check_out, hours: r.hours == null ? null : Number(r.hours), proofName: r.proof_name, proofUrl: r.proof_url }) },
]

function remotePush(table: string, row: Row) {
  if (!supabase) return
  void supabase.from(table).upsert(row).then(({ error }) => {
    if (error) console.warn(`[WeavrCRM] Could not sync ${table}:`, error.message)
  })
}

function remoteDrop(table: string, id: ID) {
  if (!supabase) return
  void supabase.from(table).delete().eq('id', id).then(({ error }) => {
    if (error) console.warn(`[WeavrCRM] Could not delete from ${table}:`, error.message)
  })
}

interface StoreValue {
  db: DBShape
  loading: boolean
  source: 'supabase' | 'local'
  resetDemo: () => void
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
  setMailCategory: (id: ID, category: MailCategory) => void
  sendMessage: (threadId: ID, text: string) => void
  clearNotifications: () => void
  advanceCourse: (id: ID) => void
  addBudget: (input: Omit<Budget, 'id'>) => void
  removeBudget: (id: ID) => void
  addMail: (input: Omit<Mail, 'id'>) => void
  addMailCategory: (category: string) => void
  removeMailCategory: (category: string) => void
  addThread: (name: string, ownerEmail?: string) => ID
  removeThread: (id: ID) => void
  addMember: (input: Omit<Member, 'id'>) => void
  removeMember: (id: ID) => void
  addFeedback: (input: Omit<Feedback, 'id'>) => void
  updateFeedbackStatus: (id: ID, status: FeedbackStatus) => void
  removeFeedback: (id: ID) => void
  setNavVisibility: (visibility: Record<string, boolean>) => void
  startProcess: (job: string) => void
  stopProcess: (job: string) => void
  addVendor: (input: Omit<Vendor, 'id'>) => void
  removeVendor: (id: ID) => void
  addService: (input: Omit<Service, 'id'>) => void
  removeService: (id: ID) => void
  addCurriculum: (input: Omit<Curriculum, 'id'>) => void
  removeCurriculum: (id: ID) => void
  addLesson: (input: Omit<Lesson, 'id'>) => void
  toggleLesson: (id: ID) => void
  removeLesson: (id: ID) => void
  addCategory: (input: Omit<TrainingCategory, 'id'>) => void
  removeCategory: (id: ID) => void
  addAssignment: (input: Omit<Assignment, 'id'>) => void
  setAssignmentStatus: (id: ID, status: AssignmentStatus) => void
  removeAssignment: (id: ID) => void
  addRequest: (input: Omit<LeadRequest, 'id'>) => void
  setRequestStatus: (id: ID, status: RequestStatus) => void
  removeRequest: (id: ID) => void
  addQuote: (input: Omit<Quote, 'id'>) => void
  setQuoteStatus: (id: ID, status: QuoteStatus) => void
  removeQuote: (id: ID) => void
  checkIn: () => void
  checkOut: (proofName: string, proofUrl: string) => void
  removeWorkSession: (id: ID) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const { mode, session, loading: authLoading, isDemo } = useAuth()
  const [db, setDb] = useState<DBShape>(() =>
    readDemoSession() ? loadLocal(DEMO_KEY, demoDB) : loadLocal(LOCAL_KEY))
  const [loading, setLoading] = useState(true)
  const authenticated = mode === 'supabase' && Boolean(session) && !isDemo

  // Demo mode is a local sandbox: it never reads from or writes to Supabase.
  const push = (table: string, row: Row) => { if (authenticated) remotePush(table, row) }
  const drop = (table: string, id: ID) => { if (authenticated) remoteDrop(table, id) }

  const resetDemo = () => {
    if (!isDemo) return
    const fresh = demoDB()
    setDb(fresh)
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(fresh)) } catch { /* storage unavailable */ }
  }

  useEffect(() => {
    if (authLoading) return
    if (isDemo) { setDb(loadLocal(DEMO_KEY, demoDB)); setLoading(false); return }
    if (mode === 'local') { setDb(loadLocal(LOCAL_KEY)); setLoading(false); return }
    if (!session) { setDb(emptyDB()); setLoading(false); return }

    let active = true
    void (async () => {
      const results = await Promise.all(loaders.map(async loader => {
        const { data, error } = await supabase!.from(loader.table).select('*')
        if (error) { console.warn(`[WeavrCRM] Could not load ${loader.table}:`, error.message); return null }
        return { key: loader.key, rows: (data ?? []).map(loader.map) }
      }))
      if (active) {
        const next = emptyDB() as unknown as Row
        results.forEach(r => { if (r) next[r.key] = r.rows })
        setDb(next as DBShape)
        setLoading(false)
      }
    })()
    return () => { active = false }
  }, [authLoading, mode, session, isDemo])

  useEffect(() => {
    if (loading) return
    if (isDemo) {
      try { localStorage.setItem(DEMO_KEY, JSON.stringify(db)) } catch { /* storage unavailable */ }
      return
    }
    if (mode === 'supabase' && !session) return
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(db)) } catch { /* storage unavailable */ }
  }, [db, loading, mode, session, isDemo])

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
    if (updated) push('inbox_messages', { id: updated.id, sender: updated.from, subject: updated.subject, preview: updated.preview, body: updated.body, time: updated.time, unread: false, category: updated.category })
  }
  const removeMail = (id: ID) => {
    setDb({ ...db, inbox: db.inbox.filter(m => m.id !== id) })
    drop('inbox_messages', id)
  }
  const setMailCategory = (id: ID, category: MailCategory) => {
    const next = db.inbox.map(m => m.id === id ? { ...m, category } : m)
    setDb({ ...db, inbox: next })
    const updated = next.find(m => m.id === id)
    if (updated) push('inbox_messages', { id: updated.id, sender: updated.from, subject: updated.subject, preview: updated.preview, body: updated.body, time: updated.time, unread: updated.unread, category })
  }

  const sendMessage = (threadId: ID, text: string) => {
    const thread = db.chatThreads.find(c => c.id === threadId)
    if (!thread || !text.trim()) return
    const updated = {
      ...thread,
      messages: [...thread.messages, { id: uid(), author: 'Me', text: text.trim(), time: 'Just now', mine: true }],
    }
    setDb({ ...db, chatThreads: db.chatThreads.map(c => c.id === threadId ? updated : c) })
    push('chat_threads', { id: updated.id, name: updated.name, status: updated.status, messages: updated.messages, owner_email: updated.ownerEmail ?? '' })
  }

  const clearNotifications = () => {
    db.notifications.forEach(n => drop('notifications', n.id))
    setDb({ ...db, notifications: [] })
  }

  const advanceCourse = (id: ID) => {
    const next = db.training.map(c => c.id === id ? { ...c, progress: Math.min(c.progress + 25, 100) } : c)
    setDb({ ...db, training: next })
    const updated = next.find(c => c.id === id)
    if (updated) push('training_courses', { id: updated.id, title: updated.title, description: updated.desc, progress: updated.progress, color: updated.color, icon: updated.icon })
  }

  const addBudget = (input: Omit<Budget, 'id'>) => {
    const row: Budget = { id: uid(), ...input }
    setDb({ ...db, budgets: [...db.budgets, row] })
    push('budgets', row)
  }
  const removeBudget = (id: ID) => {
    setDb({ ...db, budgets: db.budgets.filter(b => b.id !== id) })
    drop('budgets', id)
  }

  const addMail = (input: Omit<Mail, 'id'>) => {
    const row: Mail = { id: uid(), ...input }
    setDb({ ...db, inbox: [row, ...db.inbox] })
    push('inbox_messages', { id: row.id, sender: row.from, subject: row.subject, preview: row.preview, body: row.body, time: row.time, unread: row.unread, category: row.category })
  }

  const addMailCategory = (category: string) => {
    const name = category.trim()
    if (!name) return
    if (db.mailCategories.some(c => c.toLowerCase() === name.toLowerCase())) return
    setDb({ ...db, mailCategories: [...db.mailCategories, name] })
  }

  const removeMailCategory = (category: string) => {
    setDb({ ...db, mailCategories: db.mailCategories.filter(c => c !== category) })
  }

  const addThread = (name: string, ownerEmail?: string) => {
    const row: ChatThread = { id: uid(), name, status: 'online', messages: [], ownerEmail }
    setDb({ ...db, chatThreads: [...db.chatThreads, row] })
    push('chat_threads', { id: row.id, name: row.name, status: row.status, messages: row.messages, owner_email: ownerEmail ?? '' })
    return row.id
  }

  const removeThread = (id: ID) => {
    setDb({ ...db, chatThreads: db.chatThreads.filter(t => t.id !== id) })
    drop('chat_threads', id)
  }

  const addMember = (input: Omit<Member, 'id'>) => {
    const row: Member = { id: uid(), ...input }
    setDb({ ...db, members: [...db.members, row] })
    push('workspace_members', row)
  }
  const removeMember = (id: ID) => {
    setDb({ ...db, members: db.members.filter(m => m.id !== id) })
    drop('workspace_members', id)
  }

  const addFeedback = (input: Omit<Feedback, 'id'>) => {
    const row: Feedback = { id: uid(), ...input }
    setDb({ ...db, feedback: [row, ...db.feedback] })
    push('user_feedback', { id: row.id, author: row.author, type: row.type, message: row.message, status: row.status, created_at: row.createdAt })
  }
  const updateFeedbackStatus = (id: ID, status: FeedbackStatus) => {
    const next = db.feedback.map(f => f.id === id ? { ...f, status } : f)
    setDb({ ...db, feedback: next })
    const updated = next.find(f => f.id === id)
    if (updated) push('user_feedback', { id: updated.id, author: updated.author, type: updated.type, message: updated.message, status: updated.status, created_at: updated.createdAt })
  }
  const removeFeedback = (id: ID) => {
    setDb({ ...db, feedback: db.feedback.filter(f => f.id !== id) })
    drop('user_feedback', id)
  }

  const setNavVisibility = (visibility: Record<string, boolean>) => {
    setDb({ ...db, navVisibility: visibility })
  }

  const startProcess = (job: string) => {
    const row: ProcessLog = { id: uid(), job, startedAt: new Date().toISOString(), endedAt: null, durationMs: null }
    setDb({ ...db, processLogs: [...db.processLogs, row] })
    push('process_logs', { id: row.id, job: row.job, started_at: row.startedAt, ended_at: null, duration_ms: null })
  }

  const stopProcess = (job: string) => {
    const now = new Date()
    const next = db.processLogs.map(log => {
      if (log.job !== job || log.endedAt) return log
      const durationMs = now.getTime() - new Date(log.startedAt).getTime()
      return { ...log, endedAt: now.toISOString(), durationMs }
    })
    setDb({ ...db, processLogs: next })
    const updated = next.find(log => log.job === job && log.endedAt)
    if (updated) push('process_logs', { id: updated.id, job: updated.job, started_at: updated.startedAt, ended_at: updated.endedAt, duration_ms: updated.durationMs })
  }

  const addVendor = (input: Omit<Vendor, 'id'>) => {
    const row: Vendor = { id: uid(), ...input }
    setDb({ ...db, vendors: [...db.vendors, row] })
    push('vendors', row)
  }
  const removeVendor = (id: ID) => {
    setDb({ ...db, vendors: db.vendors.filter(v => v.id !== id) })
    drop('vendors', id)
  }
  const addService = (input: Omit<Service, 'id'>) => {
    const row: Service = { id: uid(), ...input }
    setDb({ ...db, services: [...db.services, row] })
    push('services', row)
  }
  const removeService = (id: ID) => {
    setDb({ ...db, services: db.services.filter(s => s.id !== id) })
    drop('services', id)
  }

  const addCurriculum = (input: Omit<Curriculum, 'id'>) => {
    const row: Curriculum = { id: uid(), ...input }
    setDb({ ...db, curricula: [...db.curricula, row] })
    push('curricula', row)
  }
  const removeCurriculum = (id: ID) => {
    setDb({ ...db, curricula: db.curricula.filter(c => c.id !== id) })
    drop('curricula', id)
  }

  const addLesson = (input: Omit<Lesson, 'id'>) => {
    const row: Lesson = { id: uid(), ...input }
    setDb({ ...db, lessons: [...db.lessons, row] })
    push('lessons', row)
  }
  const toggleLesson = (id: ID) => {
    const next = db.lessons.map(l => l.id === id ? { ...l, completed: !l.completed } : l)
    setDb({ ...db, lessons: next })
    const updated = next.find(l => l.id === id)
    if (updated) push('lessons', updated)
  }
  const removeLesson = (id: ID) => {
    setDb({ ...db, lessons: db.lessons.filter(l => l.id !== id) })
    drop('lessons', id)
  }

  const addCategory = (input: Omit<TrainingCategory, 'id'>) => {
    const row: TrainingCategory = { id: uid(), ...input }
    setDb({ ...db, categories: [...db.categories, row] })
    push('training_categories', row)
  }
  const removeCategory = (id: ID) => {
    setDb({ ...db, categories: db.categories.filter(c => c.id !== id) })
    drop('training_categories', id)
  }

  const addAssignment = (input: Omit<Assignment, 'id'>) => {
    const row: Assignment = { id: uid(), ...input }
    setDb({ ...db, assignments: [...db.assignments, row] })
    push('assignments', row)
  }
  const setAssignmentStatus = (id: ID, status: AssignmentStatus) => {
    const next = db.assignments.map(a => a.id === id ? { ...a, status } : a)
    setDb({ ...db, assignments: next })
    const updated = next.find(a => a.id === id)
    if (updated) push('assignments', updated)
  }
  const removeAssignment = (id: ID) => {
    setDb({ ...db, assignments: db.assignments.filter(a => a.id !== id) })
    drop('assignments', id)
  }

  const addRequest = (input: Omit<LeadRequest, 'id'>) => {
    const row: LeadRequest = { id: uid(), ...input }
    setDb({ ...db, requests: [...db.requests, row] })
    push('lead_requests', row)
  }
  const setRequestStatus = (id: ID, status: RequestStatus) => {
    const next = db.requests.map(r => r.id === id ? { ...r, status } : r)
    setDb({ ...db, requests: next })
    const updated = next.find(r => r.id === id)
    if (updated) push('lead_requests', updated)
  }
  const removeRequest = (id: ID) => {
    setDb({ ...db, requests: db.requests.filter(r => r.id !== id) })
    drop('lead_requests', id)
  }

  const addQuote = (input: Omit<Quote, 'id'>) => {
    const row: Quote = { id: uid(), ...input }
    setDb({ ...db, quotes: [...db.quotes, row] })
    push('quotes', row)
  }
  const setQuoteStatus = (id: ID, status: QuoteStatus) => {
    const next = db.quotes.map(q => q.id === id ? { ...q, status } : q)
    setDb({ ...db, quotes: next })
    const updated = next.find(q => q.id === id)
    if (updated) push('quotes', updated)
  }
  const removeQuote = (id: ID) => {
    setDb({ ...db, quotes: db.quotes.filter(q => q.id !== id) })
    drop('quotes', id)
  }

  const checkIn = () => {
    const row: WorkSession = { id: uid(), checkIn: new Date().toISOString(), checkOut: null, hours: null, proofName: null, proofUrl: null }
    setDb({ ...db, workSessions: [...db.workSessions, row] })
    push('work_sessions', { id: row.id, check_in: row.checkIn, check_out: null, hours: null, proof_name: null, proof_url: null })
  }

  const checkOut = (proofName: string, proofUrl: string) => {
    const open = db.workSessions.find(s => !s.checkOut)
    if (!open) return
    const now = new Date()
    const hours = Math.round(((now.getTime() - new Date(open.checkIn).getTime()) / 3_600_000) * 100) / 100
    const next = db.workSessions.map(s => s.id === open.id ? { ...s, checkOut: now.toISOString(), hours, proofName, proofUrl } : s)
    setDb({ ...db, workSessions: next })
    const updated = next.find(s => s.id === open.id)
    if (updated) push('work_sessions', { id: updated.id, check_in: updated.checkIn, check_out: updated.checkOut, hours: updated.hours, proof_name: updated.proofName, proof_url: updated.proofUrl })
  }

  const removeWorkSession = (id: ID) => {
    setDb({ ...db, workSessions: db.workSessions.filter(s => s.id !== id) })
    drop('work_sessions', id)
  }

  const value: StoreValue = {
    db, loading, source: authenticated ? 'supabase' : 'local',
    resetDemo,
    addContact, removeContact, addTask, toggleTask, removeTask,
    addLead, moveLead, removeLead, addAppointment, removeAppointment,
    readMail, removeMail, setMailCategory, sendMessage, clearNotifications, advanceCourse,
    addBudget, removeBudget, addMail, addMailCategory, removeMailCategory, addThread, removeThread,
    addMember, removeMember, addFeedback, updateFeedbackStatus, removeFeedback,
    setNavVisibility, startProcess, stopProcess,
    addVendor, removeVendor, addService, removeService,
    addCurriculum, removeCurriculum, addLesson, toggleLesson, removeLesson,
    addCategory, removeCategory, addAssignment, setAssignmentStatus, removeAssignment,
    addRequest, setRequestStatus, removeRequest, addQuote, setQuoteStatus, removeQuote,
    checkIn, checkOut, removeWorkSession,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
