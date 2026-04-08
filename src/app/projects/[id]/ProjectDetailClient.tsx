'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2, Circle, Clock, AlertCircle,
  ChevronDown, ChevronUp, Plus, Flag,
  Loader2, Trash2, GanttChart,
} from 'lucide-react'
import {
  statusChipClass, statusLabel,
  priorityChipClass, priorityLabel, formatDate, formatDateShort,
} from '@/lib/utils'

interface Props { project: any; progress: number }

export default function ProjectDetailClient({ project }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<'tasks' | 'gantt' | 'milestones'>('tasks')
  const [open, setOpen] = useState<string[]>(project.phases.map((p: any) => p.id))
  const [adding, setAdding] = useState(false)
  const [newTask, setNewTask] = useState('')
  const [busy, setBusy] = useState(false)

  const togglePhase = (id: string) =>
    setOpen(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id])

  const icon = (s: string) => {
    if (s === 'completed') return <CheckCircle2 className="w-4 h-4 text-emerald-500" />
    if (s === 'in_progress') return <Clock className="w-4 h-4 text-brand-500" />
    if (s === 'blocked') return <AlertCircle className="w-4 h-4 text-red-400" />
    return <Circle className="w-4 h-4 text-slate-300" />
  }

  const toggleTask = async (taskId: string, cur: string) => {
    await fetch(`/api/projects/${project.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateTask', taskId, status: cur === 'completed' ? 'pending' : 'completed' }),
    })
    router.refresh()
  }

  const addTask = async () => {
    if (!newTask.trim()) return
    setBusy(true)
    await fetch(`/api/projects/${project.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'addTask', name: newTask }),
    })
    setNewTask(''); setAdding(false); setBusy(false)
    router.refresh()
  }

  const del = async () => {
    if (!confirm('למחוק את הפרויקט?')) return
    await fetch(`/api/projects/${project.id}`, { method: 'DELETE' })
    router.push('/projects')
  }

  const orphan = project.tasks.filter((t: any) => !t.phaseId)

  // Gantt calculations
  const tasksWithDates = project.tasks.filter((t: any) => t.startDate)
  const ganttStart = project.startDate ? new Date(project.startDate) :
    tasksWithDates.length > 0 ? new Date(Math.min(...tasksWithDates.map((t: any) => new Date(t.startDate).getTime()))) : new Date()
  const ganttEnd = project.endDate ? new Date(project.endDate) :
    tasksWithDates.length > 0 ? new Date(Math.max(...tasksWithDates.map((t: any) => new Date(t.endDate || t.startDate).getTime()))) : new Date(ganttStart.getTime() + 90 * 86400000)
  const totalDays = Math.max(1, Math.ceil((ganttEnd.getTime() - ganttStart.getTime()) / 86400000))

  const tabs = [
    { id: 'tasks' as const, label: 'משימות' },
    { id: 'gantt' as const, label: 'גאנט' },
    { id: 'milestones' as const, label: 'אבני דרך' },
  ]

  return (
    <div>
      {/* Tabs */}
      <div className="flex items-center gap-0.5 border-b border-slate-200 mb-5">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.id ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >{t.label}</button>
        ))}
        <div className="flex-1" />
        <button onClick={del} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors mb-0.5" title="מחק">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* ═══ Tasks ═══ */}
      {tab === 'tasks' && (
        <div className="space-y-3">
          {project.phases.map((phase: any) => (
            <div key={phase.id} className="card">
              <button onClick={() => togglePhase(phase.id)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-2.5">
                  {open.includes(phase.id) ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  <span className="text-sm font-medium text-slate-800">{phase.name}</span>
                  <span className="text-2xs text-slate-400">{phase.tasks.filter((t: any) => t.status === 'completed').length}/{phase.tasks.length}</span>
                </div>
                <span className={statusChipClass(phase.status)}>{statusLabel(phase.status)}</span>
              </button>
              {open.includes(phase.id) && (
                <div className="border-t border-slate-100">
                  {phase.tasks.map((task: any) => (
                    <div key={task.id} className="px-4 py-2.5 flex items-center gap-2.5 border-b border-slate-50 last:border-0 hover:bg-slate-50/40 transition-colors">
                      <button onClick={() => toggleTask(task.id, task.status)} className="shrink-0">{icon(task.status)}</button>
                      <span className={`flex-1 text-sm ${task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700'}`}>{task.name}</span>
                      {task.isCritical && <span className="chip-red text-2xs">קריטי</span>}
                      <span className={`${priorityChipClass(task.priority)} text-2xs hidden sm:flex`}>{priorityLabel(task.priority)}</span>
                      {task.duration > 0 && <span className="text-2xs text-slate-400 hidden sm:block">{task.duration}d</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {orphan.length > 0 && (
            <div className="card">
              <div className="px-4 py-3 border-b border-slate-100">
                <span className="text-sm font-medium text-slate-800">משימות כלליות</span>
              </div>
              {orphan.map((t: any) => (
                <div key={t.id} className="px-4 py-2.5 flex items-center gap-2.5 border-b border-slate-50 last:border-0">
                  <button onClick={() => toggleTask(t.id, t.status)}>{icon(t.status)}</button>
                  <span className={`flex-1 text-sm ${t.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700'}`}>{t.name}</span>
                  <span className={`${priorityChipClass(t.priority)} text-2xs`}>{priorityLabel(t.priority)}</span>
                </div>
              ))}
            </div>
          )}

          {adding ? (
            <div className="card p-4 flex items-center gap-3">
              <input className="input flex-1 text-sm" placeholder="שם המשימה..." value={newTask}
                onChange={e => setNewTask(e.target.value)} onKeyDown={e => e.key === 'Enter' && addTask()} autoFocus />
              <button onClick={addTask} className="btn-primary text-xs py-2 px-4" disabled={busy}>
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'הוסף'}
              </button>
              <button onClick={() => setAdding(false)} className="btn-ghost text-xs py-2 px-4">ביטול</button>
            </div>
          ) : (
            <button onClick={() => setAdding(true)}
              className="card w-full py-3 text-sm text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2 justify-center">
              <Plus className="w-4 h-4" /> הוסף משימה
            </button>
          )}
        </div>
      )}

      {/* ═══ Gantt ═══ */}
      {tab === 'gantt' && (
        <>
          {/* Desktop Gantt */}
          <div className="hidden md:block card overflow-x-auto">
            {tasksWithDates.length === 0 ? (
              <div className="py-12 text-center">
                <GanttChart className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">אין משימות עם תאריכים להצגת גאנט</p>
              </div>
            ) : (
              <div className="min-w-[700px]">
                {/* Header */}
                <div className="flex bg-slate-50 border-b border-slate-200">
                  <div className="w-52 shrink-0 px-4 py-2.5 text-xs font-semibold text-slate-500">Task</div>
                  <div className="w-16 shrink-0 px-2 py-2.5 text-xs font-semibold text-slate-500 text-center">Status</div>
                  <div className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-500 flex justify-between">
                    <span>{formatDateShort(ganttStart)}</span>
                    <span>{formatDateShort(ganttEnd)}</span>
                  </div>
                </div>
                {/* Rows */}
                {tasksWithDates.map((task: any) => {
                  const ts = new Date(task.startDate)
                  const te = task.endDate ? new Date(task.endDate) : new Date(ts.getTime() + task.duration * 86400000)
                  const startOff = Math.max(0, (ts.getTime() - ganttStart.getTime()) / 86400000)
                  const dur = Math.max(1, (te.getTime() - ts.getTime()) / 86400000)
                  const leftPct = (startOff / totalDays) * 100
                  const widthPct = Math.min((dur / totalDays) * 100, 100 - leftPct)
                  const barColor = task.isCritical ? 'bg-red-400' :
                    task.status === 'completed' ? 'bg-emerald-400' :
                    task.status === 'in_progress' ? 'bg-brand-400' : 'bg-slate-300'

                  return (
                    <div key={task.id} className="flex border-b border-slate-50 hover:bg-slate-50/60 transition-colors">
                      <div className="w-52 shrink-0 px-4 py-2.5 text-xs text-slate-700 truncate flex items-center gap-2">
                        {icon(task.status)}
                        <span className="truncate">{task.name}</span>
                      </div>
                      <div className="w-16 shrink-0 px-2 py-2.5 flex items-center justify-center">
                        <span className={`${statusChipClass(task.status)} text-2xs`}>{statusLabel(task.status)}</span>
                      </div>
                      <div className="flex-1 px-4 py-2.5 relative">
                        <div className={`absolute h-5 top-1/2 -translate-y-1/2 rounded ${barColor}`}
                          style={{ right: `${leftPct}%`, width: `${widthPct}%`, minWidth: '6px' }}
                          title={`${task.name}: ${formatDateShort(ts)} → ${formatDateShort(te)}`} />
                      </div>
                    </div>
                  )
                })}
                {/* Milestones */}
                {project.milestones.map((ms: any) => {
                  const d = new Date(ms.date)
                  const off = (d.getTime() - ganttStart.getTime()) / 86400000
                  const pctPos = (off / totalDays) * 100
                  if (pctPos < 0 || pctPos > 100) return null
                  return (
                    <div key={ms.id} className="flex border-b border-slate-50">
                      <div className="w-52 shrink-0 px-4 py-2.5 text-xs text-amber-600 font-medium truncate flex items-center gap-2">
                        <Flag className="w-3.5 h-3.5" /> {ms.name}
                      </div>
                      <div className="w-16 shrink-0" />
                      <div className="flex-1 px-4 py-2.5 relative">
                        <div className="absolute top-0 bottom-0 w-px bg-amber-400" style={{ right: `${pctPos}%` }}>
                          <div className="w-2.5 h-2.5 bg-amber-400 rotate-45 absolute -top-0.5 -right-[4px]" />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Mobile Gantt → Phase cards */}
          <div className="md:hidden space-y-3">
            {project.phases.length === 0 && tasksWithDates.length === 0 ? (
              <div className="card py-12 text-center">
                <GanttChart className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400">אין נתונים להצגה</p>
              </div>
            ) : (
              project.phases.map((phase: any) => {
                const phaseTasks = phase.tasks || []
                const pDone = phaseTasks.filter((t: any) => t.status === 'completed').length
                const pProg = phaseTasks.length > 0 ? Math.round((pDone / phaseTasks.length) * 100) : 0
                return (
                  <div key={phase.id} className="card p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-medium text-slate-800">{phase.name}</h4>
                      <span className="text-xs text-slate-500">{pDone}/{phaseTasks.length}</span>
                    </div>
                    <div className="progress-track mb-2">
                      <div className="progress-fill bg-brand-500" style={{ width: `${pProg}%` }} />
                    </div>
                    <div className="flex items-center gap-3 text-2xs text-slate-400">
                      <span>{formatDateShort(phase.startDate)} → {formatDateShort(phase.endDate)}</span>
                      <span className={statusChipClass(phase.status)}>{statusLabel(phase.status)}</span>
                    </div>
                  </div>
                )
              })
            )}
            {/* Mobile milestones */}
            {project.milestones.length > 0 && (
              <div className="card p-4">
                <h4 className="text-sm font-medium text-slate-800 mb-2">אבני דרך</h4>
                {project.milestones.map((ms: any, i: number) => (
                  <div key={ms.id} className="flex items-center gap-2 py-1.5">
                    <span className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-2xs font-bold text-amber-600">{i + 1}</span>
                    <span className="flex-1 text-xs text-slate-700">{ms.name}</span>
                    <span className="text-2xs text-slate-400">{formatDateShort(ms.date)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* ═══ Milestones ═══ */}
      {tab === 'milestones' && (
        <div className="card">
          {project.milestones.length === 0 ? (
            <div className="py-12 text-center">
              <Flag className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-sm text-slate-400">אין אבני דרך בפרויקט זה</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {project.milestones.map((ms: any, i: number) => (
                <div key={ms.id} className="px-5 py-3.5 flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    ms.status === 'reached' ? 'bg-emerald-100 text-emerald-700' :
                    ms.status === 'missed' ? 'bg-red-100 text-red-700' :
                    'bg-brand-50 text-brand-700'
                  }`}>{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">{ms.name}</p>
                    <p className="text-xs text-slate-400">{formatDate(ms.date)}</p>
                  </div>
                  <span className={statusChipClass(ms.status)}>{statusLabel(ms.status)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
