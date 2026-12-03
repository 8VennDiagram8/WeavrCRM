import type { ContactStatus, Mail, MailCategory, Priority, Stage } from '../types'

export const uid = () => Math.random().toString(36).slice(2, 10)
export const money = (n: number) => '$' + Math.round(n).toLocaleString('en-US')
export const isoDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const todayISO = () => isoDate(new Date())

export function downloadCSV(filename: string, rows: Array<Array<string | number>>) {
  const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')

export const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

const AV_COLORS = [
  ['#c6ff00', '#7aa800'], ['#7fd1ff', '#3f8fb8'], ['#ffcf5c', '#c78f1e'],
  ['#ff9ec4', '#c25283'], ['#a99bff', '#6b5fc4'], ['#7ee2a8', '#3f9e6c'],
]

export function avatarGradient(name: string) {
  let hash = 0
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) >>> 0
  const [a, b] = AV_COLORS[hash % AV_COLORS.length]
  return `linear-gradient(135deg, ${a}, ${b})`
}

export const PROCESS_JOBS = [
  'Mats & Linens', 'Tires & Wheels', 'Door Jambs', 'Pre-vac', 'Blowout',
  'Shampoo', 'Vacuum', 'Wipedown', 'Glass & Touchups', 'Full Wash & Coat',
  'Drying & Touchups', 'Cleanup & Payment',
] as const

export const STAGES: Stage[] = ['New', 'Qualified', 'Proposal', 'Won']
export const PRIORITIES: Priority[] = ['high', 'medium', 'low']
export const CONTACT_STATUSES: ContactStatus[] = ['Customer', 'Lead', 'Prospect']

export const MAIL_BASE_CATEGORIES: MailCategory[] = ['Inbox', 'Work', 'Personal', 'Updates']

export function mailCategories(db: { inbox: Mail[]; mailCategories: MailCategory[] }): MailCategory[] {
  const used = Array.from(new Set(db.inbox.map(m => m.category).filter(c => c)))
  const merged = Array.from(new Set([...MAIL_BASE_CATEGORIES, ...used, ...db.mailCategories.filter(c => c)]))
  return merged.filter(c => c && c !== 'All' && c !== 'Unread')
}

export const NAV = [
  { group: '', items: [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'inbox', label: 'Inbox', icon: 'inbox' },
  ] },
  { group: 'Internal Ops', items: [
    { id: 'dashboard', label: 'Dashboard', icon: 'layout-grid' },
    { id: 'tasks', label: 'Tasks', icon: 'list-checks' },
    { id: 'chat', label: 'Team Chat', icon: 'messages-square' },
    { id: 'training', label: 'Training', icon: 'graduation-cap' },
  ] },
  { group: 'Field Ops', items: [
    { id: 'contacts', label: 'Contacts', icon: 'users' },
    { id: 'leads', label: 'Leads', icon: 'target' },
    { id: 'appointments', label: 'Appointments', icon: 'calendar-days' },
  ] },
  { group: 'Admin', items: [
    { id: 'reports', label: 'Reports', icon: 'chart-no-axes-column-increasing' },
    { id: 'budgets', label: 'Budgets', icon: 'wallet' },
    { id: 'settings', label: 'Settings', icon: 'settings' },
  ] },
  { group: 'Founder', items: [
    { id: 'founder-dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { id: 'all-users', label: 'All Users', icon: 'users-round' },
    { id: 'user-feedback', label: 'User Feedback', icon: 'message-square-text' },
    { id: 'admin', label: 'Admin Control', icon: 'shield-check' },
  ] },
] as const

export const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  home: { title: 'Home', subtitle: 'Your workspace at a glance' },
  inbox: { title: 'Inbox', subtitle: 'Your messages and updates' },
  dashboard: { title: 'Dashboard', subtitle: 'Analytics & performance overview' },
  tasks: { title: 'Tasks', subtitle: 'Stay on top of your work' },
  chat: { title: 'Team Chat', subtitle: 'Collaborate with your team' },
  training: { title: 'Training', subtitle: 'Grow your skills' },
  contacts: { title: 'Contacts', subtitle: 'Manage your relationships' },
  leads: { title: 'Leads', subtitle: 'Track your sales pipeline' },
  appointments: { title: 'Appointments', subtitle: 'Your schedule at a glance' },
  reports: { title: 'Reports', subtitle: 'Insights & analytics' },
  budgets: { title: 'Budgets', subtitle: 'Track spending and forecasts' },
  settings: { title: 'Settings', subtitle: 'Configure your workspace' },
  account: { title: 'Your Account', subtitle: 'Your profile and working hours' },
  'founder-dashboard': { title: 'Dashboard', subtitle: 'Founder overview of your workspace' },
  'all-users': { title: 'All Users', subtitle: 'Manage workspace members' },
  'user-feedback': { title: 'User Feedback', subtitle: 'Listen to what your users are saying' },
  admin: { title: 'Admin Control', subtitle: 'Full access to every member and record' },
}
