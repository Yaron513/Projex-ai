'use client'

import {
  FolderKanban, ListTodo, TrendingUp, Target,
  CheckCircle2, Clock, Ban, AlertCircle, BrainCircuit,
} from 'lucide-react'

interface Data {
  totalProjects: number; totalTasks: number; completedTasks: number
  taskStatus: Record<string, number>
  taskPriority: Record<string, number>
  projectStatus: Record<string, number>
  projectProgress: { name: string; progress: number; total: number }[]
  milestones: { reached: number; pending: number; missed: number }
  goals: { achieved: number; active: number; atRisk: number }
}

export default function AnalyticsClient({ data: d }: { data: Data }) {
  const rate = d.totalTasks > 0 ? Math.round((d.completedTasks / d.totalTasks) * 100) : 0
  const empty = d.totalProjects === 0 && d.totalTasks === 0

  if (empty) {
    return (
      <div className="card py-16 text-center">
        <TrendingUp className="w-12 h-12 text-slate-200 mx-auto mb-3" />
        <h3 className="text-base font-semibold text-slate-700 mb-1">אין נתונים עדיין</h3>
        <p className="text-sm text-slate-400">צור פרויקטים ומשימות כדי לראות ניתוח מתקדם</p>
      </div>
    )
  }

  const statuses = [
    { key: 'pending', label: 'ממתין', icon: Clock, color: 'text-slate-400 bg-slate-100' },
    { key: 'in_progress', label: 'בביצוע', icon: TrendingUp, color: 'text-brand-600 bg-brand-50' },
    { key: 'completed', label: 'הושלם', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50' },
    { key: 'blocked', label: 'חסום', icon: Ban, color: 'text-red-500 bg-red-50' },
  ]

  const priorities = [
    { key: 'critical', label: 'קריטי', color: 'bg-red-500' },
    { key: 'high', label: 'גבוה', color: 'bg-orange-400' },
    { key: 'medium', label: 'בינוני', color: 'bg-brand-400' },
    { key: 'low', label: 'נמוך', color: 'bg-slate-300' },
  ]
  const totalP = Object.values(d.taskPriority).reduce((a, b) => a + b, 0) || 1

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPI icon={FolderKanban} label="פרויקטים" value={d.totalProjects} accent="brand" />
        <KPI icon={ListTodo} label="משימות" value={d.totalTasks} accent="amber" />
        <KPI icon={TrendingUp} label="אחוז השלמה" value={`${rate}%`} accent="emerald" />
        <KPI icon={Target} label="יעדים פעילים" value={d.goals.active} accent="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Task status */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">התפלגות סטטוס משימות</h3>
          <div className="space-y-3.5">
            {statuses.map(s => {
              const v = d.taskStatus[s.key] || 0
              const p = d.totalTasks > 0 ? (v / d.totalTasks) * 100 : 0
              return (
                <div key={s.key} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${s.color}`}>
                    <s.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-slate-600">{s.label}</span>
                      <span className="text-xs font-medium text-slate-700">{v}</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill bg-brand-500" style={{ width: `${p}%` }} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Priority */}
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">התפלגות עדיפויות</h3>
          <div className="h-6 rounded-lg overflow-hidden flex mb-4">
            {priorities.map(p => {
              const v = d.taskPriority[p.key] || 0
              return v > 0 ? <div key={p.key} className={p.color} style={{ width: `${(v / totalP) * 100}%` }} title={`${p.label}: ${v}`} /> : null
            })}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {priorities.map(p => (
              <div key={p.key} className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                <span className="text-xs text-slate-600 flex-1">{p.label}</span>
                <span className="text-xs font-medium text-slate-700">{d.taskPriority[p.key] || 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project progress */}
      {d.projectProgress.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-800 mb-4">גרף התקדמות</h3>
          <div className="space-y-3">
            {d.projectProgress.map((p, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-slate-600 w-28 shrink-0 truncate">{p.name}</span>
                <div className="progress-track flex-1 h-3 rounded-full">
                  <div className={`progress-fill h-3 rounded-full ${
                    p.progress >= 75 ? 'bg-emerald-500' : p.progress >= 40 ? 'bg-brand-500' : p.progress > 0 ? 'bg-amber-400' : 'bg-slate-200'
                  }`} style={{ width: `${p.progress}%` }} />
                </div>
                <span className="text-xs font-medium text-slate-600 w-10 text-left">{p.progress}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Milestones + Goals + AI Insights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <SummaryCard title="אבני דרך" items={[
          { label: 'הושגו', value: d.milestones.reached, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'ממתינות', value: d.milestones.pending, color: 'bg-slate-50 text-slate-600' },
          { label: 'פוספסו', value: d.milestones.missed, color: 'bg-red-50 text-red-600' },
        ]} />
        <SummaryCard title="יעדים" items={[
          { label: 'הושגו', value: d.goals.achieved, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'פעילים', value: d.goals.active, color: 'bg-brand-50 text-brand-600' },
          { label: 'בסיכון', value: d.goals.atRisk, color: 'bg-orange-50 text-orange-600' },
        ]} />

        {/* AI Insights */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <BrainCircuit className="w-4 h-4 text-teal-500" />
            <h3 className="text-sm font-semibold text-slate-800">תובנות AI</h3>
          </div>
          <div className="space-y-2.5">
            {rate < 30 && <Insight text="אחוז ההשלמה נמוך — שקול לסקור את סדרי העדיפויות" type="warn" />}
            {d.taskStatus['blocked'] > 0 && <Insight text={`${d.taskStatus['blocked']} משימות חסומות — נדרש טיפול`} type="error" />}
            {rate >= 70 && <Insight text="קצב התקדמות טוב — המשך כך!" type="ok" />}
            {d.goals.atRisk > 0 && <Insight text={`${d.goals.atRisk} יעדים בסיכון — בדוק את לוח הזמנים`} type="warn" />}
            {d.taskStatus['blocked'] === 0 && rate >= 30 && rate < 70 && <Insight text="הפרויקטים מתקדמים בקצב סביר" type="ok" />}
          </div>
        </div>
      </div>
    </div>
  )
}

function KPI({ icon: Icon, label, value, accent }: { icon: any; label: string; value: number | string; accent: string }) {
  const colors: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-600',
    amber: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    violet: 'bg-violet-50 text-violet-600',
  }
  return (
    <div className="card px-4 py-4">
      <div className="flex items-center gap-2.5 mb-2">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${colors[accent]}`}>
          <Icon className="w-3.5 h-3.5" />
        </div>
        <span className="text-xs text-slate-500">{label}</span>
      </div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
    </div>
  )
}

function SummaryCard({ title, items }: { title: string; items: { label: string; value: number; color: string }[] }) {
  return (
    <div className="card p-5">
      <h3 className="text-sm font-semibold text-slate-800 mb-3">{title}</h3>
      <div className="grid grid-cols-3 gap-2">
        {items.map(i => (
          <div key={i.label} className={`rounded-lg p-2.5 text-center ${i.color}`}>
            <p className="text-lg font-bold">{i.value}</p>
            <p className="text-2xs">{i.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function Insight({ text, type }: { text: string; type: 'ok' | 'warn' | 'error' }) {
  const dot = type === 'error' ? 'bg-red-400' : type === 'warn' ? 'bg-amber-400' : 'bg-emerald-400'
  return (
    <div className="flex items-start gap-2">
      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${dot}`} />
      <p className="text-xs text-slate-600">{text}</p>
    </div>
  )
}
