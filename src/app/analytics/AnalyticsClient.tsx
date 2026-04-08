'use client'

import {
  FolderKanban,
  ListTodo,
  TrendingUp,
  Target,
  CheckCircle2,
  Clock,
  AlertCircle,
  Ban,
} from 'lucide-react'

interface AnalyticsData {
  summary: {
    totalProjects: number
    totalTasks: number
    completionRate: number
    activeGoals: number
  }
  tasksByStatus: { pending: number; in_progress: number; completed: number; blocked: number }
  tasksByPriority: { critical: number; high: number; medium: number; low: number }
  projectsByStatus: { planning: number; active: number; on_hold: number; completed: number }
  projectProgress: { name: string; progress: number; tasks: number }[]
  milestones: { reached: number; missed: number; pending: number }
  goals: { achieved: number; active: number; atRisk: number }
}

function ProgressBar({ value, color, label }: { value: number; color: string; label: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-surface-600 w-24 shrink-0">{label}</span>
      <div className="flex-1 h-4 bg-surface-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${color} animate-progress`}
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="text-xs font-medium text-surface-600 w-10 text-left">{value}%</span>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: any; label: string; value: number | string; color: string
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-2xl font-bold text-surface-900">{value}</span>
      </div>
      <p className="text-sm text-surface-500">{label}</p>
    </div>
  )
}

export default function AnalyticsClient({ data }: { data: AnalyticsData }) {
  const hasData = data.summary.totalProjects > 0 || data.summary.totalTasks > 0

  if (!hasData) {
    return (
      <div className="card p-12 text-center">
        <TrendingUp className="w-16 h-16 text-surface-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-surface-700 mb-2">אין נתונים עדיין</h3>
        <p className="text-surface-400 max-w-sm mx-auto">
          צור פרויקטים ומשימות כדי לראות ניתוח מתקדם של הביצועים שלך
        </p>
      </div>
    )
  }

  const statusItems = [
    { label: 'ממתין', value: data.tasksByStatus.pending, icon: Clock, color: 'text-surface-400 bg-surface-100' },
    { label: 'בביצוע', value: data.tasksByStatus.in_progress, icon: TrendingUp, color: 'text-blue-600 bg-blue-100' },
    { label: 'הושלם', value: data.tasksByStatus.completed, icon: CheckCircle2, color: 'text-green-600 bg-green-100' },
    { label: 'חסום', value: data.tasksByStatus.blocked, icon: Ban, color: 'text-red-600 bg-red-100' },
  ]

  const priorityColors: Record<string, string> = {
    critical: 'bg-red-500',
    high: 'bg-orange-400',
    medium: 'bg-blue-400',
    low: 'bg-surface-300',
  }

  const priorityLabels: Record<string, string> = {
    critical: 'קריטי',
    high: 'גבוה',
    medium: 'בינוני',
    low: 'נמוך',
  }

  const totalPriority = Object.values(data.tasksByPriority).reduce((a, b) => a + b, 0) || 1

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} label="סה״כ פרויקטים" value={data.summary.totalProjects} color="bg-primary-100 text-primary-600" />
        <StatCard icon={ListTodo} label="סה״כ משימות" value={data.summary.totalTasks} color="bg-amber-100 text-amber-600" />
        <StatCard icon={TrendingUp} label="אחוז השלמה" value={`${data.summary.completionRate}%`} color="bg-green-100 text-green-600" />
        <StatCard icon={Target} label="יעדים פעילים" value={data.summary.activeGoals} color="bg-purple-100 text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <div className="card">
          <div className="p-5 border-b border-surface-100">
            <h3 className="font-semibold text-surface-800">התפלגות סטטוס משימות</h3>
          </div>
          <div className="p-5 space-y-4">
            {statusItems.map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-surface-700">{item.label}</span>
                    <span className="text-sm font-medium text-surface-800">{item.value}</span>
                  </div>
                  <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary-500 rounded-full animate-progress"
                      style={{
                        width: `${data.summary.totalTasks > 0 ? (item.value / data.summary.totalTasks) * 100 : 0}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="card">
          <div className="p-5 border-b border-surface-100">
            <h3 className="font-semibold text-surface-800">התפלגות עדיפויות</h3>
          </div>
          <div className="p-5">
            {/* Visual bar */}
            <div className="h-8 rounded-lg overflow-hidden flex mb-4">
              {Object.entries(data.tasksByPriority).map(([key, value]) => (
                value > 0 && (
                  <div
                    key={key}
                    className={`${priorityColors[key]} transition-all`}
                    style={{ width: `${(value / totalPriority) * 100}%` }}
                    title={`${priorityLabels[key]}: ${value}`}
                  />
                )
              ))}
            </div>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(data.tasksByPriority).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${priorityColors[key]}`} />
                  <span className="text-sm text-surface-600">{priorityLabels[key]}</span>
                  <span className="text-sm font-medium text-surface-800 mr-auto">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Project Progress */}
      {data.projectProgress.length > 0 && (
        <div className="card">
          <div className="p-5 border-b border-surface-100">
            <h3 className="font-semibold text-surface-800">התקדמות פרויקטים</h3>
          </div>
          <div className="p-5 space-y-4">
            {data.projectProgress.map((project, idx) => (
              <ProgressBar
                key={idx}
                label={project.name}
                value={project.progress}
                color={
                  project.progress >= 75 ? 'bg-green-500' :
                  project.progress >= 50 ? 'bg-blue-500' :
                  project.progress >= 25 ? 'bg-amber-500' :
                  'bg-surface-300'
                }
              />
            ))}
          </div>
        </div>
      )}

      {/* Milestones & Goals Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold text-surface-800 mb-4">סיכום אבני דרך</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-green-50">
              <p className="text-2xl font-bold text-green-600">{data.milestones.reached}</p>
              <p className="text-xs text-green-600">הושגו</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-surface-50">
              <p className="text-2xl font-bold text-surface-600">{data.milestones.pending}</p>
              <p className="text-xs text-surface-500">ממתינות</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-red-50">
              <p className="text-2xl font-bold text-red-600">{data.milestones.missed}</p>
              <p className="text-xs text-red-600">פוספסו</p>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-surface-800 mb-4">סיכום יעדים</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-green-50">
              <p className="text-2xl font-bold text-green-600">{data.goals.achieved}</p>
              <p className="text-xs text-green-600">הושגו</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-blue-50">
              <p className="text-2xl font-bold text-blue-600">{data.goals.active}</p>
              <p className="text-xs text-blue-500">פעילים</p>
            </div>
            <div className="text-center p-3 rounded-lg bg-orange-50">
              <p className="text-2xl font-bold text-orange-600">{data.goals.atRisk}</p>
              <p className="text-xs text-orange-600">בסיכון</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
