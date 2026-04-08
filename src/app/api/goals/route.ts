import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const goals = await prisma.goal.findMany({
    orderBy: { createdAt: 'desc' },
    include: { project: true },
  })
  return NextResponse.json(goals)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  const goal = await prisma.goal.create({
    data: {
      name: body.name,
      description: body.description || '',
      targetValue: body.targetValue ?? 100,
      currentValue: body.currentValue ?? 0,
      unit: body.unit || '%',
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      projectId: body.projectId || null,
    },
  })

  return NextResponse.json(goal, { status: 201 })
}
