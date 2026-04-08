import { prisma } from '@/lib/prisma'
import GoalsClient from './GoalsClient'

export default async function GoalsPage() {
  const [goals, projects] = await Promise.all([
    prisma.goal.findMany({ orderBy: { createdAt: 'desc' }, include: { project: true } }),
    prisma.project.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ])

  return (
    <div className="page-shell">
      <div className="page-header">
        <h1 className="page-title">מעקב יעדים</h1>
        <p className="page-desc">הגדר ועקוב אחר היעדים של הפרויקטים שלך</p>
      </div>
      <GoalsClient
        initialGoals={JSON.parse(JSON.stringify(goals))}
        projects={JSON.parse(JSON.stringify(projects))}
      />
    </div>
  )
}
