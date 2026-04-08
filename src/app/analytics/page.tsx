import { prisma } from '@/lib/prisma'
import AnalyticsClient from './AnalyticsClient'

async function getData() {
  const [projects, tasks, milestones, goals] = await Promise.all([
    prisma.project.findMany({ include: { tasks: true } }),
    prisma.task.findMany(),
    prisma.milestone.findMany(),
    prisma.goal.findMany(),
  ])

  const byStatus = (arr: any[], field = 'status') => {
    const m: Record<string, number> = {}
    arr.forEach(i => { m[i[field]] = (m[i[field]] || 0) + 1 })
    return m
  }

  const taskStatus = byStatus(tasks)
  const taskPriority = byStatus(tasks, 'priority')
  const projectStatus = byStatus(projects)

  const projectProgress = projects.map(p => {
    const d = p.tasks.filter((t: any) => t.status === 'completed').length
    return { name: p.name.length > 25 ? p.name.slice(0, 25) + '...' : p.name, progress: p.tasks.length > 0 ? Math.round((d / p.tasks.length) * 100) : p.progress, total: p.tasks.length }
  })

  return {
    totalProjects: projects.length,
    totalTasks: tasks.length,
    completedTasks: taskStatus['completed'] || 0,
    taskStatus: { pending: taskStatus['pending'] || 0, in_progress: taskStatus['in_progress'] || 0, completed: taskStatus['completed'] || 0, blocked: taskStatus['blocked'] || 0 },
    taskPriority: { critical: taskPriority['critical'] || 0, high: taskPriority['high'] || 0, medium: taskPriority['medium'] || 0, low: taskPriority['low'] || 0 },
    projectStatus: { planning: projectStatus['planning'] || 0, active: projectStatus['active'] || 0, on_hold: projectStatus['on_hold'] || 0, completed: projectStatus['completed'] || 0 },
    projectProgress,
    milestones: { reached: milestones.filter(m => m.status === 'reached').length, pending: milestones.filter(m => m.status === 'pending').length, missed: milestones.filter(m => m.status === 'missed').length },
    goals: { achieved: goals.filter(g => g.status === 'achieved').length, active: goals.filter(g => g.status === 'active').length, atRisk: goals.filter(g => g.status === 'at_risk').length },
  }
}

export default async function AnalyticsPage() {
  const data = await getData()
  return (
    <div className="page-shell">
      <div className="page-header">
        <h1 className="page-title">ניתוח מתקדם</h1>
        <p className="page-desc">סטטיסטיקות, תובנות וניתוח ביצועים</p>
      </div>
      <AnalyticsClient data={data} />
    </div>
  )
}
