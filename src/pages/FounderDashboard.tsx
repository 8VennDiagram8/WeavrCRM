import { Check, DollarSign, MessageSquareText, UsersRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PipelineBars } from '../components/PipelineBars'
import { Avatar, Button, Card, CardHead, Empty, PageHead, StatCard, Tag } from '../components/ui'
import { useStore } from '../data/store'
import { money } from '../lib/utils'
import type { FeedbackStatus } from '../types'

const FEEDBACK_STATUSES: FeedbackStatus[] = ['New', 'Reviewed', 'Planned', 'Closed']
const STATUS_TONE: Record<FeedbackStatus, string> = { New: 'blue', Reviewed: 'amber', Planned: 'volt', Closed: 'green' }

export function FounderDashboard() {
  const { db } = useStore()
  const navigate = useNavigate()
  const pipeline = db.leads.reduce((s, l) => s + l.value, 0)
  const won = db.leads.filter(l => l.stage === 'Won')
  const maxFeedback = Math.max(...FEEDBACK_STATUSES.map(s => db.feedback.filter(f => f.status === s).length), 1)

  return (
    <div className="animate-rise">
      <PageHead
        title="Dashboard"
        subtitle="Founder overview of your workspace"
        actions={<Button size="sm" onClick={() => navigate('/all-users')}><UsersRound size={14} /> View team</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={UsersRound} label="Active members" value={String(db.members.filter(m => m.active).length)} foot={`${db.members.length} total members`} />
        <StatCard icon={MessageSquareText} tone="blue" label="Open feedback" value={String(db.feedback.filter(f => f.status !== 'Closed').length)} foot="Awaiting a decision" />
        <StatCard icon={Check} tone="green" label="Deals won" value={String(won.length)} foot={money(won.reduce((s, l) => s + l.value, 0))} />
        <StatCard icon={DollarSign} tone="amber" label="Pipeline value" value={money(pipeline)} foot="All opportunities" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]">
        <Card>
          <CardHead title="Pipeline overview" subtitle="Value by stage" right={<Button size="sm" onClick={() => navigate('/reports')}>Full report</Button>} />
          <PipelineBars />
        </Card>
        <Card>
          <CardHead title="Feedback status" subtitle="Where requests stand" right={<Button size="sm" onClick={() => navigate('/user-feedback')}>Open</Button>} />
          <div className="flex flex-col gap-4 p-5">
            {FEEDBACK_STATUSES.map(status => {
              const count = db.feedback.filter(f => f.status === status).length
              return (
                <div key={status}>
                  <div className="mb-2 flex items-center">
                    <Tag tone={STATUS_TONE[status]}>{status}</Tag>
                    <span className="ml-auto text-[11px] text-muted">{count} {count === 1 ? 'item' : 'items'}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-panel3"><div className="h-full rounded-full bg-gradient-to-r from-volt-lo to-volt-hi" style={{ width: `${count / maxFeedback * 100}%` }} /></div>
                </div>
              )
            })}
            {!db.feedback.length && <Empty>No feedback submitted yet.</Empty>}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHead title="Team members" subtitle="People with workspace access" right={<Button size="sm" onClick={() => navigate('/all-users')}>Manage</Button>} />
          {db.members.length ? (
            <div>
              {db.members.slice(0, 5).map(m => (
                <div key={m.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0">
                  <Avatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-semibold">{m.name}</div>
                    <div className="truncate text-[10.5px] text-muted">{m.email}</div>
                  </div>
                  <Tag tone={m.active ? 'green' : 'gray'}>{m.role}</Tag>
                </div>
              ))}
            </div>
          ) : <Empty>No team members yet.</Empty>}
        </Card>
        <Card className="overflow-hidden">
          <CardHead title="Recent feedback" subtitle="Latest notes from users" right={<Button size="sm" onClick={() => navigate('/user-feedback')}>All feedback</Button>} />
          {db.feedback.length ? (
            <div>
              {db.feedback.slice(0, 5).map(f => (
                <div key={f.id} className="border-b border-line px-5 py-3 last:border-0">
                  <div className="flex items-center gap-2">
                    <Tag tone={STATUS_TONE[f.status]}>{f.status}</Tag>
                    <span className="text-[11px] font-semibold">{f.author}</span>
                    <span className="ml-auto text-[10px] text-muted">{f.type}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-relaxed text-ink2">{f.message}</p>
                </div>
              ))}
            </div>
          ) : <Empty>No feedback yet.</Empty>}
        </Card>
      </div>
    </div>
  )
}
