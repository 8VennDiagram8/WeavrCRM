import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, ChevronUp, LayoutList, Lightbulb, Mail, MessageSquare, Plus, Send, Sparkles, Trash2, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useStore } from '../data/store'
import { askGemini } from '../lib/gemini'
import { money } from '../lib/utils'
import { Avatar, Button } from './ui'

type Mode = 'chat' | 'webby' | 'tasks' | 'inbox' | null
type ChatMsg = { role: 'user' | 'assistant'; content: string }

const WEBBY_SYSTEM = `You are Webby, a cheerful, uplifting and supportive AI assistant shaped like a cute spider. You help the user manage their CRM (contacts, leads, appointments, tasks). Keep responses warm, encouraging and concise. Add a light touch of spider charm occasionally (for example "spinning a web of insights for you"). Never be negative or discouraging. Address the user kindly and end with a small encouraging note.`

export function FloatingMenu() {
  const { pathname } = useLocation()
  const { db, sendMessage, toggleTask, addTask, removeTask, readMail } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mode, setMode] = useState<Mode>(null)
  const [chatActive, setChatActive] = useState(db.chatThreads[0]?.id ?? '')
  const [chatText, setChatText] = useState('')
  const chatFeedRef = useRef<HTMLDivElement>(null)

  const [webbyMessages, setWebbyMessages] = useState<ChatMsg[]>([
    { role: 'assistant', content: "Hi there! I'm Webby 🕷️, your cheerful little spider assistant. I'm here to help you make sense of your contacts, leads, appointments and more. Tap one of the quick buttons below or ask me anything!" },
  ])
  const [webbyInput, setWebbyInput] = useState('')
  const [webbyBusy, setWebbyBusy] = useState(false)
  const webbyFeedRef = useRef<HTMLDivElement>(null)

  const [addingTask, setAddingTask] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')

  const chatThread = db.chatThreads.find(c => c.id === chatActive) ?? db.chatThreads[0]

  useEffect(() => {
    if (!chatActive && db.chatThreads.length) setChatActive(db.chatThreads[0].id)
  }, [chatActive, db.chatThreads])

  useEffect(() => {
    if (mode === 'chat' && chatFeedRef.current) chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight
    if (mode === 'webby' && webbyFeedRef.current) webbyFeedRef.current.scrollTop = webbyFeedRef.current.scrollHeight
  }, [mode, db.chatThreads, webbyMessages])

  const isAuthRoute = pathname === '/signin' || pathname === '/signup'
  if (isAuthRoute) return null

  const openMode = (next: Mode) => { setMenuOpen(false); setMode(next) }

  const sendChat = (e: FormEvent) => {
    e.preventDefault()
    if (!chatText.trim() || !chatThread) return
    sendMessage(chatThread.id, chatText)
    setChatText('')
  }

  const askWebby = async (prompt: string, label?: string) => {
    const userText = label ? `${label}\n${prompt}` : prompt
    setWebbyMessages(prev => [...prev, { role: 'user', content: userText }])
    setWebbyBusy(true)
    try {
      const history = webbyMessages.map(m => ({ role: m.role, content: m.content }))
      const reply = await askGemini([...history, { role: 'user', content: prompt }], WEBBY_SYSTEM)
      setWebbyMessages(prev => [...prev, { role: 'assistant', content: reply }])
    } catch (err) {
      setWebbyMessages(prev => [...prev, { role: 'assistant', content: `Oops, I hit a snag: ${err instanceof Error ? err.message : 'unknown error'}. Let's try again in a moment! 🕷️` }])
    } finally {
      setWebbyBusy(false)
    }
  }

  const sendWebby = (e: FormEvent) => {
    e.preventDefault()
    if (!webbyInput.trim() || webbyBusy) return
    const prompt = webbyInput.trim()
    setWebbyInput('')
    void askWebby(prompt)
  }

  const submitTask = (e: FormEvent) => {
    e.preventDefault()
    if (!taskTitle.trim()) return
    addTask({ title: taskTitle.trim(), priority: 'medium', due: 'Today', done: false, assignee: '', value: 0, customer: '' })
    setTaskTitle('')
    setAddingTask(false)
  }

  // Quick action prompts built from live data.
  const contactsPrompt = `Here are my contacts: ${db.contacts.map(c => `${c.name} (${c.company}, ${c.status}, tag: ${c.tag})`).join('; ') || 'none'}. Based on these, give me negotiation tips and strategies for each contact, focusing on how to move them forward. Be specific and encouraging.`
  const leadsPrompt = `Here are my leads/deals: ${db.leads.map(l => `${l.company} - ${l.name}, stage: ${l.stage}, value: ${money(l.value)}, owner: ${l.owner}`).join('; ') || 'none'}. Summarize the pipeline, highlight risks and opportunities, and suggest concrete next actions for each deal.`
  const appointmentsPrompt = `Here are my upcoming appointments: ${db.appointments.map(a => `${a.title} with ${a.withPerson} on ${a.date} at ${a.time} (${a.type})`).join('; ') || 'none'}. Summarize my schedule and suggest preparation tips for each meeting.`
  const summaryPrompt = `Give me a concise executive summary of my entire CRM workspace: contacts (${db.contacts.length}), leads (${db.leads.length}, pipeline value ${money(db.leads.reduce((s, l) => s + l.value, 0))}), tasks (${db.tasks.filter(t => !t.done).length} pending of ${db.tasks.length}), appointments (${db.appointments.length}), feedback (${db.feedback.length}), and members (${db.members.length}). Highlight what needs attention most and give 3 actionable recommendations.`

  const quickActions = [
    { label: 'Contacts negotiation', icon: MessageSquare, prompt: contactsPrompt },
    { label: 'Leads', icon: Sparkles, prompt: leadsPrompt },
    { label: 'Appointments', icon: LayoutList, prompt: appointmentsPrompt },
    { label: 'Summary', icon: Lightbulb, prompt: summaryPrompt },
  ]

  return (
    <>
      {mode === 'chat' && (
        <div className="card fixed bottom-24 right-6 z-[60] flex h-[460px] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-volt/10 text-volt"><MessageSquare size={16} /></span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold">Team Chat</div>
              <div className="text-[10.5px] text-muted">{chatThread ? chatThread.name : 'No conversations'}</div>
            </div>
            <Button size="icon" className="ml-auto" onClick={() => setMode(null)} aria-label="Close chat"><X size={15} /></Button>
          </div>
          {db.chatThreads.length > 1 && (
            <div className="flex gap-1.5 overflow-x-auto border-b border-line px-3 py-2">
              {db.chatThreads.map(c => (
                <button key={c.id} onClick={() => setChatActive(c.id)} className={`whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${chatActive === c.id ? 'bg-volt/15 text-volt-hi' : 'bg-panel3 text-muted hover:text-ink'}`}>{c.name}</button>
              ))}
            </div>
          )}
          <div ref={chatFeedRef} className="flex flex-1 flex-col gap-2 overflow-y-auto p-3">
            {chatThread?.messages.length ? chatThread.messages.map(m => (
              <div key={m.id} className={`max-w-[80%] rounded-[12px] px-3 py-2 text-[12px] leading-relaxed ${m.mine ? 'self-end rounded-br-[4px] bg-gradient-to-br from-volt-hi to-volt-lo font-medium text-[#0a0d06]' : 'self-start rounded-bl-[4px] border border-line bg-panel2'}`}>
                {!m.mine && <div className="mb-0.5 text-[10px] font-semibold text-volt">{m.author}</div>}
                {m.text}
                <span className={`mt-1 block text-[9px] ${m.mine ? 'opacity-60' : 'text-muted2'}`}>{m.time}</span>
              </div>
            )) : <div className="m-auto text-center text-[11px] text-muted">No messages yet.</div>}
          </div>
          <form onSubmit={sendChat} className="flex gap-2 border-t border-line p-3">
            <input className="input h-9 flex-1 text-xs" value={chatText} onChange={e => setChatText(e.target.value)} placeholder="Type a message..." autoComplete="off" disabled={!chatThread} />
            <Button variant="accent" size="icon" type="submit" disabled={!chatThread || !chatText.trim()} aria-label="Send"><Send size={15} /></Button>
          </form>
        </div>
      )}

      {mode === 'webby' && (
        <div className="card fixed bottom-24 right-6 z-[60] flex h-[520px] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <img src="/animations/webby.gif" alt="Webby" className="h-9 w-9 rounded-[9px] object-cover" />
            <div className="min-w-0">
              <div className="text-[13px] font-semibold">Webby</div>
              <div className="text-[10.5px] text-muted">Your cheerful spider assistant</div>
            </div>
            <Button size="icon" className="ml-auto" onClick={() => setMode(null)} aria-label="Close Webby"><X size={15} /></Button>
          </div>

          <div ref={webbyFeedRef} className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
            {webbyMessages.map((m, i) => (
              <div key={i} className={`max-w-[88%] rounded-[13px] px-3.5 py-2.5 text-[12.5px] leading-relaxed ${m.role === 'assistant' ? 'self-start rounded-bl-[4px] border border-line bg-panel2' : 'self-end rounded-br-[4px] bg-gradient-to-br from-volt-hi to-volt-lo font-medium text-[#0a0d06]'}`}>
                {m.role === 'assistant' && <img src="/animations/webby.gif" alt="" className="mb-1 h-4 w-4 rounded-full" />}
                <div className="whitespace-pre-wrap">{m.content}</div>
              </div>
            ))}
            {webbyBusy && (
              <div className="self-start rounded-[13px] rounded-bl-[4px] border border-line bg-panel2 px-3.5 py-2.5 text-[12px] text-muted">
                <span className="inline-flex items-center gap-2"><Bot size={13} className="animate-pulse" /> Webby is spinning a web of insights…</span>
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickActions.map(a => (
                <button
                  key={a.label}
                  onClick={() => void askWebby(a.prompt, a.label)}
                  disabled={webbyBusy}
                  className="flex items-center gap-1.5 rounded-full border border-line bg-panel3 px-3 py-1 text-[11px] font-semibold text-ink2 transition-colors hover:border-line-strong hover:text-volt disabled:opacity-50"
                >
                  <a.icon size={12} /> {a.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={sendWebby} className="flex gap-2 border-t border-line p-3">
            <input className="input h-9 flex-1 text-xs" value={webbyInput} onChange={e => setWebbyInput(e.target.value)} placeholder="Ask Webby anything..." disabled={webbyBusy} />
            <Button variant="accent" size="icon" type="submit" disabled={webbyBusy || !webbyInput.trim()} aria-label="Send to Webby"><Send size={15} /></Button>
          </form>
        </div>
      )}

      {mode === 'inbox' && (
        <div className="card fixed bottom-24 right-6 z-[60] flex h-[460px] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-volt/10 text-volt"><Mail size={16} /></span>
            <div>
              <div className="text-[13px] font-semibold">Inbox</div>
              <div className="text-[10.5px] text-muted">{db.inbox.filter(m => m.unread).length} unread</div>
            </div>
            <Button size="icon" className="ml-auto" onClick={() => setMode(null)} aria-label="Close inbox"><X size={15} /></Button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {db.inbox.length ? db.inbox.slice(0, 12).map(m => (
              <button key={m.id} onClick={() => readMail(m.id)} className="flex w-full gap-2.5 border-b border-line px-4 py-2.5 text-left last:border-0 hover:bg-volt/[0.06]">
                <Avatar name={m.from} size={28} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[12px] font-semibold">
                    <span className="truncate">{m.from}</span>
                    {m.unread && <span className="h-1.5 w-1.5 flex-none rounded-full bg-volt" />}
                    <span className="ml-auto flex-none text-[9px] font-normal text-muted2">{m.time}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-ink2">{m.subject}</div>
                  <div className="mt-1 truncate text-[10px] text-muted">{m.category}</div>
                </div>
              </button>
            )) : <div className="px-4 py-8 text-center text-[11px] text-muted">No messages yet.</div>}
          </div>
        </div>
      )}

      {mode === 'tasks' && (
        <div className="card fixed bottom-24 right-6 z-[60] flex max-h-[460px] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] bg-volt/10 text-volt"><LayoutList size={16} /></span>
            <div>
              <div className="text-[13px] font-semibold">Tasks</div>
              <div className="text-[10.5px] text-muted">{db.tasks.filter(t => !t.done).length} pending</div>
            </div>
            <Button size="icon" className="ml-auto" onClick={() => { setAddingTask(v => !v); setTaskTitle('') }} aria-label="Add task"><Plus size={15} /></Button>
            <Button size="icon" onClick={() => setMode(null)} aria-label="Close tasks"><X size={15} /></Button>
          </div>
          {addingTask && (
            <form onSubmit={submitTask} className="flex gap-2 border-b border-line p-3">
              <input className="input h-9 flex-1 text-xs" autoFocus value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="New task title..." />
              <Button variant="accent" size="icon" type="submit" aria-label="Add task"><Plus size={15} /></Button>
            </form>
          )}
          <div className="flex-1 overflow-y-auto">
            {db.tasks.length ? db.tasks.slice(0, 8).map(t => (
              <div key={t.id} className="flex items-center gap-2.5 border-b border-line px-4 py-2.5 last:border-0 hover:bg-volt/[0.06]">
                <input type="checkbox" className="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
                <span className={`flex-1 text-[12px] ${t.done ? 'text-muted2 line-through' : ''}`}>{t.title}</span>
                <button className="text-muted hover:text-bad" onClick={() => removeTask(t.id)} aria-label="Delete task"><Trash2 size={13} /></button>
              </div>
            )) : <div className="px-4 py-8 text-center text-[11px] text-muted">No tasks yet.</div>}
          </div>
        </div>
      )}

      <div className="fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2">
        {menuOpen && (
          <div className="mb-2 flex flex-col items-end gap-2">
            <button onClick={() => openMode('inbox')} className="flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-2 text-[12.5px] font-semibold text-ink2 shadow-lg transition-colors hover:border-line-strong hover:text-volt">
              <Mail size={16} /> Inbox
            </button>
            <button onClick={() => openMode('chat')} className="flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-2 text-[12.5px] font-semibold text-ink2 shadow-lg transition-colors hover:border-line-strong hover:text-volt">
              <MessageSquare size={16} /> Team Chat
            </button>
            <button onClick={() => openMode('webby')} className="flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-2 text-[12.5px] font-semibold text-ink2 shadow-lg transition-colors hover:border-line-strong hover:text-volt">
              <Bot size={16} /> Webby (AI)
            </button>
            <button onClick={() => openMode('tasks')} className="flex items-center gap-2 rounded-full border border-line bg-panel px-4 py-2 text-[12.5px] font-semibold text-ink2 shadow-lg transition-colors hover:border-line-strong hover:text-volt">
              <LayoutList size={16} /> Tasks
            </button>
          </div>
        )}
        <button
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Open quick menu"
          className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-volt-hi to-volt-lo text-[#0a0d06] shadow-[0_8px_28px_rgba(198,255,0,.35)] transition-transform hover:scale-105 active:scale-95"
        >
          {menuOpen ? <X size={22} /> : <ChevronUp size={22} />}
        </button>
      </div>
    </>
  )
}
