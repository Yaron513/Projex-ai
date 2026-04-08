import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      phases: { orderBy: { order: 'asc' }, include: { tasks: true } },
      tasks: { orderBy: { order: 'asc' } },
      milestones: { orderBy: { date: 'asc' } },
      goals: true,
      aiDrafts: true,
    },
  })

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  return NextResponse.json(project)
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json()

  // Handle specific actions
  if (body.action === 'updateTask') {
    await prisma.task.update({
      where: { id: body.taskId },
      data: {
        status: body.status,
        progress: body.status === 'completed' ? 100 : body.status === 'pending' ? 0 : undefined,
      },
    })
    return NextResponse.json({ ok: true })
  }

  if (body.action === 'addTask') {
    const taskCount = await prisma.task.count({ where: { projectId: params.id } })
    await prisma.task.create({
      data: {
        name: body.name,
        projectId: params.id,
        phaseId: body.phaseId || null,
        order: taskCount,
        priority: body.priority || 'medium',
      },
    })
    return NextResponse.json({ ok: true })
  }

  // General project update
  const project = await prisma.project.update({
    where: { id: params.id },
    data: {
      name: body.name,
      type: body.type,
      description: body.description,
      startDate: body.startDate ? new Date(body.startDate) : undefined,
      endDate: body.endDate ? new Date(body.endDate) : undefined,
      status: body.status,
      budget: body.budget,
      progress: body.progress,
    },
  })

  return NextResponse.json(project)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.project.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
