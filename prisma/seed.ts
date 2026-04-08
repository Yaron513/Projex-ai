import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

async function main() {
  // Clean existing data
  await prisma.dependency.deleteMany()
  await prisma.task.deleteMany()
  await prisma.milestone.deleteMany()
  await prisma.phase.deleteMany()
  await prisma.goal.deleteMany()
  await prisma.aIDraft.deleteMany()
  await prisma.project.deleteMany()

  const now = new Date()

  // Project 1: Software project
  const project1 = await prisma.project.create({
    data: {
      name: 'פיתוח אפליקציית ניהול משימות',
      type: 'תוכנה',
      description: 'פיתוח אפליקציית ווב לניהול משימות צוותי עם ממשק מודרני ותמיכה ב-RTL',
      startDate: addDays(now, -30),
      endDate: addDays(now, 60),
      status: 'active',
      budget: 150000,
      progress: 45,
    },
  })

  const phase1_1 = await prisma.phase.create({
    data: {
      name: 'אפיון ותכנון',
      order: 0,
      startDate: addDays(now, -30),
      endDate: addDays(now, -16),
      status: 'completed',
      projectId: project1.id,
    },
  })

  const phase1_2 = await prisma.phase.create({
    data: {
      name: 'פיתוח',
      order: 1,
      startDate: addDays(now, -15),
      endDate: addDays(now, 30),
      status: 'active',
      projectId: project1.id,
    },
  })

  const phase1_3 = await prisma.phase.create({
    data: {
      name: 'בדיקות והשקה',
      order: 2,
      startDate: addDays(now, 31),
      endDate: addDays(now, 60),
      status: 'pending',
      projectId: project1.id,
    },
  })

  // Tasks for Phase 1
  await prisma.task.createMany({
    data: [
      { name: 'ניתוח דרישות', duration: 5, status: 'completed', priority: 'critical', isCritical: true, progress: 100, order: 0, startDate: addDays(now, -30), endDate: addDays(now, -25), projectId: project1.id, phaseId: phase1_1.id },
      { name: 'עיצוב UX/UI', duration: 7, status: 'completed', priority: 'high', isCritical: true, progress: 100, order: 1, startDate: addDays(now, -25), endDate: addDays(now, -18), projectId: project1.id, phaseId: phase1_1.id },
      { name: 'תכנון ארכיטקטורה', duration: 3, status: 'completed', priority: 'critical', isCritical: true, progress: 100, order: 2, startDate: addDays(now, -18), endDate: addDays(now, -15), projectId: project1.id, phaseId: phase1_1.id },
    ],
  })

  // Tasks for Phase 2
  await prisma.task.createMany({
    data: [
      { name: 'הקמת סביבת פיתוח', duration: 2, status: 'completed', priority: 'high', isCritical: true, progress: 100, order: 0, startDate: addDays(now, -15), endDate: addDays(now, -13), projectId: project1.id, phaseId: phase1_2.id },
      { name: 'פיתוח Backend - API', duration: 15, status: 'in_progress', priority: 'critical', isCritical: true, progress: 60, order: 1, startDate: addDays(now, -13), endDate: addDays(now, 2), projectId: project1.id, phaseId: phase1_2.id },
      { name: 'פיתוח Frontend', duration: 15, status: 'in_progress', priority: 'critical', isCritical: true, progress: 40, order: 2, startDate: addDays(now, -10), endDate: addDays(now, 5), projectId: project1.id, phaseId: phase1_2.id },
      { name: 'אינטגרציה', duration: 7, status: 'pending', priority: 'high', isCritical: true, progress: 0, order: 3, startDate: addDays(now, 5), endDate: addDays(now, 12), projectId: project1.id, phaseId: phase1_2.id },
      { name: 'עיצוב רספונסיבי', duration: 5, status: 'pending', priority: 'medium', isCritical: false, progress: 0, order: 4, startDate: addDays(now, 12), endDate: addDays(now, 17), projectId: project1.id, phaseId: phase1_2.id },
    ],
  })

  // Tasks for Phase 3
  await prisma.task.createMany({
    data: [
      { name: 'בדיקות יחידה', duration: 5, status: 'pending', priority: 'high', isCritical: false, progress: 0, order: 0, startDate: addDays(now, 31), endDate: addDays(now, 36), projectId: project1.id, phaseId: phase1_3.id },
      { name: 'בדיקות E2E', duration: 5, status: 'pending', priority: 'high', isCritical: true, progress: 0, order: 1, startDate: addDays(now, 36), endDate: addDays(now, 41), projectId: project1.id, phaseId: phase1_3.id },
      { name: 'העלאה לייצור', duration: 2, status: 'pending', priority: 'critical', isCritical: true, progress: 0, order: 2, startDate: addDays(now, 55), endDate: addDays(now, 57), projectId: project1.id, phaseId: phase1_3.id },
    ],
  })

  // Milestones for Project 1
  await prisma.milestone.createMany({
    data: [
      { name: 'אישור אפיון', date: addDays(now, -16), status: 'reached', projectId: project1.id },
      { name: 'סיום פיתוח MVP', date: addDays(now, 17), status: 'pending', projectId: project1.id },
      { name: 'אישור QA', date: addDays(now, 45), status: 'pending', projectId: project1.id },
      { name: 'השקה', date: addDays(now, 60), status: 'pending', projectId: project1.id },
    ],
  })

  // Project 2: Construction
  const project2 = await prisma.project.create({
    data: {
      name: 'שיפוץ משרדי חברה',
      type: 'בנייה',
      description: 'שיפוץ מקיף של משרדי החברה - 300 מ"ר כולל חדרי ישיבות, אופן ספייס ומטבחון',
      startDate: addDays(now, -10),
      endDate: addDays(now, 80),
      status: 'active',
      budget: 500000,
      progress: 15,
    },
  })

  const phase2_1 = await prisma.phase.create({
    data: {
      name: 'תכנון ואישורים',
      order: 0,
      startDate: addDays(now, -10),
      endDate: addDays(now, 5),
      status: 'active',
      projectId: project2.id,
    },
  })

  await prisma.task.createMany({
    data: [
      { name: 'סקר מבנה קיים', duration: 3, status: 'completed', priority: 'high', isCritical: true, progress: 100, order: 0, startDate: addDays(now, -10), endDate: addDays(now, -7), projectId: project2.id, phaseId: phase2_1.id },
      { name: 'תכנון אדריכלי', duration: 7, status: 'in_progress', priority: 'critical', isCritical: true, progress: 50, order: 1, startDate: addDays(now, -7), endDate: addDays(now, 0), projectId: project2.id, phaseId: phase2_1.id },
      { name: 'הגשת היתרים', duration: 5, status: 'pending', priority: 'high', isCritical: true, progress: 0, order: 2, startDate: addDays(now, 0), endDate: addDays(now, 5), projectId: project2.id, phaseId: phase2_1.id },
    ],
  })

  await prisma.milestone.createMany({
    data: [
      { name: 'אישור תוכניות', date: addDays(now, 5), status: 'pending', projectId: project2.id },
      { name: 'סיום עבודות גרעין', date: addDays(now, 45), status: 'pending', projectId: project2.id },
      { name: 'מסירת משרדים', date: addDays(now, 80), status: 'pending', projectId: project2.id },
    ],
  })

  // Project 3: Marketing
  const project3 = await prisma.project.create({
    data: {
      name: 'קמפיין השקת מוצר חדש',
      type: 'שיווק',
      description: 'קמפיין דיגיטלי רב-ערוצי להשקת מוצר SaaS חדש בשוק הישראלי',
      startDate: addDays(now, 5),
      endDate: addDays(now, 65),
      status: 'planning',
      budget: 80000,
      progress: 0,
    },
  })

  // Goals
  await prisma.goal.createMany({
    data: [
      { name: 'השלמת 80% מהמשימות עד סוף החודש', targetValue: 80, currentValue: 45, unit: '%', dueDate: addDays(now, 30), status: 'active', projectId: project1.id },
      { name: 'עמידה בתקציב', targetValue: 150000, currentValue: 67500, unit: '₪', dueDate: addDays(now, 60), status: 'active', projectId: project1.id },
      { name: 'סיום שיפוץ עד המועד', targetValue: 100, currentValue: 15, unit: '%', dueDate: addDays(now, 80), status: 'active', projectId: project2.id },
      { name: '1000 לידים מהקמפיין', targetValue: 1000, currentValue: 0, unit: 'לידים', dueDate: addDays(now, 65), status: 'active', projectId: project3.id },
      { name: 'שביעות רצון לקוחות', targetValue: 4.5, currentValue: 4.2, unit: 'מתוך 5', status: 'active' },
    ],
  })

  console.log('Seed data created successfully!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
