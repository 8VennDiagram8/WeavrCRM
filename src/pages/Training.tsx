import { Award, BookOpen, GraduationCap, Play, TrendingUp, type LucideIcon } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, PageHead, Progress, StatCard, Tag } from '../components/ui'

const ICONS: Record<string, LucideIcon> = {
  trend: TrendingUp, book: BookOpen, target: GraduationCap, award: Award,
}

export function Training() {
  const { db, advanceCourse } = useStore()
  const { notify } = useToast()
  const avg = Math.round(db.training.reduce((s, c) => s + c.progress, 0) / Math.max(db.training.length, 1))

  return (
    <div className="animate-rise">
      <PageHead title="Training" subtitle="Keep learning and sharpen your skills" />

      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={BookOpen} label="Courses enrolled" value={String(db.training.length)} foot="Across all topics" />
        <StatCard icon={Award} tone="green" label="Completed" value={String(db.training.filter(c => c.progress === 100).length)} foot="Certificates earned" />
        <StatCard icon={GraduationCap} tone="amber" label="In progress" value={String(db.training.filter(c => c.progress > 0 && c.progress < 100).length)} foot="Courses started" />
        <StatCard icon={TrendingUp} tone="blue" label="Avg. progress" value={`${avg}%`} trend="+6%" foot="Keep it up" />
      </div>

      <Card>
        <CardHead title="Your learning path" subtitle="Pick up where you left off" />
        <div className="p-5">
          {!db.training.length ? <Empty>No courses yet.</Empty> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {db.training.map(course => {
              const Icon = ICONS[course.icon] ?? BookOpen
              return (
                <article key={course.id} className="overflow-hidden rounded-[14px] border border-line bg-panel transition-transform hover:-translate-y-1 hover:border-line-strong">
                  <div className="relative grid h-24 place-items-center overflow-hidden border-b border-line" style={{ background: `linear-gradient(135deg, ${course.color}22, ${course.color}08)` }}>
                    <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(115deg, rgba(255,255,255,.04) 0 2px, transparent 2px 9px)' }} />
                    <Icon size={40} style={{ color: course.color }} className="relative opacity-90" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <Tag tone={course.progress === 100 ? 'green' : course.progress === 0 ? 'gray' : 'volt'}>{course.progress === 100 ? 'Completed' : course.progress === 0 ? 'Not started' : 'In progress'}</Tag>
                      <span className="text-[10px] text-muted">{course.progress}%</span>
                    </div>
                    <h4 className="mt-3 text-[13px] font-semibold">{course.title}</h4>
                    <p className="mt-1 text-[11px] text-muted">{course.desc}</p>
                    <div className="mt-3"><Progress value={course.progress} /></div>
                    <Button
                      variant={course.progress === 100 ? 'ghost' : 'accent'}
                      size="sm"
                      className="mt-3 w-full"
                      disabled={course.progress === 100}
                      onClick={() => { advanceCourse(course.id); notify('Course progress updated', 'good') }}
                    >
                      {course.progress === 100 ? 'Completed' : <><Play size={14} /> Continue</>}
                    </Button>
                  </div>
                </article>
              )
            })}
          </div>}
        </div>
      </Card>
    </div>
  )
}
