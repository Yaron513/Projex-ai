import Link from 'next/link'
import {
  FolderPlus,
  BrainCircuit,
  BarChart3,
  Target as TargetIcon,
  DollarSign,
  AlertTriangle,
  Users,
  TrendingUp,
  ArrowLeft,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { formatDate, statusChipClass, statusLabel, priorityChipClass, priorityLabel, pct } from '@/lib/utils'

async function getData() {
  const [projects, tasks, completedTasks, goals, milestones, criticalTasks] = await Promise.all([
    prisma.project.findMany({ orderBy: { createdAt: 'desc' }, take: 5, include: { tasks: true } }),
    prisma.task.count(),
    prisma.task.count({ where: { status: 'completed' } }),
    prisma.goal.count({ where: { status: 'active' } }),
    prisma.milestone.findMany({
      where: { status: 'pending', date: { gte: new Date() } },
      take: 4, orderBy: { date: 'asc' }, include: { project: true },
    }),
    prisma.task.findMany({
      where: { isCritical: true, status: { not: 'completed' } },
      take: 5, orderBy: { endDate: 'asc' }, include: { project: true },
    }),
  ])

  const lateTasks = await prisma.task.count({
    where: { status: { not: 'completed' }, endDate: { lt: new Date() } },
  })

  const totalBudget = await prisma.project.aggregate({ _sum: { budget: true } })

  return {
    projects,
    taskCount: tasks,
    completedTasks,
    activeGoals: goals,
    milestones,
    criticalTasks,
    lateTasks,
    totalBudget: totalBudget._sum.budget || 0,
    projectCount: projects.length,
  }
}

export default async function DashboardPage() {
  const d = await getData()
  const completionRate = pct(d.completedTasks, d.taskCount)

  return (
    <div className="page-shell">
      {/* ─── Hero ─── */}
      <section className="card p-6 md:p-8 mb-6 text-center">
        <div className="mx-auto max-w-md">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-teal-50 flex items-center justify-center">
            <TargetIcon className="w-7 h-7 text-teal-600" />
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-900 mb-1">איך תרצה להתחיל?</h1>
          <p className="text-sm text-slate-500 mb-6">הפוך רעיון או brief לתוכנית עבודה תוך דקות</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/projects/new" className="btn-primary text-sm">
              <FolderPlus className="w-4 h-4" />
              צור פרויקט חדש
            </Link>
            <Link href="/ai-planner" className="btn-teal text-sm">
              <BrainCircuit className="w-4 h-4" />
              צור לוח זמנים עם AI
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Tools row (mobile-first 3 cards) ─── */}
      <section className="mb-6 lg:hidden">
        <p className="section-label">כלים מתקדמים</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { href: '/ai-planner', icon: BrainCircuit, label: 'תכנון AI', color: 'text-teal-600 bg-teal-50' },
            { href: '/analytics', icon: BarChart3, label: 'ניתוח מתקדם', color: 'text-brand-600 bg-brand-50' },
            { href: '/goals', icon: TargetIcon, label: 'מעקב יעדים', color: 'text-emerald-600 bg-emerald-50' },
          ].map(t => (
            <Link key={t.href} href={t.href} className="card-interactive p-4 flex flex-col items-center gap-2 text-center">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.color}`}>
                <t.icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-slate-700">{t.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ─── KPI Cards ─── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <KPI icon={DollarSign} label="תקציב" value={`₪${(d.totalBudget / 1000).toFixed(0)}K`} sub="סך כל הפרויקטים" accent="brand" />
        <KPI icon={TrendingUp} label="התקדמות" value={`${completionRate}%`} sub={`${d.completedTasks}/${d.taskCount} משימות`} accent="teal" />
        <KPI icon={AlertTriangle} label="משימות באיחור" value={String(d.lateTasks)} sub="דורשות טיפול" accent="red" />
        <KPI icon={Users} label="פרויקטים" value={String(d.projectCount)} sub={`${d.activeGoals} יעדים פעילים`} accent="amber" />
      </section>

      {/* ─── Two-column content ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Right: Recent projects + Critical tasks */}
        <div className="lg:col-span-3 space-y-5">
          {/* Recent Projects */}
          <div className="card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">פרויקטים אחרונים</h2>
              <Link href="/projects" className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
                הצג הכל <ArrowLeft className="w-3 h-3" />
              </Link>
            </div>

            {d.projects.length === 0 ? (
              <Empty text="אין פרויקטים עדיין" cta="צור פרויקט" href="/projects/new" />
            ) : (
              <div className="divide-y divide-slate-100">
                {d.projects.map(p => {
                  const done = p.tasks.filter(t => t.status === 'completed').length
                  const prog = pct(done, p.tasks.length)
                  return (
                    <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50/60 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{p.tasks.length} משימות · {formatDate(p.startDate)}</p>
                      </div>
                      <div className="w-20 shrink-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-2xs font-medium text-slate-500">{prog}%</span>
                        </div>
                        <div className="progress-track">
                          <div className="progress-fill bg-brand-500" style={{ width: `${prog}%` }} />
                        </div>
                      </div>
                      <span className={statusChipClass(p.status)}>{statusLabel(p.status)}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {/* Critical Tasks */}
          <div className="card">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">משימות קריטיות</h2>
            </div>
            {d.criticalTasks.length === 0 ? (
              <Empty text="אין משימות קריטיות פתוחות" />
            ) : (
              <div className="divide-y divide-slate-100">
                {d.criticalTasks.map(t => (
                  <div key={t.id} className="flex items-center gap-3 px-5 py-3">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 truncate">{t.name}</p>
                      <p className="text-xs text-slate-400">{t.project.name}</p>
                    </div>
                    <span className={priorityChipClass(t.priority)}>{priorityLabel(t.priority)}</span>
                    {t.endDate && (
                      <span className="text-2xs text-slate-400 shrink-0">
                        {formatDate(t.endDate)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Left: Milestones + Alerts */}
        <div className="lg:col-span-2 space-y-5">
          {/* Milestones */}
          <div className="card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">אבני דרך קרובות</h2>
            </div>
            {d.milestones.length === 0 ? (
              <Empty text="אין אבני דרך קרובות" />
            ) : (
              <div className="divide-y divide-slate-100">
                {d.milestones.map(ms => {
                  const days = Math.ceil((new Date(ms.date).getTime() - Date.now()) / 86_400_000)
                  return (
                    <div key={ms.id} className="flex items-center gap-3 px-5 py-3.5">
                      <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                        <Clock className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 truncate">{ms.name}</p>
                        <p className="text-xs text-slate-400">{ms.project.name}</p>
                      </div>
                      <span className={`text-xs font-medium ${days <= 7 ? 'text-red-500' : 'text-slate-500'}`}>
                        {days <= 0 ? 'היום!' : `${days} ימים`}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Notifications / Alerts */}
          <div className="card">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">התראות</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {d.lateTasks > 0 && (
                <div className="flex items-start gap-3 px-5 py-3.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 shrink-0" />
                  <div>
                    <p className="text-sm text-slate-700">{d.lateTasks} משימות באיחור</p>
                    <p className="text-xs text-slate-400">דורשות תשומת לב מיידית</p>
                  </div>
                </div>
              )}
              {d.milestones.length > 0 && (
                <div className="flex items-start gap-3 px-5 py-3.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                  <div>
                    <p className="text-sm text-slate-700">{d.milestones.length} אבני דרך בשבועות הקרובים</p>
                    <p className="text-xs text-slate-400">ודא שהמשימות מתקדמות כמתוכנן</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3 px-5 py-3.5">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-400 mt-2 shrink-0" />
                <div>
                  <p className="text-sm text-slate-700">אחוז השלמה כללי: {completionRate}%</p>
                  <p className="text-xs text-slate-400">{d.completedTasks} משימות הושלמו מתוך {d.taskCount}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick actions desktop */}
          <div className="hidden lg:block space-y-2">
            <p className="section-label">קיצורים</p>
            {[
              { href: '/ai-planner', icon: BrainCircuit, label: 'תכנון AI', desc: 'בנה לוח זמנים אוטומטי' },
              { href: '/analytics', icon: BarChart3, label: 'ניתוח מתקדם', desc: 'סטטיסטיקות ותובנות' },
              { href: '/goals', icon: TargetIcon, label: 'מעקב יעדים', desc: 'עקוב אחר ההתקדמות' },
            ].map(a => (
              <Link key={a.href} href={a.href} className="card-interactive px-4 py-3 flex items-center gap-3">
                <a.icon className="w-4 h-4 text-slate-400" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700">{a.label}</p>
                  <p className="text-xs text-slate-400">{a.desc}</p>
                </div>
                <ArrowLeft className="w-3.5 h-3.5 text-slate-300" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Sub-components ─── */

function KPI({ icon: Icon, label, value, sub, accent }: {
  icon: any; label: string; value: string; sub: string
  accent: 'brand' | 'teal' | 'red' | 'amber'
}) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600',
    teal: 'bg-teal-50 text-teal-600',
    red: 'bg-red-50 text-red-500',
    amber: 'bg-amber-50 text-amber-600',
  }
  return (
    <div className="card px-4 py-4 md:px-5">
      <div className="flex items-center gap-3 mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors[accent]}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-xs font-medium text-slate-500">{label}</span>
      </div>
      <p className="text-xl font-bold text-slate-900">{value}</p>
      <p className="text-2xs text-slate-400 mt-0.5">{sub}</p>
    </div>
  )
}

function Empty({ text, cta, href }: { text: string; cta?: string; href?: string }) {
  return (
    <div className="py-10 text-center">
      <p className="text-sm text-slate-400 mb-2">{text}</p>
      {cta && href && (
        <Link href={href} className="text-sm text-brand-600 hover:text-brand-700 font-medium">
          {cta}
        </Link>
      )}
    </div>
  )
}
