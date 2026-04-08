import { prisma } from '@/lib/prisma'
import { BarChart3 } from 'lucide-react'
import AnalyticsClient from './AnalyticsClient'

async function getAnalyticsData() {
  const [projects, tasks, milestones, goals] = await Promise.all([
    prisma.project.findMany({ include: { tasks: true } }),
    prisma.task.findMany(),
    prisma.milestone.findMany(),
    prisma.goal.findMany(),
  ])

  // Task status distribution
  const tasksByStatus = {
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
    blocked: tasks.filter(t => t.status === 'blocked').length,
  }

  // Priority distribution
  const tasksByPriority = {
    critical: tasks.filter(t => t.priority === 'critical').length,
    high: tasks.filter(t => t.priority === 'high').length,
    medium: tasks.filter(t => t.priority === 'medium').length,
    low: tasks.filter(t => t.priority === 'low').length,
  }

  // Project status distribution
  const projectsByStatus = {
    planning: projects.filter(p => p.status === 'planning').length,
    active: projects.filter(p => p.status === 'active').length,
    on_hold: projects.filter(p => p.status === 'on_hold').length,
    completed: projects.filter(p => p.status === 'completed').length,
  }

  // Project progress
  const projectProgress = projects.map(p => {
    const done = p.tasks.filter(t => t.status === 'completed').length
    const total = p.tasks.length
    return {
      name: p.name.length > 20 ? p.name.substring(0, 20) + '...' : p.name,
      progress: total > 0 ? Math.round((done / total) * 100) : p.progress,
      tasks: total,
    }
  })

  // Milestones
  const milestonesReached = milestones.filter(m => m.status === 'reached').length
  const milestonesMissed = milestones.filter(m => m.status === 'missed').length
  const milestonesPending = milestones.filter(m => m.status === 'pending').length

  // Goals
  const goalsAchieved = goals.filter(g => g.status === 'achieved').length
  const goalsActive = goals.filter(g => g.status === 'active').length
  const goalsAtRisk = goals.filter(g => g.status === 'at_risk').length

  return {
    summary: {
      totalProjects: projects.length,
      totalTasks: tasks.length,
      completionRate: tasks.length > 0 ? Math.round((tasksByStatus.completed / tasks.length) * 100) : 0,
      activeGoals: goalsActive,
    },
    tasksByStatus,
    tasksByPriority,
    projectsByStatus,
    projectProgress,
    milestones: { reached: milestonesReached, missed: milestonesMissed, pending: milestonesPending },
    goals: { achieved: goalsAchieved, active: goalsActive, atRisk: goalsAtRisk },
  }
}

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="page-title flex items-center gap-2">
          <BarChart3 className="w-7 h-7 text-primary-600" />
          ניתוח מתקדם
        </h1>
        <p className="page-subtitle">סטטיסטיקות, תובנות וניתוח ביצועים</p>
      </div>

      <AnalyticsClient data={data} />
    </div>
  )
}
