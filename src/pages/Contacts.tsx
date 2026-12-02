import { useMemo, useState } from 'react'
import { Download, Eye, Search, Trash2, UserPlus } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, Modal, PageHead, Tag, statusTone } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'
import { downloadCSV, money } from '../lib/utils'
import type { Contact } from '../types'

export function Contacts() {
  const { db, removeContact } = useStore()
  const { notify } = useToast()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState<CreateKind | null>(null)
  const [viewing, setViewing] = useState<Contact | null>(null)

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
                    <div className="flex items-center gap-2">
                      <button className="rounded-md border border-line p-1.5 text-muted hover:text-volt" onClick={() => setViewing(c)} aria-label="View contact"><Eye size={13} /></button>
                      <button className="rounded-md border border-line p-1.5 text-muted hover:text-bad" onClick={() => { removeContact(c.id); notify('Contact removed') }} aria-label="Delete contact"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="px-5 py-10 text-center text-xs text-muted">No contacts match “{query}”.</div>}
        </div>
      </Card>

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)} wide>
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <Avatar name={viewing.name} size={46} />
            <div>
              <div className="text-[13px] font-semibold">{viewing.company}</div>
              <div className="text-[11px] text-muted">{viewing.email} · {viewing.phone}</div>
            </div>
            <div className="ml-auto"><Tag tone={statusTone(viewing.status)}>{viewing.status}</Tag></div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted2">Address</div>
              <div className="mt-1 text-[12.5px]">{viewing.address || '—'}</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted2">Tags</div>
              <div className="mt-1 flex flex-wrap gap-1.5">{viewing.tags.length ? viewing.tags.map(t => <Tag key={t} tone="gray">{t}</Tag>) : '—'}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted2">Assets</div>
              <div className="mt-1 flex flex-wrap gap-1.5">{viewing.assets.length ? viewing.assets.map(a => <Tag key={a} tone="blue">{a}</Tag>) : '—'}</div>
            </div>
            <div className="sm:col-span-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted2">Notes</div>
              <div className="mt-1 whitespace-pre-wrap text-[12.5px]">{viewing.notes || '—'}</div>
            </div>
          </div>
          <div className="mt-5 border-t border-line pt-4">
            <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-muted2">Billing history</div>
            {viewing.billingHistory.length ? (
              <table className="w-full">
                <thead><tr className="border-b border-line text-left text-[10px] text-muted2"><th className="py-2">Date</th><th>Description</th><th className="text-right">Amount</th></tr></thead>
                <tbody>
                  {viewing.billingHistory.map(b => (
                    <tr key={b.id} className="border-b border-line last:border-0 text-[12px]">
                      <td className="py-2 text-muted">{b.date || '—'}</td>
                      <td>{b.description || '—'}</td>
                      <td className="text-right font-semibold text-volt">{money(b.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <Empty>No billing records.</Empty>}
          </div>
        </Modal>
      )}

      <CreateModal kind={adding} onClose={() => setAdding(null)} />
    </div>
  )
}
