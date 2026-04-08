import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Calendar, ListTodo, Flag, Clock, Users } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import {
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  getPriorityLabel,
  formatDate,
} from '@/lib/utils'
import ProjectDetailClient from './ProjectDetailClient'

interface Props {
  params: { id: string }
}

export default async function ProjectDetailPage({ params }: Props) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      phases: {
        orderBy: { order: 'asc' },
        include: { tasks: { orderBy: { order: 'asc' } } },
      },
      tasks: { orderBy: { order: 'asc' } },
      milestones: { orderBy: { date: 'asc' } },
      goals: true,
    },
  })

  if (!project) notFound()

  const completedTasks = project.tasks.filter(t => t.status === 'completed').length
  const progress = project.tasks.length > 0
    ? Math.round((completedTasks / project.tasks.length) * 100)
    : project.progress

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-start gap-3 mb-6">
        <Link href="/projects" className="p-2 rounded-lg hover:bg-surface-100 transition-colors mt-1">
          <ArrowRight className="w-5 h-5 text-surface-400" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="page-title">{project.name}</h1>
            <span className={`badge ${getStatusColor(project.status)}`}>
              {getStatusLabel(project.status)}
            </span>
          </div>
          {project.description && (
            <p className="text-surface-500 text-sm max-w-2xl">{project.description}</p>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <ListTodo className="w-4 h-4 text-surface-400" />
            <span className="text-xs text-surface-500">משימות</span>
          </div>
          <p className="text-lg font-bold">{completedTasks}/{project.tasks.length}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Flag className="w-4 h-4 text-surface-400" />
            <span className="text-xs text-surface-500">אבני דרך</span>
          </div>
          <p className="text-lg font-bold">{project.milestones.length}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-surface-400" />
            <span className="text-xs text-surface-500">התחלה</span>
          </div>
          <p className="text-sm font-medium">{formatDate(project.startDate)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-surface-400" />
            <span className="text-xs text-surface-500">יעד</span>
          </div>
          <p className="text-sm font-medium">{formatDate(project.endDate)}</p>
        </div>
        <div className="card p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-surface-400" />
            <span className="text-xs text-surface-500">התקדמות</span>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold">{progress}%</p>
            <div className="flex-1 h-2 bg-surface-100 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Client component for interactive sections */}
      <ProjectDetailClient
        project={JSON.parse(JSON.stringify(project))}
        progress={progress}
      />
    </div>
  )
}
