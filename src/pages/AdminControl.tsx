import { useState } from 'react'
import { MessageSquareText, Search, ShieldCheck, Trash2, UsersRound } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, Modal, PageHead, StatCard, Tag } from '../components/ui'
import { useStore } from '../data/store'
import { useIsAdmin } from '../lib/admin'
import type { DBShape, ID } from '../types'

type AnyRow = Record<string, any>

interface Section {
  key: keyof DBShape
  label: string
  title: (row: AnyRow) => string
  subtitle?: (row: AnyRow) => string
  owner?: (row: AnyRow) => string
  remove: (id: ID) => void
  /** Rows that must never be deleted from this screen (e.g. your own account). */
  locked?: (row: AnyRow) => boolean
}

export function AdminControl() {
  const { db, removeThread, removeContact, removeLead, removeTask, removeMail, removeAppointment,
    removeBudget, removeFeedback, removeMember, removeVendor, removeService, removeCurriculum,
    removeLesson, removeCategory, removeAssignment, removeRequest, removeQuote, removeWorkSession } = useStore()
  const { email } = useAuth()
  const isAdmin = useIsAdmin()
  const { notify } = useToast()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState<{ section: Section; row: AnyRow } | null>(null)

  const sections: Section[] = [
    {
      key: 'chatThreads', label: 'Chats', title: r => String(r.name ?? ''),
      subtitle: r => `${Array.isArray(r.messages) ? r.messages.length : 0} messages`,
      owner: r => r.ownerEmail || db.members.find(m => m.name === r.name)?.email || 'Shared',
      remove: removeThread,
    },
    { key: 'contacts', label: 'Contacts', title: r => String(r.name ?? ''), subtitle: r => String(r.company ?? ''), remove: removeContact },
    { key: 'leads', label: 'Deals', title: r => String(r.company ?? ''), subtitle: r => String(r.name ?? ''), owner: r => String(r.owner ?? ''), remove: removeLead },
    { key: 'tasks', label: 'Tasks', title: r => String(r.title ?? ''), owner: r => String(r.assignee ?? ''), remove: removeTask },
    { key: 'inbox', label: 'Mail', title: r => String(r.subject ?? ''), owner: r => String(r.from ?? ''), remove: removeMail },
    { key: 'appointments', label: 'Appointments', title: r => String(r.title ?? ''), owner: r => String(r.withPerson ?? ''), remove: removeAppointment },
    { key: 'budgets', label: 'Budgets', title: r => String(r.name ?? ''), remove: removeBudget },
    { key: 'feedback', label: 'Feedback', title: r => String(r.message ?? ''), owner: r => String(r.author ?? ''), remove: removeFeedback },
    { key: 'requests', label: 'Lead requests', title: r => String(r.name ?? ''), owner: r => String(r.contact ?? ''), remove: removeRequest },
    { key: 'quotes', label: 'Quotes', title: r => String(r.name ?? ''), owner: r => String(r.contact ?? ''), remove: removeQuote },
    { key: 'vendors', label: 'Vendors', title: r => String(r.name ?? ''), remove: removeVendor },
    { key: 'services', label: 'Services', title: r => String(r.name ?? ''), remove: removeService },
    { key: 'curricula', label: 'Curricula', title: r => String(r.name ?? ''), remove: removeCurriculum },
    { key: 'lessons', label: 'Lessons', title: r => String(r.title ?? ''), remove: removeLesson },
    { key: 'categories', label: 'Training categories', title: r => String(r.name ?? ''), remove: removeCategory },
    { key: 'assignments', label: 'Assignments', title: r => String(r.title ?? ''), owner: r => String(r.member ?? ''), remove: removeAssignment },
    { key: 'workSessions', label: 'Work sessions', title: r => new Date(r.checkIn).toLocaleString(), remove: removeWorkSession },
    {
      key: 'members', label: 'Members', title: r => String(r.name ?? ''), subtitle: r => String(r.email ?? ''),
      owner: r => String(r.role ?? ''), remove: removeMember,
      locked: r => String(r.email ?? '').toLowerCase() === (email ?? '').toLowerCase(),
    },
  ]

  const all = sections.flatMap(section => (db[section.key] as unknown as AnyRow[]).map(row => ({ section, row })))
  const q = query.trim().toLowerCase()
  const rows = all.filter(({ section, row }) => {
    if (filter !== 'all' && section.key !== filter) return false
    if (!q) return true
    return [section.label, section.title(row), section.subtitle?.(row) ?? '', section.owner?.(row) ?? '']
      .some(value => value.toLowerCase().includes(q))
  })

  const confirmDelete = () => {
    if (!pending) return
    pending.section.remove(pending.row.id)
    notify('Record deleted')
    setPending(null)
  }

  if (!isAdmin) {
    return (
      <div className="animate-rise">
        <PageHead title="Admin Control" subtitle="Restricted to workspace administrators" />
        <Card className="p-10 text-center">
          <ShieldCheck size={30} className="mx-auto text-muted" />
          <p className="mt-3 text-sm font-semibold">Administrator access required</p>
          <p className="mt-1 text-xs text-muted">Only the configured workspace admin can manage every member's data.</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="animate-rise">
      <PageHead
        title="Admin Control"
        subtitle={`Full access to every chat and record in the workspace · signed in as ${email ?? 'admin'}`}
        actions={<Tag tone="volt"><ShieldCheck size={12} /> Administrator</Tag>}
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <StatCard icon={ShieldCheck} label="Records you can manage" value={String(all.length)} foot="Across all members" />
        <StatCard icon={MessageSquareText} tone="blue" label="Chat conversations" value={String(db.chatThreads.length)} foot="Including other members' chats" />
        <StatCard icon={UsersRound} tone="green" label="Workspace members" value={String(db.members.length)} foot="Your own account is protected" />
      </div>

      <Card className="overflow-hidden">
        <CardHead
          title="All workspace content"
          subtitle="Search, filter and delete anything — including content created by other members"
          right={
            <div className="flex flex-wrap items-center justify-end gap-2">
              <label className="flex h-[34px] w-[200px] max-w-full items-center gap-2 rounded-[10px] border border-line bg-panel px-3 text-muted focus-within:border-line-strong">
                <Search size={15} />
                <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search all records..." className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-muted2" />
              </label>
              <select className="input h-[34px] w-[160px] text-xs" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter by type">
                <option value="all">All types</option>
                {sections.map(section => <option key={section.key} value={section.key}>{section.label}</option>)}
              </select>
            </div>
          }
        />
        {rows.length ? (
          <div className="max-h-[620px] overflow-auto">
            <table className="w-full">
              <thead className="sticky top-0 z-10 bg-panel2">
                <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                  {['Type', 'Title', 'Created by / owner', ''].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ section, row }) => {
                  const locked = section.locked?.(row) ?? false
                  return (
                    <tr key={`${section.key}-${row.id}`} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                      <td className="whitespace-nowrap px-5 py-3"><Tag tone="blue">{section.label}</Tag></td>
                      <td className="px-5 py-3">
                        <div className="max-w-[280px] truncate text-[12.5px] font-semibold">{section.title(row)}</div>
                        {section.subtitle && <div className="max-w-[280px] truncate text-[10.5px] text-muted">{section.subtitle(row)}</div>}
                      </td>
                      <td className="max-w-[180px] truncate px-5 py-3 text-[11.5px] text-muted">{section.owner?.(row) || '—'}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          className="rounded-md border border-line p-1.5 text-muted hover:text-bad disabled:cursor-not-allowed disabled:opacity-30"
                          onClick={() => setPending({ section, row })}
                          disabled={locked}
                          title={locked ? 'You cannot delete your own account here' : `Delete ${section.label.toLowerCase()}`}
                          aria-label="Delete record"
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : <Empty>{q || filter !== 'all' ? 'No records match your filters.' : 'Nothing to manage yet.'}</Empty>}
      </Card>

      {pending && (
        <Modal
          title={`Delete ${pending.section.label.toLowerCase()}?`}
          onClose={() => setPending(null)}
          footer={<>
            <Button onClick={() => setPending(null)}>Cancel</Button>
            <Button className="border-bad/40 text-bad" onClick={confirmDelete}><Trash2 size={14} /> Delete</Button>
          </>}
        >
          <p className="text-[12.5px] leading-relaxed text-muted">
            Permanently remove <strong className="text-ink">{pending.section.title(pending.row)}</strong> from the workspace. This cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  )
}
