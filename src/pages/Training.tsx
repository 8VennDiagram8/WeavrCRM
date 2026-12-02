import { useState, type FormEvent } from 'react'
import { Award, BookOpen, Check, GraduationCap, LayoutGrid, ListChecks, Plus, Trash2, TrendingUp, type LucideIcon } from 'lucide-react'
import { useStore } from '../data/store'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Empty, Field, Modal, PageHead, Progress, StatCard, Tag } from '../components/ui'
import { cx } from '../lib/utils'
import type { AssignmentStatus } from '../types'

const ICONS: Record<string, LucideIcon> = {
  trend: TrendingUp, book: BookOpen, target: GraduationCap, award: Award,
}

type Tab = 'overview' | 'curricula' | 'lessons' | 'categories' | 'assignments'

export function Training() {
  const { db, advanceCourse, addCurriculum, removeCurriculum, addLesson, toggleLesson, removeLesson, addCategory, removeCategory, addAssignment, setAssignmentStatus, removeAssignment } = useStore()
  const { notify } = useToast()
  const [tab, setTab] = useState<Tab>('overview')
  const [modal, setModal] = useState<Exclude<Tab, 'overview'> | null>(null)

  const [curriculum, setCurriculum] = useState({ name: '', description: '', level: '' })
  const [lesson, setLesson] = useState({ title: '', course: '', duration: '' })
  const [category, setCategory] = useState({ name: '', description: '' })
  const [assignment, setAssignment] = useState({ title: '', member: '', due: '', status: 'Assigned' as AssignmentStatus })

  const avg = Math.round(db.training.reduce((s, c) => s + c.progress, 0) / Math.max(db.training.length, 1))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (modal === 'curricula') {
      if (!curriculum.name.trim()) return
      addCurriculum(curriculum)
      notify('Curriculum added', 'good')
      setCurriculum({ name: '', description: '', level: '' })
    } else if (modal === 'lessons') {
      if (!lesson.title.trim()) return
      addLesson({ ...lesson, completed: false })
      notify('Lesson added', 'good')
      setLesson({ title: '', course: '', duration: '' })
    } else if (modal === 'categories') {
      if (!category.name.trim()) return
      addCategory(category)
      notify('Category added', 'good')
      setCategory({ name: '', description: '' })
    } else if (modal === 'assignments') {
      if (!assignment.title.trim()) return
      addAssignment(assignment)
      notify('Assignment created', 'good')
      setAssignment({ title: '', member: '', due: '', status: 'Assigned' })
    }
    setModal(null)
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'curricula', label: 'Curricula', icon: BookOpen },
    { id: 'lessons', label: 'Lessons', icon: ListChecks },
    { id: 'categories', label: 'Categories', icon: GraduationCap },
    { id: 'assignments', label: 'Assignments', icon: Award },
  ] as const

  return (
    <div className="animate-rise">
      <PageHead title="Training" subtitle="Keep learning and sharpen your skills" />

      <div className="mb-5 flex flex-wrap gap-2 border-b border-line">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cx(
              'flex items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors',
              tab === t.id ? 'border-volt text-volt-hi' : 'border-transparent text-muted hover:text-ink',
            )}
          >
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="animate-rise">
          <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={BookOpen} label="Courses enrolled" value={String(db.training.length)} foot="Across all topics" />
            <StatCard icon={Award} tone="green" label="Completed" value={String(db.training.filter(c => c.progress === 100).length)} foot="Certificates earned" />
            <StatCard icon={GraduationCap} tone="amber" label="In progress" value={String(db.training.filter(c => c.progress > 0 && c.progress < 100).length)} foot="Courses started" />
            <StatCard icon={TrendingUp} tone="blue" label="Avg. progress" value={`${avg}%`} foot="Keep it up" />
          </div>
          <Card>
            <CardHead title="Your learning path" subtitle="Pick up where you left off" />
            <div className="p-5">
              {!db.training.length ? <Empty>No courses yet.</Empty> : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {db.training.map(course => {
                    const Icon = ICONS[course.icon] ?? BookOpen
                    return (
                      <article key={course.id} className="overflow-hidden rounded-[14px] border border-line bg-panel transition-transform hover:-translate-y-1 hover:border-line-strong">
                        <div className="relative grid h-24 place-items-center overflow-hidden border-b border-line" style={{ background: `linear-gradient(135deg, ${course.color}22, ${course.color}08)` }}>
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
                          <Button variant={course.progress === 100 ? 'ghost' : 'accent'} size="sm" className="mt-3 w-full" disabled={course.progress === 100} onClick={() => { advanceCourse(course.id); notify('Course progress updated', 'good') }}>
                            {course.progress === 100 ? 'Completed' : <><Check size={14} /> Continue</>}
                          </Button>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {tab === 'curricula' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Curricula" subtitle="Structured learning programs" right={<Button variant="accent" size="sm" onClick={() => setModal('curricula')}><Plus size={14} /> Add curriculum</Button>} />
          {db.curricula.length ? (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {db.curricula.map(c => (
                <div key={c.id} className="rounded-[12px] border border-line bg-panel2 p-4">
                  <div className="flex items-start gap-2">
                    <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-volt/10 text-volt"><BookOpen size={17} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-semibold">{c.name}</div>
                      <div className="mt-1 text-[11px] text-muted">{c.description || 'No description'}</div>
                    </div>
                    <button className="text-muted hover:text-bad" onClick={() => { removeCurriculum(c.id); notify('Curriculum removed') }} aria-label="Delete curriculum"><Trash2 size={13} /></button>
                  </div>
                  <div className="mt-3"><Tag tone="blue">{c.level || 'All levels'}</Tag></div>
                </div>
              ))}
            </div>
          ) : <Empty>No curricula yet.</Empty>}
        </Card>
      )}

      {tab === 'lessons' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Lessons" subtitle="Individual lessons across your courses" right={<Button variant="accent" size="sm" onClick={() => setModal('lessons')}><Plus size={14} /> Add lesson</Button>} />
          {db.lessons.length ? (
            <div>
              {db.lessons.map(l => (
                <div key={l.id} className="flex items-center gap-3 border-b border-line px-5 py-3 last:border-0 hover:bg-volt/[0.06]">
                  <input type="checkbox" className="checkbox" checked={l.completed} onChange={() => toggleLesson(l.id)} aria-label={`Complete ${l.title}`} />
                  <div className="min-w-0 flex-1">
                    <div className={`text-[12.5px] font-semibold ${l.completed ? 'text-muted2 line-through' : ''}`}>{l.title}</div>
                    <div className="text-[10.5px] text-muted">{l.course || 'Unassigned course'} · {l.duration || '—'}</div>
                  </div>
                  <Tag tone={l.completed ? 'green' : 'gray'}>{l.completed ? 'Done' : 'Pending'}</Tag>
                  <button className="text-muted hover:text-bad" onClick={() => { removeLesson(l.id); notify('Lesson removed') }} aria-label="Delete lesson"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          ) : <Empty>No lessons yet.</Empty>}
        </Card>
      )}

      {tab === 'categories' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Categories" subtitle="Group your training by topic" right={<Button variant="accent" size="sm" onClick={() => setModal('categories')}><Plus size={14} /> Add category</Button>} />
          {db.categories.length ? (
            <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
              {db.categories.map(c => (
                <div key={c.id} className="flex items-start gap-3 rounded-[12px] border border-line bg-panel2 p-4">
                  <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-volt/10 text-volt"><GraduationCap size={17} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-semibold">{c.name}</div>
                    <div className="mt-1 text-[11px] text-muted">{c.description || 'No description'}</div>
                  </div>
                  <button className="text-muted hover:text-bad" onClick={() => { removeCategory(c.id); notify('Category removed') }} aria-label="Delete category"><Trash2 size={13} /></button>
                </div>
              ))}
            </div>
          ) : <Empty>No categories yet.</Empty>}
        </Card>
      )}

      {tab === 'assignments' && (
        <Card className="animate-rise overflow-hidden">
          <CardHead title="Assignments" subtitle="Training assigned to team members" right={<Button variant="accent" size="sm" onClick={() => setModal('assignments')}><Plus size={14} /> Assign training</Button>} />
          {db.assignments.length ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-line text-left text-[10px] font-bold uppercase tracking-wider text-muted2">
                    {['Title', 'Member', 'Due', 'Status', ''].map(h => <th key={h} className="whitespace-nowrap px-5 py-3">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {db.assignments.map(a => (
                    <tr key={a.id} className="border-b border-line last:border-0 hover:bg-volt/[0.06]">
                      <td className="px-5 py-3 text-[12.5px] font-semibold">{a.title}</td>
                      <td className="px-5 py-3 text-[12.5px]">{a.member || '—'}</td>
                      <td className="px-5 py-3 text-[12.5px] text-muted">{a.due || '—'}</td>
                      <td className="px-5 py-3">
                        <select className="input h-8 w-auto py-0 text-[11px]" value={a.status} onChange={e => { setAssignmentStatus(a.id, e.target.value as AssignmentStatus); notify('Status updated', 'good') }} aria-label="Assignment status">
                          <option>Assigned</option><option>In Progress</option><option>Done</option>
                        </select>
                      </td>
                      <td className="px-5 py-3"><button className="text-muted hover:text-bad" onClick={() => { removeAssignment(a.id); notify('Assignment removed') }} aria-label="Delete assignment"><Trash2 size={13} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty>No assignments yet.</Empty>}
        </Card>
      )}

      {modal && (
        <Modal
          title={`Add ${modal === 'categories' ? 'category' : modal.slice(0, -1)}`}
          onClose={() => setModal(null)}
          footer={<><Button onClick={() => setModal(null)}>Cancel</Button><Button variant="accent" type="submit" form="training-form">Add</Button></>}
        >
          <form id="training-form" onSubmit={submit}>
            {modal === 'curricula' && <>
              <Field label="Name"><input className="input" autoFocus required value={curriculum.name} onChange={e => setCurriculum({ ...curriculum, name: e.target.value })} /></Field>
              <Field label="Description"><input className="input" value={curriculum.description} onChange={e => setCurriculum({ ...curriculum, description: e.target.value })} /></Field>
              <Field label="Level"><select className="input" value={curriculum.level} onChange={e => setCurriculum({ ...curriculum, level: e.target.value })}><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></Field>
            </>}
            {modal === 'lessons' && <>
              <Field label="Title"><input className="input" autoFocus required value={lesson.title} onChange={e => setLesson({ ...lesson, title: e.target.value })} /></Field>
              <Field label="Course"><input className="input" value={lesson.course} onChange={e => setLesson({ ...lesson, course: e.target.value })} /></Field>
              <Field label="Duration"><input className="input" value={lesson.duration} onChange={e => setLesson({ ...lesson, duration: e.target.value })} /></Field>
            </>}
            {modal === 'categories' && <>
              <Field label="Name"><input className="input" autoFocus required value={category.name} onChange={e => setCategory({ ...category, name: e.target.value })} /></Field>
              <Field label="Description"><input className="input" value={category.description} onChange={e => setCategory({ ...category, description: e.target.value })} /></Field>
            </>}
            {modal === 'assignments' && <>
              <Field label="Title"><input className="input" autoFocus required value={assignment.title} onChange={e => setAssignment({ ...assignment, title: e.target.value })} /></Field>
              <Field label="Member"><input className="input" value={assignment.member} onChange={e => setAssignment({ ...assignment, member: e.target.value })} /></Field>
              <Field label="Due"><input className="input" value={assignment.due} onChange={e => setAssignment({ ...assignment, due: e.target.value })} /></Field>
              <Field label="Status"><select className="input" value={assignment.status} onChange={e => setAssignment({ ...assignment, status: e.target.value as AssignmentStatus })}><option>Assigned</option><option>In Progress</option><option>Done</option></select></Field>
            </>}
          </form>
        </Modal>
      )}
    </div>
  )
}
