import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, Calendar, ListTodo, Flag, Clock, TrendingUp } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { statusChipClass, statusLabel, formatDate, pct } from '@/lib/utils'
import ProjectDetailClient from './ProjectDetailClient'

interface Props {
  params: { id: string }
}

export default async function ProjectDetailPage({ params }: Props) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      phases: { orderBy: { order: 'asc' }, include: { tasks: { orderBy: { order: 'asc' } } } },
      tasks: { orderBy: { order: 'asc' } },
      milestones: { orderBy: { date: 'asc' } },
      goals: true,
    },
  })
  if (!project) notFound()

  const done = project.tasks.filter(t => t.status === 'completed').length
  const progress = pct(done, project.tasks.length)

  return (
    <div className="page-shell">
      {/* Back + title */}
      <div className="flex items-start gap-3 mb-5">
        <Link href="/projects" className="p-2 rounded-lg hover:bg-slate-100 transition-colors mt-0.5">
          <ArrowRight className="w-5 h-5 text-slate-400" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="page-title truncate">{project.name}</h1>
            <span className={statusChipClass(project.status)}>{statusLabel(project.status)}</span>
          </div>
          {project.description && <p className="page-desc max-w-xl">{project.description}</p>}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        <Mini icon={ListTodo} label="משימות" value={`${done}/${project.tasks.length}`} />
        <Mini icon={Flag} label="אבני דרך" value={String(project.milestones.length)} />
        <Mini icon={Calendar} label="התחלה" value={formatDate(project.startDate)} />
        <Mini icon={Clock} label="יעד" value={formatDate(project.endDate)} />
        <div className="card px-4 py-3 col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-xs text-slate-500">התקדמות</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-slate-900">{progress}%</span>
            <div className="progress-track flex-1">
              <div className="progress-fill bg-brand-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        </div>
      </div>

      <ProjectDetailClient project={JSON.parse(JSON.stringify(project))} progress={progress} />
    </div>
  )
}

function Mini({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="card px-4 py-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs text-slate-500">{label}</span>
      </div>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}
