import { useMemo, useState } from 'react'
import { Download, Search, Trash2, UserPlus } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, PageHead, Tag, statusTone } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'
import { downloadCSV } from '../lib/utils'

export function Contacts() {
  const { db, removeContact } = useStore()
  const { notify } = useToast()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState<CreateKind | null>(null)

  const list = useMemo(() => {
    const q = query.toLowerCase()
    return db.contacts.filter(c => !q || [c.name, c.company, c.email, c.status].some(v => v.toLowerCase().includes(q)))
  }, [db.contacts, query])

  return (
    <div className="animate-rise">
      <PageHead
        title="Contacts"
        subtitle={`${db.contacts.length} people in your network`}
        actions={<>
          <Button size="sm" onClick={() => {
            downloadCSV('weavrcrm-contacts.csv', [
              ['Name', 'Company', 'Email', 'Phone', 'Status', 'Tag'],
              ...list.map(c => [c.name, c.company, c.email, c.phone, c.status, c.tag]),
            ])
            notify('Contacts exported', 'good')
          }}><Download size={14} /> Export</Button>
          <Button variant="accent" size="sm" onClick={() => setAdding('contact')}><UserPlus size={14} /> Add contact</Button>
        </>}
      />

      <Card className="overflow-hidden">
        <CardHead
          title="All contacts"
          subtitle="Manage and search your relationships"
          right={
            <label className="flex h-[34px] w-[240px] max-w-full items-center gap-2 rounded-[10px] border border-line bg-panel px-3 text-muted focus-within:border-line-strong">
              <Search size={15} />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search contacts..." className="w-full bg-transparent text-xs text-ink outline-none placeholder:text-muted2" />
            </label>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                {['Name', 'Company', 'Email', 'Phone', 'Status', ''].map((h, i) => <th key={i} className="whitespace-nowrap px-5 py-3">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map(c => (
                <tr key={c.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                  <td className="px-5 py-3"><div className="flex items-center gap-3"><Avatar name={c.name} /><div><div className="text-[12.5px] font-semibold">{c.name}</div><div className="text-[10.5px] text-muted">{c.tag}</div></div></div></td>
                  <td className="px-5 py-3 text-[12.5px]">{c.company}</td>
                  <td className="px-5 py-3 text-[12.5px] text-muted">{c.email}</td>
                  <td className="px-5 py-3 text-[12.5px] text-muted">{c.phone}</td>
                  <td className="px-5 py-3"><Tag tone={statusTone(c.status)}>{c.status}</Tag></td>
                  <td className="px-5 py-3">
                    <button className="rounded-md border border-line p-1.5 text-muted hover:text-bad" onClick={() => { removeContact(c.id); notify('Contact removed') }} aria-label="Delete contact"><Trash2 size={13} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="px-5 py-10 text-center text-xs text-muted">No contacts match “{query}”.</div>}
        </div>
      </Card>

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
