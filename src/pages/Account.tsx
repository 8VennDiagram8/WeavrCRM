import { useEffect, useState, type FormEvent } from 'react'
import { Check, Clock, LogIn, LogOut, UserRound, UploadCloud } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, Field, PageHead, StatCard, Tag } from '../components/ui'

const fmtTime = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })
const fmtElapsed = (ms: number) => {
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function Account() {
  const { email } = useAuth()
  const { db, checkIn, checkOut } = useStore()
  const { notify } = useToast()
  const [proof, setProof] = useState<File | null>(null)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const active = db.workSessions.find(s => !s.checkOut)
  const completed = db.workSessions.filter(s => s.checkOut).slice().reverse()
  const totalHours = completed.reduce((s, x) => s + (x.hours || 0), 0)
  const elapsed = active ? now.getTime() - new Date(active.checkIn).getTime() : 0

  const saveProfile = (e: FormEvent) => { e.preventDefault(); notify('Profile saved', 'good') }

  const doCheckOut = () => {
    if (!proof) return
    checkOut(proof.name)
    notify(`Checked out — ${((now.getTime() - new Date(active!.checkIn).getTime()) / 3_600_000).toFixed(2)} hours recorded`, 'good')
    setProof(null)
  }

  return (
    <div className="animate-rise">
      <PageHead title="Your Account" subtitle="Your profile and working hours" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Profile" subtitle="Your personal information" />
          <form className="p-5" onSubmit={saveProfile}>
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-[11px] border border-line bg-panel3 text-muted"><UserRound size={24} /></span>
              <div>
                <div className="text-[12.5px] font-semibold">Profile photo</div>
                <div className="text-[11px] text-muted">Profile picture</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name"><input className="input" /></Field>
              <Field label="Last name"><input className="input" /></Field>
            </div>
            <Field label="Email address"><input className="input" type="email" defaultValue={email ?? ''} /></Field>
            <Field label="Role"><select className="input" defaultValue=""><option value="">Select a role</option><option>Sales Manager</option><option>Sales Representative</option><option>Administrator</option><option>Detailer</option></select></Field>
            <Button variant="accent" size="sm" type="submit"><Check size={14} /> Save changes</Button>
          </form>
        </Card>

        <Card>
          <CardHead
            title="Working hours"
            subtitle="Check in, then upload proof of work to check out"
            right={active ? <Tag tone="green">On the clock</Tag> : <Tag tone="gray">Not checked in</Tag>}
          />
          <div className="p-5">
            {active ? (
              <div className="rounded-[12px] border border-volt border-opacity-30 bg-volt/[0.06] p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-volt"><Clock size={14} /> Currently working</div>
                <div className="mt-2 text-[12px] text-muted">Checked in {fmtTime(active.checkIn)}</div>
                <div className="mt-2 text-[34px] font-extrabold tracking-tight text-volt">{fmtElapsed(elapsed)}</div>
                <div className="mt-4 border-t border-line pt-4">
                  <label className="mb-2 block text-[11.5px] font-semibold text-ink2">Proof of work (required to check out)</label>
                  <label className="flex cursor-pointer items-center gap-3 rounded-[9px] border border-dashed border-line bg-panel2 px-4 py-3 text-[12px] text-muted hover:border-line-strong">
                    <UploadCloud size={18} className="text-volt" />
                    <span className="min-w-0 flex-1 truncate">{proof ? proof.name : 'Choose a file (photo, report, document)'}</span>
                    <input type="file" className="hidden" onChange={e => setProof(e.target.files?.[0] ?? null)} />
                  </label>
                  <Button variant="accent" className="mt-3 w-full" disabled={!proof} onClick={doCheckOut}><LogOut size={15} /> Check out & record hours</Button>
                </div>
              </div>
            ) : (
              <div className="rounded-[12px] border border-line bg-panel2 p-6 text-center">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-line bg-volt/10 text-volt"><LogIn size={20} /></div>
                <div className="mt-3 text-[13px] font-semibold">Ready to start your day?</div>
                <div className="mt-1 text-[11px] text-muted">Tap check-in to log your start time.</div>
                <Button variant="accent" className="mt-4 w-full" onClick={() => { checkIn(); notify('Checked in') }}><LogIn size={15} /> Check in</Button>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard icon={Clock} label="Total hours logged" value={`${totalHours.toFixed(2)}h`} foot="All completed sessions" />
        <StatCard icon={Check} tone="green" label="Sessions completed" value={String(completed.length)} foot="Days finished" />
        <StatCard icon={UserRound} tone="blue" label="Current status" value={active ? 'Working' : 'Off clock'} foot="Live status" />
      </div>

      <Card className="mt-4 overflow-hidden">
        <CardHead title="Work history" subtitle="Your logged working sessions" />
        {completed.length ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                  {['Check in', 'Check out', 'Hours', 'Proof of work'].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {completed.map(s => (
                  <tr key={s.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                    <td className="px-5 py-3 text-[12px] text-muted">{fmtTime(s.checkIn)}</td>
                    <td className="px-5 py-3 text-[12px] text-muted">{s.checkOut ? fmtTime(s.checkOut) : '—'}</td>
                    <td className="px-5 py-3 text-[12.5px] font-bold text-volt">{s.hours?.toFixed(2)}h</td>
                    <td className="px-5 py-3 text-[12px]">{s.proofName ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Empty>No completed sessions yet.</Empty>}
      </Card>
    </div>
  )
}
