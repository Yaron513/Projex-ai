import Link from 'next/link'
import { FolderPlus, FolderKanban, Calendar, ListTodo } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils'

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      tasks: true,
      milestones: true,
    },
  })

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">פרויקטים</h1>
          <p className="text-surface-500">ניהול כל הפרויקטים שלך במקום אחד</p>
        </div>
        <Link href="/projects/new" className="btn-primary flex items-center gap-2">
          <FolderPlus className="w-4 h-4" />
          פרויקט חדש
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderKanban className="w-16 h-16 text-surface-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-surface-700 mb-2">אין פרויקטים עדיין</h3>
          <p className="text-surface-400 mb-6 max-w-sm mx-auto">
            צור את הפרויקט הראשון שלך כדי להתחיל לנהל משימות, לוחות זמנים ויעדים
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/projects/new" className="btn-primary flex items-center gap-2">
              <FolderPlus className="w-4 h-4" />
              צור פרויקט
            </Link>
            <Link href="/ai-planner" className="btn-secondary flex items-center gap-2">
              תכנון AI
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => {
            const tasksDone = project.tasks.filter(t => t.status === 'completed').length
            const progress = project.tasks.length > 0
              ? Math.round((tasksDone / project.tasks.length) * 100)
              : project.progress

            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="card-hover p-5 flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-surface-800 truncate">{project.name}</h3>
                    <p className="text-xs text-surface-400 mt-0.5">{project.type}</p>
                  </div>
                  <span className={`badge ${getStatusColor(project.status)}`}>
                    {getStatusLabel(project.status)}
                  </span>
                </div>

                {project.description && (
                  <p className="text-sm text-surface-500 mb-4 line-clamp-2">{project.description}</p>
                )}

                <div className="mt-auto">
                  {/* Progress */}
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-surface-400">התקדמות</span>
                    <span className="text-xs font-medium text-surface-600">{progress}%</span>
                  </div>
                  <div className="h-1.5 bg-surface-100 rounded-full overflow-hidden mb-4">
                    <div
                      className="h-full bg-primary-500 rounded-full"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Meta */}
                  <div className="flex items-center gap-4 text-xs text-surface-400">
                    <span className="flex items-center gap-1">
                      <ListTodo className="w-3.5 h-3.5" />
                      {project.tasks.length} משימות
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(project.createdAt)}
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
