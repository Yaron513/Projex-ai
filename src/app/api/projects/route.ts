import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      tasks: true,
      milestones: true,
      phases: true,
    },
  })
  return NextResponse.json(projects)
}

export async function POST(req: NextRequest) {
  const body = await req.json()

  const project = await prisma.project.create({
    data: {
      name: body.name,
      type: body.type || 'general',
      description: body.description || '',
      startDate: body.startDate ? new Date(body.startDate) : null,
      endDate: body.endDate ? new Date(body.endDate) : null,
      budget: body.budget || null,
      status: body.status || 'planning',
    },
  })

  return NextResponse.json(project, { status: 201 })
}
