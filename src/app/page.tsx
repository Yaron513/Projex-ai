import Link from 'next/link'
import {
  FolderPlus,
  BrainCircuit,
  BarChart3,
  Target,
  ArrowLeft,
  Sparkles,
  FolderKanban,
  CheckCircle2,
  Clock,
  AlertTriangle,
} from 'lucide-react'
import { prisma } from '@/lib/prisma'

async function getStats() {
  const [projectCount, taskCount, completedTasks, activeGoals] = await Promise.all([
    prisma.project.count(),
    prisma.task.count(),
    prisma.task.count({ where: { status: 'completed' } }),
    prisma.goal.count({ where: { status: 'active' } }),
  ])

  const recentProjects = await prisma.project.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { tasks: true },
  })

  const upcomingMilestones = await prisma.milestone.findMany({
    where: {
      status: 'pending',
      date: { gte: new Date() },
    },
    take: 5,
    orderBy: { date: 'asc' },
    include: { project: true },
  })

  return {
    projectCount,
    taskCount,
    completedTasks,
    activeGoals,
    recentProjects,
    upcomingMilestones,
  }
}

export default async function DashboardPage() {
  const stats = await getStats()
  const completionRate = stats.taskCount > 0
    ? Math.round((stats.completedTasks / stats.taskCount) * 100)
    : 0

  return (
    <div className="page-container">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="page-title">שלום! ברוך הבא ל-PROJEX AI</h1>
        <p className="page-subtitle">מערכת ניהול פרויקטים חכמה — התחל לתכנן, לנתח ולנהל</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <FolderKanban className="w-5 h-5 text-primary-600" />
            </div>
            <span className="text-2xl font-bold text-surface-900">{stats.projectCount}</span>
          </div>
          <p className="text-sm text-surface-500">פרויקטים</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <span className="text-2xl font-bold text-surface-900">{stats.taskCount}</span>
          </div>
          <p className="text-sm text-surface-500">משימות</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
            <span className="text-2xl font-bold text-surface-900">{completionRate}%</span>
          </div>
          <p className="text-sm text-surface-500">אחוז השלמה</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <span className="text-2xl font-bold text-surface-900">{stats.activeGoals}</span>
          </div>
          <p className="text-sm text-surface-500">יעדים פעילים</p>
        </div>
      </div>

      {/* Main CTA + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Main CTA Card */}
        <div className="lg:col-span-2 card bg-gradient-to-bl from-primary-600 to-primary-800 border-0 p-8 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-6 h-6" />
                <span className="text-sm font-medium opacity-80">התחל עכשיו</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">צור את הפרויקט הראשון שלך</h2>
              <p className="text-primary-100 mb-6 max-w-md">
                תאר את הפרויקט שלך בכמה מילים, וה-AI שלנו יבנה עבורך לוח זמנים מקצועי עם שלבים, משימות ואבני דרך
              </p>
              <div className="flex gap-3">
                <Link
                  href="/projects/new"
                  className="bg-white text-primary-700 px-5 py-2.5 rounded-lg font-medium hover:bg-primary-50 transition-colors inline-flex items-center gap-2"
                >
                  <FolderPlus className="w-4 h-4" />
                  צור פרויקט
                </Link>
                <Link
                  href="/ai-planner"
                  className="bg-primary-500 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-400 transition-colors border border-primary-400 inline-flex items-center gap-2"
                >
                  <BrainCircuit className="w-4 h-4" />
                  תכנון AI
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-surface-500 mb-2">פעולות מהירות</h3>
          <Link href="/ai-planner" className="card-hover p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
              <BrainCircuit className="w-5 h-5 text-violet-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-800">תכנון AI</p>
              <p className="text-xs text-surface-400">בנה לוח זמנים אוטומטי</p>
            </div>
            <ArrowLeft className="w-4 h-4 text-surface-300" />
          </Link>

          <Link href="/analytics" className="card-hover p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5 text-cyan-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-800">ניתוח מתקדם</p>
              <p className="text-xs text-surface-400">סטטיסטיקות ותובנות</p>
            </div>
            <ArrowLeft className="w-4 h-4 text-surface-300" />
          </Link>

          <Link href="/goals" className="card-hover p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-surface-800">מעקב יעדים</p>
              <p className="text-xs text-surface-400">עקוב אחר ההתקדמות</p>
            </div>
            <ArrowLeft className="w-4 h-4 text-surface-300" />
          </Link>
        </div>
      </div>

      {/* Recent Projects & Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Projects */}
        <div className="card">
          <div className="p-5 border-b border-surface-100 flex items-center justify-between">
            <h3 className="font-semibold text-surface-800">פרויקטים אחרונים</h3>
            <Link href="/projects" className="text-sm text-primary-600 hover:text-primary-700">
              הצג הכל
            </Link>
          </div>
          {stats.recentProjects.length === 0 ? (
            <div className="p-8 text-center">
              <FolderKanban className="w-10 h-10 text-surface-300 mx-auto mb-3" />
              <p className="text-sm text-surface-400">אין פרויקטים עדיין</p>
              <Link href="/projects/new" className="text-sm text-primary-600 hover:underline mt-1 inline-block">
                צור פרויקט ראשון
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-surface-100">
              {stats.recentProjects.map((project) => {
                const tasksDone = project.tasks.filter(t => t.status === 'completed').length
                const progress = project.tasks.length > 0
                  ? Math.round((tasksDone / project.tasks.length) * 100)
                  : project.progress
                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="p-4 flex items-center gap-4 hover:bg-surface-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-800 truncate">{project.name}</p>
                      <p className="text-xs text-surface-400">{project.tasks.length} משימות</p>
                    </div>
                    <div className="w-24">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-surface-500">{progress}%</span>
                      </div>
                      <div className="h-1.5 bg-surface-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-500 rounded-full animate-progress"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        {/* Upcoming Milestones */}
        <div className="card">
          <div className="p-5 border-b border-surface-100 flex items-center justify-between">
            <h3 className="font-semibold text-surface-800">אבני דרך קרובות</h3>
            <Link href="/goals" className="text-sm text-primary-600 hover:text-primary-700">
              הצג הכל
            </Link>
          </div>
          {stats.upcomingMilestones.length === 0 ? (
            <div className="p-8 text-center">
              <AlertTriangle className="w-10 h-10 text-surface-300 mx-auto mb-3" />
              <p className="text-sm text-surface-400">אין אבני דרך קרובות</p>
            </div>
          ) : (
            <div className="divide-y divide-surface-100">
              {stats.upcomingMilestones.map((ms) => {
                const daysLeft = Math.ceil(
                  (new Date(ms.date).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                )
                return (
                  <div key={ms.id} className="p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                      <span className="text-lg">🏁</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-surface-800 truncate">{ms.name}</p>
                      <p className="text-xs text-surface-400">{ms.project.name}</p>
                    </div>
                    <div className="text-left">
                      <span className={`text-xs font-medium ${daysLeft <= 7 ? 'text-red-600' : 'text-surface-500'}`}>
                        {daysLeft <= 0 ? 'היום!' : `עוד ${daysLeft} ימים`}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
