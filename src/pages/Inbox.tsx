import { useState } from 'react'
import { Mail, Pencil, Send, Trash2 } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty } from '../components/ui'
import { CreateModal, type CreateKind } from '../components/CreateModal'

export function Inbox() {
  const { db, readMail, removeMail } = useStore()
  const { notify } = useToast()
  const [selected, setSelected] = useState(db.inbox[0]?.id ?? '')
  const [composing, setComposing] = useState<CreateKind | null>(null)
  const mail = db.inbox.find(m => m.id === selected) ?? db.inbox[0]

  const open = (id: string) => { setSelected(id); readMail(id) }

  return (
    <div className="animate-rise grid gap-4 lg:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <CardHead
          title="Inbox"
          subtitle={`${db.inbox.filter(m => m.unread).length} unread messages`}
          right={<Button size="icon" onClick={() => setComposing('compose')} aria-label="Compose"><Pencil size={15} /></Button>}
        />
        <div className="max-h-[640px] overflow-y-auto">
          {db.inbox.length ? db.inbox.map(m => (
            <button
              key={m.id}
              onClick={() => open(m.id)}
              className={`flex w-full gap-3 border-b border-line px-4 py-3 text-left last:border-0 hover:bg-volt/[0.06] ${mail?.id === m.id ? 'bg-volt/10 shadow-[inset_3px_0_0_var(--accent)]' : ''}`}
            >
              <Avatar name={m.from} size={28} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                  <span className="truncate">{m.from}</span>
                  {m.unread && <span className="h-[7px] w-[7px] flex-none rounded-full bg-volt" />}
                  <span className="ml-auto flex-none text-[10px] font-normal text-muted2">{m.time}</span>
                </div>
                <div className="mt-0.5 truncate text-xs text-ink2">{m.subject}</div>
                <div className="mt-0.5 truncate text-[11px] text-muted">{m.preview}</div>
              </div>
            </button>
          )) : <Empty>Your inbox is empty.</Empty>}
        </div>
      </Card>

      <Card className="overflow-hidden">
        {mail ? (
          <div className="p-6">
            <div className="flex items-center gap-3">
              <Avatar name={mail.from} />
              <div className="min-w-0">
                <div className="text-[12.5px] font-semibold">{mail.from}</div>
                <div className="text-[11px] text-muted">to me</div>
              </div>
              <div className="ml-auto flex gap-2">
                <Button size="sm" onClick={() => setComposing('compose')}><Send size={14} /> Reply</Button>
                <Button size="icon" onClick={() => { removeMail(mail.id); setSelected(''); notify('Message deleted') }} aria-label="Delete"><Trash2 size={15} /></Button>
              </div>
            </div>
            <h3 className="mt-5 text-[18px] font-bold">{mail.subject}</h3>
            <div className="mt-1 text-[11.5px] text-muted">{mail.time} · Received</div>
            <div className="mt-6 whitespace-pre-line text-[13px] leading-[1.8] text-ink2">{mail.body}</div>
            <div className="mt-7">
              <Button variant="accent" size="sm" onClick={() => setComposing('compose')}><Send size={14} /> Send reply</Button>
            </div>
          </div>
        ) : (
          <div className="grid h-full min-h-[300px] place-items-center text-muted"><div className="flex flex-col items-center gap-3"><Mail size={30} /><span className="text-xs">Select a message to read.</span></div></div>
        )}
      </Card>
      <CreateModal kind={composing} onClose={() => setComposing(null)} />
    </div>
  )
}
