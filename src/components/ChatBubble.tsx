import { useEffect, useRef, useState, type FormEvent } from 'react'
import { MessageSquare, Send, Trash2, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useStore } from '../data/store'
import { useToast } from './Toast'
import { Button } from './ui'
import { useIsAdmin } from '../lib/admin'
import type { ChatThread } from '../types'

export function ChatBubble() {
  const { db, sendMessage, addThread, removeThread } = useStore()
  const { email } = useAuth()
  const { notify } = useToast()
  const isAdmin = useIsAdmin()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(db.chatThreads[0]?.id ?? '')
  const [text, setText] = useState('')
  const feedRef = useRef<HTMLDivElement>(null)
  const thread = db.chatThreads.find(c => c.id === active) ?? db.chatThreads[0]

  useEffect(() => {
    db.members.forEach(m => {
      if (m.email === email) return
      if (!db.chatThreads.some(t => t.name === m.name)) addThread(m.name, m.email)
    })
  }, [db.members, db.chatThreads, email, addThread])

  const canDelete = (c: ChatThread) =>
    isAdmin || !c.ownerEmail || c.ownerEmail.toLowerCase() === (email ?? '').toLowerCase()

  useEffect(() => {
    if (!active && db.chatThreads.length) setActive(db.chatThreads[0].id)
  }, [active, db.chatThreads])

  useEffect(() => {
    if (open && feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight
  }, [open, thread])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !thread) return
    sendMessage(thread.id, text)
    setText('')
  }

  return (
    <>
      {open && (
        <div className="card fixed bottom-24 right-6 z-[60] flex h-[460px] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-volt/10 text-volt"><MessageSquare size={16} /></span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold">Team Chat</div>
              <div className="text-[10.5px] text-muted">{thread ? thread.name : 'No conversations'}</div>
            </div>
            {thread && canDelete(thread) && <Button size="icon" className="text-muted hover:text-bad" onClick={() => { removeThread(thread.id); setActive(db.chatThreads.find(t => t.id !== thread.id)?.id ?? ''); notify('Conversation removed') }} aria-label="Remove conversation"><Trash2 size={14} /></Button>}
            <Button size="icon" className="ml-auto" onClick={() => setOpen(false)} aria-label="Close chat"><X size={15} /></Button>
          </div>

          {db.chatThreads.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto border-b border-line px-3 py-2">
              {db.chatThreads.map(c => (
                <button
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${active === c.id ? 'bg-volt/15 text-volt-hi' : 'bg-panel3 text-muted hover:text-ink'}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}

          <div ref={feedRef} className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {thread?.messages.length ? thread.messages.map(m => (
              <div key={m.id} className={`max-w-[80%] rounded-[12px] px-3 py-2 text-[12px] leading-relaxed ${m.mine ? 'self-end rounded-br-[4px] bg-gradient-to-br from-volt-hi to-volt-lo font-medium text-[#0a0d06]' : 'self-start rounded-bl-[4px] border border-line bg-panel2'}`}>
                {!m.mine && <div className="mb-0.5 text-[10px] font-semibold text-volt">{m.author}</div>}
                {m.text}
                <span className={`mt-1 block text-[9px] ${m.mine ? 'opacity-60' : 'text-muted2'}`}>{m.time}</span>
              </div>
            )) : <div className="m-auto text-center text-[11px] text-muted">No messages yet.</div>}
          </div>

          <form onSubmit={submit} className="flex gap-2 border-t border-line p-3">
            <input className="input h-9 flex-1 text-xs" value={text} onChange={e => setText(e.target.value)} placeholder="Type a message..." autoComplete="off" disabled={!thread} />
            <Button variant="accent" size="icon" type="submit" disabled={!thread || !text.trim()} aria-label="Send"><Send size={15} /></Button>
          </form>
        </div>
      )}

      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Open team chat"
        className="fixed bottom-6 right-6 z-[60] grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-volt-hi to-volt-lo text-[#0a0d06] shadow-[0_8px_28px_rgba(198,255,0,.35)] transition-transform hover:scale-105 active:scale-95"
      >
        {open ? <X size={22} /> : <MessageSquare size={22} />}
      </button>
    </>
  )
}
