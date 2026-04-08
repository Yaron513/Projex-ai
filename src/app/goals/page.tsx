import { prisma } from '@/lib/prisma'
import { Target } from 'lucide-react'
import GoalsClient from './GoalsClient'

export default async function GoalsPage() {
  const goals = await prisma.goal.findMany({
    orderBy: { createdAt: 'desc' },
    include: { project: true },
  })

  const projects = await prisma.project.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  })

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="page-title flex items-center gap-2">
          <Target className="w-7 h-7 text-primary-600" />
          מעקב יעדים
        </h1>
        <p className="page-subtitle">הגדר ועקוב אחר היעדים של הפרויקטים שלך</p>
      </div>

      <GoalsClient
        initialGoals={JSON.parse(JSON.stringify(goals))}
        projects={JSON.parse(JSON.stringify(projects))}
      />
    </div>
  )
}
