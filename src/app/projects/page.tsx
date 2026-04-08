import Link from 'next/link'
import { FolderPlus, FolderKanban, Search } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { statusChipClass, statusLabel, formatDate, pct } from '@/lib/utils'

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: { tasks: true, milestones: true },
  })

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">פרויקטים</h1>
          <p className="page-desc">ניהול כל הפרויקטים שלך במקום אחד</p>
        </div>
        <Link href="/projects/new" className="btn-primary text-sm self-start">
          <FolderPlus className="w-4 h-4" />
          פרויקט חדש
        </Link>
      </div>

      {/* Search (visible on all) */}
      <div className="relative mb-5 max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input type="text" placeholder="חיפוש פרויקטים..." className="input pr-9" />
      </div>

      {projects.length === 0 ? (
        <div className="card py-16 text-center">
          <FolderKanban className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700 mb-1">אין פרויקטים עדיין</h3>
          <p className="text-sm text-slate-400 mb-5 max-w-xs mx-auto">
            צור את הפרויקט הראשון שלך או השתמש ב-AI כדי לבנות תוכנית עבודה אוטומטית
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/projects/new" className="btn-primary text-sm">צור פרויקט</Link>
            <Link href="/ai-planner" className="btn-teal text-sm">תכנון AI</Link>
          </div>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block table-wrap">
            <table>
              <thead>
                <tr>
                  <th>פרויקט</th>
                  <th>סוג</th>
                  <th>סטטוס</th>
                  <th>משימות</th>
                  <th>התקדמות</th>
                  <th>תאריך יעד</th>
                </tr>
              </thead>
              <tbody>
                {projects.map(p => {
                  const done = p.tasks.filter(t => t.status === 'completed').length
                  const prog = pct(done, p.tasks.length)
                  return (
                    <tr key={p.id}>
                      <td>
                        <Link href={`/projects/${p.id}`} className="text-sm font-medium text-slate-800 hover:text-brand-600 transition-colors">
                          {p.name}
                        </Link>
                      </td>
                      <td className="text-sm text-slate-500">{p.type}</td>
                      <td><span className={statusChipClass(p.status)}>{statusLabel(p.status)}</span></td>
                      <td className="text-sm text-slate-600">{done}/{p.tasks.length}</td>
                      <td>
                        <div className="flex items-center gap-2 w-28">
                          <div className="progress-track flex-1">
                            <div className="progress-fill bg-brand-500" style={{ width: `${prog}%` }} />
                          </div>
                          <span className="text-xs text-slate-500 w-8 text-left">{prog}%</span>
                        </div>
                      </td>
                      <td className="text-sm text-slate-500">{formatDate(p.endDate)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {projects.map(p => {
              const done = p.tasks.filter(t => t.status === 'completed').length
              const prog = pct(done, p.tasks.length)
              return (
                <Link key={p.id} href={`/projects/${p.id}`} className="card-interactive p-4 block">
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800 truncate">{p.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{p.type} · {formatDate(p.endDate)}</p>
                    </div>
                    <span className={statusChipClass(p.status)}>{statusLabel(p.status)}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <div className="progress-track flex-1">
                      <div className="progress-fill bg-brand-500" style={{ width: `${prog}%` }} />
                    </div>
                    <span className="text-xs text-slate-500">{prog}%</span>
                    <span className="text-xs text-slate-400">· {p.tasks.length} משימות</span>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Summary */}
          <p className="text-xs text-slate-400 mt-4">
            {projects.length} פרויקטים · {projects.filter(p => p.status === 'active').length} פעילים
          </p>
        </>
      )}
    </div>
  )
}
