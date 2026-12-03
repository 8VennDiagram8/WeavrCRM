import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Plus, Send, Trash2 } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Avatar, Button, Card, CardHead, Empty, Field, Modal } from '../components/ui'
import { useIsAdmin } from '../lib/admin'
import type { ChatThread } from '../types'

export function Chat() {
  const { db, sendMessage, addThread, removeThread } = useStore()
  const { notify } = useToast()
  const { email } = useAuth()
  const isAdmin = useIsAdmin()
  const [active, setActive] = useState(db.chatThreads[0]?.id ?? '')
  const [text, setText] = useState('')
  const [newChatOpen, setNewChatOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const feedRef = useRef<HTMLDivElement>(null)
  const thread = db.chatThreads.find(c => c.id === active) ?? db.chatThreads[0]

  useEffect(() => {
    db.members.forEach(m => {
      if (m.email === email) return
      if (!db.chatThreads.some(t => t.name === m.name)) addThread(m.name, m.email)
    })
  }, [db.members, db.chatThreads, email, addThread])

  // Admins can remove anyone's conversation. Members can remove their own;
  // threads without an owner are legacy shared channels.
  const canDelete = (c: ChatThread) =>
    isAdmin || !c.ownerEmail || c.ownerEmail.toLowerCase() === (email ?? '').toLowerCase()

  useEffect(() => { if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight }, [thread])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !thread) return
    sendMessage(thread.id, text)
    setText('')
    notify('Message sent', 'good')
  }

  const createThread = (e: FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    const id = addThread(newName.trim(), email ?? '')
    setActive(id)
    setNewName('')
    setNewChatOpen(false)
    notify('Conversation started', 'good')
  }

  return (
    <div className="animate-rise grid gap-4 lg:grid-cols-[minmax(220px,270px)_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <CardHead
          title="Conversations"
          subtitle={`${db.chatThreads.length} channels & chats`}
          right={<Button size="icon" onClick={() => setNewChatOpen(true)} aria-label="New chat"><Plus size={15} /></Button>}
        />
        <div className="max-h-[540px] overflow-y-auto">
          {db.chatThreads.map(c => (
            <div key={c.id} className={`flex w-full items-center gap-2 border-b border-line px-4 py-3 last:border-0 ${thread?.id === c.id ? 'bg-volt/10' : ''}`}>
              <button onClick={() => setActive(c.id)} className="flex flex-1 items-center gap-3 text-left hover:bg-volt/[0.06]">
                <Avatar name={c.name} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[12.5px] font-semibold">{c.name}</div>
                  <div className="truncate text-[10.5px] text-muted">{c.messages[c.messages.length - 1]?.text}</div>
                  {isAdmin && c.ownerEmail && <div className="truncate text-[10px] text-muted2">by {c.ownerEmail}</div>}
                </div>
              </button>
              <span className={`h-[7px] w-[7px] flex-none rounded-full ${c.status === 'online' ? 'bg-good' : 'bg-muted2'}`} />
              {canDelete(c) && (
                <button className="text-muted hover:text-bad" onClick={() => { removeThread(c.id); if (active === c.id) setActive(db.chatThreads.find(t => t.id !== c.id)?.id ?? ''); notify('Conversation removed') }} aria-label="Remove conversation"><Trash2 size={13} /></button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {thread ? (
        <Card className="flex h-[620px] flex-col overflow-hidden">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
            <Avatar name={thread.name} />
            <div>
              <div className="text-[13px] font-semibold">{thread.name}</div>
              <div className="flex items-center gap-1.5 text-[10.5px] text-good"><span className="h-1.5 w-1.5 rounded-full bg-good" />{thread.status}</div>
            </div>
            {canDelete(thread) && (
              <button className="ml-auto rounded-md border border-line p-1.5 text-muted hover:text-bad" onClick={() => { removeThread(thread.id); setActive(db.chatThreads.find(t => t.id !== thread.id)?.id ?? ''); notify('Conversation removed') }} aria-label="Remove conversation"><Trash2 size={15} /></button>
            )}
          </div>
          <div ref={feedRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
            {thread.messages.map(m => (
              <div key={m.id} className={`max-w-[70%] rounded-[13px] px-3.5 py-2.5 text-[12.5px] leading-relaxed ${m.mine ? 'self-end rounded-br-[4px] bg-gradient-to-br from-volt-hi to-volt-lo font-medium text-[#0a0d06]' : 'self-start rounded-bl-[4px] border border-line bg-panel2'}`}>
                {m.text}
                <span className={`mt-1 block text-[9.5px] ${m.mine ? 'opacity-60' : 'text-muted2'}`}>{m.time}</span>
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="flex gap-2 border-t border-line p-3.5">
            <input className="input flex-1" value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..." autoComplete="off" />
            <Button variant="accent" size="icon" type="submit" aria-label="Send"><Send size={16} /></Button>
          </form>
        </Card>
      ) : <Empty>No conversations yet.</Empty>}

      {newChatOpen && (
        <Modal
          title="New conversation"
          onClose={() => setNewChatOpen(false)}
          footer={<>
            <Button onClick={() => setNewChatOpen(false)}>Cancel</Button>
            <Button variant="accent" type="submit" form="new-chat-form">Start chat</Button>
          </>}
        >
          <form id="new-chat-form" onSubmit={createThread}>
            <Field label="Name"><input className="input" autoFocus required value={newName} onChange={e => setNewName(e.target.value)} /></Field>
          </form>
        </Modal>
      )}
    </div>
  )
}
