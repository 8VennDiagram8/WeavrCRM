export type ID = string
export type Stage = 'New' | 'Qualified' | 'Proposal' | 'Won'
export type Priority = 'high' | 'medium' | 'low'
export type ContactStatus = 'Customer' | 'Lead' | 'Prospect'
export type PageId =
  | 'home' | 'inbox' | 'dashboard' | 'tasks' | 'chat' | 'training'
  | 'contacts' | 'leads' | 'appointments' | 'reports' | 'budgets' | 'settings'
  | 'admin'

export interface BillingRecord {
  id: ID
  date: string
  amount: number
  description: string
}

export interface Contact {
  id: ID
  name: string
  company: string
  email: string
  phone: string
  status: ContactStatus
  tag: string
  address: string
  tags: string[]
  notes: string
  assets: string[]
  billingHistory: BillingRecord[]
}

export interface Lead {
  id: ID
  name: string
  company: string
  value: number
  stage: Stage
  owner: string
}

export interface Task {
  id: ID
  title: string
  priority: Priority
  due: string
  done: boolean
  assignee: string
  value: number
  customer: string
}

export type MailCategory = string

export interface Mail {
  id: ID
  from: string
  subject: string
  preview: string
  body: string
  time: string
  unread: boolean
  category: MailCategory
}

export interface ChatMessage {
  id: ID
  author: string
  text: string
  time: string
  mine: boolean
}

export interface ChatThread {
  id: ID
  name: string
  status: 'online' | 'away'
  messages: ChatMessage[]
  /** Email of the member who created the thread; empty for older/shared threads. */
  ownerEmail?: string
}

export type AppointmentStatus = 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled'
export type AppointmentPerformance = 'Pending' | 'Good' | 'Excellent' | 'Needs Attention'

export interface Appointment {
  id: ID
  title: string
  withPerson: string
  date: string
  time: string
  type: 'call' | 'meeting'
  color: string
  value: number
  status: AppointmentStatus
  performance: AppointmentPerformance
  location: string
}

export interface AppNotification {
  id: ID
  text: string
  time: string
  icon: string
}

export interface Course {
  id: ID
  title: string
  desc: string
  progress: number
  color: string
  icon: string
}

export interface Budget {
  id: ID
  name: string
  spent: number
  total: number
}

export type MemberRole = 'Founder' | 'Admin' | 'Manager' | 'Member'
export type FeedbackStatus = 'New' | 'Reviewed' | 'Planned' | 'Closed'

export interface Member {
  id: ID
  name: string
  email: string
  role: MemberRole
  active: boolean
}

export interface Feedback {
  id: ID
  author: string
  type: 'Idea' | 'Bug' | 'Praise' | 'Question'
  message: string
  status: FeedbackStatus
  createdAt: string
}

export interface ProcessLog {
  id: ID
  job: string
  startedAt: string
  endedAt: string | null
  durationMs: number | null
}

export interface Vendor {
  id: ID
  name: string
  contact: string
  email: string
  phone: string
  category: string
}

export interface Service {
  id: ID
  name: string
  description: string
  price: number
  duration: string
  active: boolean
}

export interface Curriculum {
  id: ID
  name: string
  description: string
  level: string
}

export interface Lesson {
  id: ID
  title: string
  course: string
  duration: string
  completed: boolean
}

export interface TrainingCategory {
  id: ID
  name: string
  description: string
}

export type AssignmentStatus = 'Assigned' | 'In Progress' | 'Done'

export interface Assignment {
  id: ID
  title: string
  member: string
  due: string
  status: AssignmentStatus
}

export type RequestStatus = 'New' | 'Contacted' | 'Converted' | 'Closed'
export type QuoteStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected'

export interface LeadRequest {
  id: ID
  name: string
  contact: string
  status: RequestStatus
  source: string
  date: string
}

export interface Quote {
  id: ID
  name: string
  contact: string
  status: QuoteStatus
  value: number
  date: string
}

export interface WorkSession {
  id: ID
  checkIn: string
  checkOut: string | null
  hours: number | null
  proofName: string | null
  proofUrl: string | null
}

export interface DBShape {
  contacts: Contact[]
  leads: Lead[]
  tasks: Task[]
  inbox: Mail[]
  mailCategories: MailCategory[]
  chatThreads: ChatThread[]
  appointments: Appointment[]
  notifications: AppNotification[]
  training: Course[]
  budgets: Budget[]
  members: Member[]
  feedback: Feedback[]
  navVisibility: Record<string, boolean>
  processLogs: ProcessLog[]
  vendors: Vendor[]
  services: Service[]
  curricula: Curriculum[]
  lessons: Lesson[]
  categories: TrainingCategory[]
  assignments: Assignment[]
  requests: LeadRequest[]
  quotes: Quote[]
  workSessions: WorkSession[]
}
