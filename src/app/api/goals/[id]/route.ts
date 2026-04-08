import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = await req.json()

  // Auto-determine status based on progress
  let status = body.status
  if (body.currentValue !== undefined && !status) {
    const goal = await prisma.goal.findUnique({ where: { id: params.id } })
    if (goal) {
      const progress = goal.targetValue > 0 ? body.currentValue / goal.targetValue : 0
      if (progress >= 1) status = 'achieved'
      else if (goal.dueDate && new Date(goal.dueDate) < new Date() && progress < 1) status = 'at_risk'
      else status = 'active'
    }
  }

  const goal = await prisma.goal.update({
    where: { id: params.id },
    data: {
      name: body.name,
      description: body.description,
      targetValue: body.targetValue,
      currentValue: body.currentValue,
      unit: body.unit,
      dueDate: body.dueDate ? new Date(body.dueDate) : undefined,
      projectId: body.projectId,
      status,
    },
  })

  return NextResponse.json(goal)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  await prisma.goal.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
