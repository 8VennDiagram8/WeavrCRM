import { useMemo, useState, type FormEvent } from 'react'
import { Plus, Search, Trash2, UserRoundCheck, UserRoundX, UsersRound } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, Field, Modal, PageHead, Tag } from '../components/ui'
import type { MemberRole } from '../types'

const ROLES: MemberRole[] = ['Founder', 'Admin', 'Manager', 'Member']

export function AllUsers() {
  const { db, addMember, removeMember } = useStore()
  const { notify } = useToast()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<MemberRole>('Member')

  const list = useMemo(() => {
    const q = query.toLowerCase()
    return db.members.filter(m => !q || [m.name, m.email, m.role].some(v => v.toLowerCase().includes(q)))
  }, [db.members, query])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    addMember({ name: name.trim(), email: email.trim(), role, active: true })
    notify('Member added', 'good')
    setName(''); setEmail(''); setRole('Member'); setAdding(false)
  }

  return (
    <div className="animate-rise">
      <PageHead
        title="All Users"
        subtitle={`${db.members.length} ${db.members.length === 1 ? 'member' : 'members'} in your workspace`}
        actions={<Button variant="accent" size="sm" onClick={() => setAdding(true)}><Plus size={14} /> Add member</Button>}
      />

      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Card className="p-[18px]">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-line bg-volt/10 text-volt"><UsersRound size={18} /></span><div><div className="text-[24px] font-extrabold leading-none">{db.members.length}</div><div className="mt-1 text-[11px] text-muted">Total members</div></div></div>
        </Card>
        <Card className="p-[18px]">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-line bg-good/10 text-good"><UserRoundCheck size={18} /></span><div><div className="text-[24px] font-extrabold leading-none">{db.members.filter(m => m.active).length}</div><div className="mt-1 text-[11px] text-muted">Active</div></div></div>
        </Card>
        <Card className="p-[18px]">
          <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-[10px] border border-line bg-warn/10 text-warn"><UserRoundX size={18} /></span><div><div className="text-[24px] font-extrabold leading-none">{db.members.filter(m => !m.active).length}</div><div className="mt-1 text-[11px] text-muted">Inactive</div></div></div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHead
          title="Workspace members"
          subtitle="Everyone with access to this workspace"
          right={
            <label className="flex h-[34px] w-[240px] max-w-full items-center gap-2 rounded-[10px] border border-line bg-panel px-3 text-muted focus-within:border-line-strong">
              <Search size={15} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search members..." className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-muted2" />
            </label>
          }
        />
        {list.length ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                  {['Name', 'Email', 'Role', 'Status', ''].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {list.map(m => (
                  <tr key={m.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                    <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={m.name} /><span className="text-[12.5px] font-semibold">{m.name}</span></div></td>
                    <td className="px-5 py-3 text-[12.5px] text-muted">{m.email}</td>
                    <td className="px-5 py-3"><Tag tone={m.role === 'Founder' ? 'volt' : m.role === 'Admin' ? 'blue' : 'gray'}>{m.role}</Tag></td>
                    <td className="px-5 py-3"><Tag tone={m.active ? 'green' : 'gray'}>{m.active ? 'Active' : 'Inactive'}</Tag></td>
                    <td className="px-5 py-3">
                      <button className="rounded-md border border-line p-1.5 text-muted hover:text-bad" onClick={() => { removeMember(m.id); notify('Member removed') }} aria-label="Remove member"><Trash2 size={13} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>{query ? `No members match “${query}”.` : 'No members yet. Add one to get started.'}</Empty>}
      </Card>

      {adding && (
        <Modal
          title="Add member"
          onClose={() => setAdding(false)}
          footer={<>
            <Button onClick={() => setAdding(false)}>Cancel</Button>
            <Button variant="accent" type="submit" form="member-form">Add member</Button>
          </>}
        >
          <form id="member-form" onSubmit={submit}>
            <Field label="Full name"><input className="input" autoFocus required value={name} onChange={e => setName(e.target.value)} /></Field>
            <Field label="Email address"><input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></Field>
            <Field label="Role"><select className="input" value={role} onChange={e => setRole(e.target.value as MemberRole)}>{ROLES.map(r => <option key={r}>{r}</option>)}</select></Field>
          </form>
        </Modal>
      )}
    </div>
  )
}
