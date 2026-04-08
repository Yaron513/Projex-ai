'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Flag,
  Loader2,
  Trash2,
} from 'lucide-react'
import {
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
  formatDate,
} from '@/lib/utils'

interface Props {
  project: any
  progress: number
}

export default function ProjectDetailClient({ project, progress }: Props) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<'tasks' | 'milestones' | 'gantt'>('tasks')
  const [expandedPhases, setExpandedPhases] = useState<string[]>(
    project.phases.map((p: any) => p.id)
  )
  const [addingTask, setAddingTask] = useState(false)
  const [newTaskName, setNewTaskName] = useState('')
  const [savingTask, setSavingTask] = useState(false)

  const togglePhase = (id: string) => {
    setExpandedPhases(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const getTaskIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-500" />
      case 'in_progress': return <Clock className="w-4 h-4 text-blue-500" />
      case 'blocked': return <AlertCircle className="w-4 h-4 text-red-500" />
      default: return <Circle className="w-4 h-4 text-surface-300" />
    }
  }

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed'
    await fetch(`/api/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'updateTask', taskId, status: newStatus }),
    })
    router.refresh()
  }

  const addTask = async () => {
    if (!newTaskName.trim()) return
    setSavingTask(true)
    await fetch(`/api/projects/${project.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'addTask',
        name: newTaskName,
      }),
    })
    setNewTaskName('')
    setAddingTask(false)
    setSavingTask(false)
    router.refresh()
  }

  const deleteProject = async () => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את הפרויקט?')) return
    await fetch(`/api/projects/${project.id}`, { method: 'DELETE' })
    router.push('/projects')
  }

  // Calculate Gantt data
  const ganttStartDate = project.startDate
    ? new Date(project.startDate)
    : project.tasks.length > 0
      ? new Date(Math.min(...project.tasks.filter((t: any) => t.startDate).map((t: any) => new Date(t.startDate).getTime())))
      : new Date()

  const ganttEndDate = project.endDate
    ? new Date(project.endDate)
    : project.tasks.length > 0
      ? new Date(Math.max(...project.tasks.filter((t: any) => t.endDate).map((t: any) => new Date(t.endDate).getTime())))
      : new Date(ganttStartDate.getTime() + 90 * 24 * 60 * 60 * 1000)

  const totalDays = Math.max(1, Math.ceil((ganttEndDate.getTime() - ganttStartDate.getTime()) / (1000 * 60 * 60 * 24)))

  const tabs = [
    { id: 'tasks' as const, label: 'משימות' },
    { id: 'milestones' as const, label: 'אבני דרך' },
    { id: 'gantt' as const, label: 'גנט' },
  ]

  // Tasks not in any phase
  const orphanTasks = project.tasks.filter((t: any) => !t.phaseId)

  return (
    <div>
      {/* Tabs */}
      <div className="flex items-center gap-1 mb-6 border-b border-surface-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-700'
                : 'border-transparent text-surface-500 hover:text-surface-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
        <div className="flex-1" />
        <button
          onClick={deleteProject}
          className="p-2 rounded-lg hover:bg-red-50 text-surface-400 hover:text-red-500 transition-colors mb-1"
          title="מחק פרויקט"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Tasks Tab */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          {/* Phases with tasks */}
          {project.phases.map((phase: any) => (
            <div key={phase.id} className="card">
              <button
                onClick={() => togglePhase(phase.id)}
                className="w-full p-4 flex items-center justify-between hover:bg-surface-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {expandedPhases.includes(phase.id) ? (
                    <ChevronUp className="w-4 h-4 text-surface-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-surface-400" />
                  )}
                  <h3 className="font-medium text-surface-800">{phase.name}</h3>
                  <span className="text-xs text-surface-400">
                    {phase.tasks.filter((t: any) => t.status === 'completed').length}/{phase.tasks.length}
                  </span>
                </div>
                <span className={`badge ${getStatusColor(phase.status)}`}>
                  {getStatusLabel(phase.status)}
                </span>
              </button>

              {expandedPhases.includes(phase.id) && (
                <div className="border-t border-surface-100">
                  {phase.tasks.map((task: any) => (
                    <div
                      key={task.id}
                      className="px-4 py-3 flex items-center gap-3 hover:bg-surface-50 transition-colors border-b border-surface-50 last:border-0"
                    >
                      <button onClick={() => toggleTaskStatus(task.id, task.status)}>
                        {getTaskIcon(task.status)}
                      </button>
                      <span className={`flex-1 text-sm ${task.status === 'completed' ? 'line-through text-surface-400' : 'text-surface-700'}`}>
                        {task.name}
                      </span>
                      {task.isCritical && (
                        <span className="badge-red text-[10px]">קריטי</span>
                      )}
                      <span className={`badge text-[10px] ${getPriorityColor(task.priority)}`}>
                        {getPriorityLabel(task.priority)}
                      </span>
                      {task.duration > 0 && (
                        <span className="text-xs text-surface-400">{task.duration} ימים</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Orphan tasks */}
          {orphanTasks.length > 0 && (
            <div className="card">
              <div className="p-4 border-b border-surface-100">
                <h3 className="font-medium text-surface-800">משימות כלליות</h3>
              </div>
              {orphanTasks.map((task: any) => (
                <div
                  key={task.id}
                  className="px-4 py-3 flex items-center gap-3 hover:bg-surface-50 transition-colors border-b border-surface-50 last:border-0"
                >
                  <button onClick={() => toggleTaskStatus(task.id, task.status)}>
                    {getTaskIcon(task.status)}
                  </button>
                  <span className={`flex-1 text-sm ${task.status === 'completed' ? 'line-through text-surface-400' : 'text-surface-700'}`}>
                    {task.name}
                  </span>
                  <span className={`badge text-[10px] ${getPriorityColor(task.priority)}`}>
                    {getPriorityLabel(task.priority)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Add Task */}
          {addingTask ? (
            <div className="card p-4 flex items-center gap-3">
              <input
                type="text"
                className="input flex-1"
                placeholder="שם המשימה..."
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                autoFocus
              />
              <button onClick={addTask} className="btn-primary text-sm" disabled={savingTask}>
                {savingTask ? <Loader2 className="w-4 h-4 animate-spin" /> : 'הוסף'}
              </button>
              <button onClick={() => setAddingTask(false)} className="btn-secondary text-sm">
                ביטול
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingTask(true)}
              className="card p-4 w-full text-sm text-surface-400 hover:text-surface-600 hover:bg-surface-50 transition-colors flex items-center gap-2 justify-center"
            >
              <Plus className="w-4 h-4" />
              הוסף משימה
            </button>
          )}
        </div>
      )}

      {/* Milestones Tab */}
      {activeTab === 'milestones' && (
        <div className="card">
          {project.milestones.length === 0 ? (
            <div className="p-8 text-center">
              <Flag className="w-10 h-10 text-surface-300 mx-auto mb-3" />
              <p className="text-sm text-surface-400">אין אבני דרך בפרויקט זה</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-100">
              {project.milestones.map((ms: any, i: number) => (
                <div key={ms.id} className="p-4 flex items-center gap-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    ms.status === 'reached'
                      ? 'bg-green-100 text-green-700'
                      : ms.status === 'missed'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-primary-100 text-primary-700'
                  }`}>
                    {i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-surface-800">{ms.name}</p>
                    <p className="text-xs text-surface-400">{formatDate(ms.date)}</p>
                  </div>
                  <span className={`badge ${getStatusColor(ms.status)}`}>
                    {getStatusLabel(ms.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Gantt Tab */}
      {activeTab === 'gantt' && (
        <div className="card overflow-x-auto">
          {project.tasks.filter((t: any) => t.startDate).length === 0 ? (
            <div className="p-8 text-center">
              <Clock className="w-10 h-10 text-surface-300 mx-auto mb-3" />
              <p className="text-sm text-surface-400">אין משימות עם תאריכים להצגת תרשים גנט</p>
            </div>
          ) : (
            <div className="min-w-[600px]">
              {/* Header */}
              <div className="flex border-b border-surface-200 bg-surface-50">
                <div className="w-48 shrink-0 p-3 text-xs font-medium text-surface-500">משימה</div>
                <div className="flex-1 p-3 text-xs font-medium text-surface-500 flex justify-between">
                  <span>{formatDate(ganttStartDate)}</span>
                  <span>{formatDate(ganttEndDate)}</span>
                </div>
              </div>

              {/* Rows */}
              {project.tasks.filter((t: any) => t.startDate).map((task: any) => {
                const taskStart = new Date(task.startDate)
                const taskEnd = task.endDate ? new Date(task.endDate) : new Date(taskStart.getTime() + task.duration * 24 * 60 * 60 * 1000)
                const startOffset = Math.max(0, (taskStart.getTime() - ganttStartDate.getTime()) / (1000 * 60 * 60 * 24))
                const taskDuration = Math.max(1, (taskEnd.getTime() - taskStart.getTime()) / (1000 * 60 * 60 * 24))
                const leftPct = (startOffset / totalDays) * 100
                const widthPct = Math.min((taskDuration / totalDays) * 100, 100 - leftPct)

                return (
                  <div key={task.id} className="flex border-b border-surface-50 hover:bg-surface-50 transition-colors">
                    <div className="w-48 shrink-0 p-3 text-xs text-surface-700 truncate flex items-center gap-2">
                      {getTaskIcon(task.status)}
                      {task.name}
                    </div>
                    <div className="flex-1 p-3 relative">
                      <div
                        className={`gantt-bar absolute h-6 top-1/2 -translate-y-1/2 ${
                          task.isCritical ? 'bg-red-400' :
                          task.status === 'completed' ? 'bg-green-400' :
                          task.status === 'in_progress' ? 'bg-blue-400' :
                          'bg-primary-300'
                        }`}
                        style={{
                          right: `${leftPct}%`,
                          width: `${widthPct}%`,
                          minWidth: '8px',
                        }}
                        title={`${task.name}: ${formatDate(taskStart)} - ${formatDate(taskEnd)}`}
                      />
                    </div>
                  </div>
                )
              })}

              {/* Milestones on Gantt */}
              {project.milestones.map((ms: any) => {
                const msDate = new Date(ms.date)
                const offset = (msDate.getTime() - ganttStartDate.getTime()) / (1000 * 60 * 60 * 24)
                const pct = (offset / totalDays) * 100
                if (pct < 0 || pct > 100) return null

                return (
                  <div key={ms.id} className="flex border-b border-surface-50">
                    <div className="w-48 shrink-0 p-3 text-xs text-amber-600 font-medium truncate flex items-center gap-2">
                      🏁 {ms.name}
                    </div>
                    <div className="flex-1 p-3 relative">
                      <div
                        className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
                        style={{ right: `${pct}%` }}
                      >
                        <div className="w-3 h-3 bg-amber-400 rotate-45 absolute -top-0.5 -right-[5px]" />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
