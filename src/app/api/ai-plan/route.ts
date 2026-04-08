import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateAIPlan } from '@/lib/ai-engine'
import { addDays } from '@/lib/utils'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { prompt, plan: existingPlan, action } = body

  if (!prompt) {
    return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
  }

  // If action is createProject, create from existing plan
  if (action === 'createProject' && existingPlan) {
    const startDate = new Date()
    let currentDate = new Date(startDate)

    // Create project
    const project = await prisma.project.create({
      data: {
        name: existingPlan.projectName,
        type: existingPlan.projectType,
        description: existingPlan.description,
        startDate,
        status: 'planning',
      },
    })

    // Create phases and tasks
    for (let pi = 0; pi < existingPlan.phases.length; pi++) {
      const phaseData = existingPlan.phases[pi]
      const phaseStart = new Date(currentDate)
      const phaseEnd = addDays(phaseStart, phaseData.duration)

      const phase = await prisma.phase.create({
        data: {
          name: phaseData.name,
          order: pi,
          startDate: phaseStart,
          endDate: phaseEnd,
          projectId: project.id,
        },
      })

      let taskDate = new Date(phaseStart)
      for (let ti = 0; ti < phaseData.tasks.length; ti++) {
        const taskData = phaseData.tasks[ti]
        const taskEnd = addDays(taskDate, taskData.duration)

        await prisma.task.create({
          data: {
            name: taskData.name,
            duration: taskData.duration,
            priority: taskData.priority,
            isCritical: taskData.isCritical,
            startDate: taskDate,
            endDate: taskEnd,
            order: ti,
            projectId: project.id,
            phaseId: phase.id,
          },
        })

        // Only advance date for sequential tasks (simplified)
        if (taskData.dependencies.length > 0) {
          taskDate = new Date(taskEnd)
        }
      }

      currentDate = phaseEnd
    }

    // Create milestones
    let milestoneDate = new Date(startDate)
    for (const ms of existingPlan.milestones) {
      const relatedPhase = existingPlan.phases.find(
        (p: any) => p.name === ms.afterPhase
      )
      if (relatedPhase) {
        milestoneDate = addDays(milestoneDate, relatedPhase.duration)
      }

      await prisma.milestone.create({
        data: {
          name: ms.name,
          date: milestoneDate,
          projectId: project.id,
        },
      })
    }

    // Update project end date
    await prisma.project.update({
      where: { id: project.id },
      data: { endDate: currentDate },
    })

    // Save AI draft
    await prisma.aIDraft.create({
      data: {
        prompt,
        summary: existingPlan.summary,
        result: JSON.stringify(existingPlan),
        status: 'applied',
        projectId: project.id,
      },
    })

    return NextResponse.json({ projectId: project.id })
  }

  // Generate plan
  const plan = generateAIPlan(prompt)

  // Save draft
  await prisma.aIDraft.create({
    data: {
      prompt,
      summary: plan.summary,
      result: JSON.stringify(plan),
      status: 'draft',
    },
  })

  return NextResponse.json({ plan })
}
