import { AIPlanResult } from '@/types'

const PROJECT_TEMPLATES: Record<string, Partial<AIPlanResult>> = {
  construction: {
    projectType: 'בנייה',
    phases: [
      {
        name: 'תכנון ועיצוב',
        duration: 30,
        tasks: [
          { name: 'סקר אתר וניתוח קרקע', duration: 5, priority: 'high', isCritical: true, dependencies: [] },
          { name: 'תכנון אדריכלי', duration: 15, priority: 'critical', isCritical: true, dependencies: ['סקר אתר וניתוח קרקע'] },
          { name: 'תכנון הנדסי', duration: 12, priority: 'high', isCritical: true, dependencies: ['תכנון אדריכלי'] },
          { name: 'הגשת היתר בנייה', duration: 10, priority: 'critical', isCritical: true, dependencies: ['תכנון הנדסי'] },
        ],
      },
      {
        name: 'הכנת תשתית',
        duration: 20,
        tasks: [
          { name: 'פינוי שטח', duration: 5, priority: 'high', isCritical: false, dependencies: [] },
          { name: 'חפירות ויסודות', duration: 10, priority: 'critical', isCritical: true, dependencies: ['פינוי שטח'] },
          { name: 'חיבור תשתיות', duration: 8, priority: 'high', isCritical: false, dependencies: ['חפירות ויסודות'] },
        ],
      },
      {
        name: 'בנייה',
        duration: 60,
        tasks: [
          { name: 'שלד ומבנה', duration: 30, priority: 'critical', isCritical: true, dependencies: [] },
          { name: 'אינסטלציה', duration: 15, priority: 'high', isCritical: false, dependencies: ['שלד ומבנה'] },
          { name: 'חשמל', duration: 15, priority: 'high', isCritical: false, dependencies: ['שלד ומבנה'] },
          { name: 'טיח וריצוף', duration: 20, priority: 'medium', isCritical: false, dependencies: ['אינסטלציה', 'חשמל'] },
        ],
      },
      {
        name: 'גמר ומסירה',
        duration: 20,
        tasks: [
          { name: 'עבודות גמר', duration: 12, priority: 'medium', isCritical: false, dependencies: [] },
          { name: 'בדיקות ואישורים', duration: 5, priority: 'high', isCritical: true, dependencies: ['עבודות גמר'] },
          { name: 'מסירה ללקוח', duration: 3, priority: 'critical', isCritical: true, dependencies: ['בדיקות ואישורים'] },
        ],
      },
    ],
    milestones: [
      { name: 'קבלת היתר בנייה', afterPhase: 'תכנון ועיצוב' },
      { name: 'סיום יסודות', afterPhase: 'הכנת תשתית' },
      { name: 'סיום שלד', afterPhase: 'בנייה' },
      { name: 'מסירת פרויקט', afterPhase: 'גמר ומסירה' },
    ],
    risks: [
      'עיכובים בקבלת היתרי בנייה',
      'תנאי מזג אוויר קיצוניים',
      'מחסור בחומרי גלם',
      'חריגה מתקציב',
    ],
  },
  software: {
    projectType: 'תוכנה',
    phases: [
      {
        name: 'אפיון ותכנון',
        duration: 14,
        tasks: [
          { name: 'ניתוח דרישות', duration: 5, priority: 'critical', isCritical: true, dependencies: [] },
          { name: 'עיצוב UX/UI', duration: 7, priority: 'high', isCritical: true, dependencies: ['ניתוח דרישות'] },
          { name: 'תכנון ארכיטקטורה', duration: 5, priority: 'critical', isCritical: true, dependencies: ['ניתוח דרישות'] },
          { name: 'הגדרת API', duration: 3, priority: 'high', isCritical: false, dependencies: ['תכנון ארכיטקטורה'] },
        ],
      },
      {
        name: 'פיתוח',
        duration: 30,
        tasks: [
          { name: 'הקמת סביבת פיתוח', duration: 2, priority: 'high', isCritical: true, dependencies: [] },
          { name: 'פיתוח Backend', duration: 20, priority: 'critical', isCritical: true, dependencies: ['הקמת סביבת פיתוח'] },
          { name: 'פיתוח Frontend', duration: 20, priority: 'critical', isCritical: true, dependencies: ['הקמת סביבת פיתוח'] },
          { name: 'אינטגרציה', duration: 7, priority: 'high', isCritical: true, dependencies: ['פיתוח Backend', 'פיתוח Frontend'] },
        ],
      },
      {
        name: 'בדיקות',
        duration: 14,
        tasks: [
          { name: 'בדיקות יחידה', duration: 5, priority: 'high', isCritical: false, dependencies: [] },
          { name: 'בדיקות אינטגרציה', duration: 5, priority: 'high', isCritical: true, dependencies: ['בדיקות יחידה'] },
          { name: 'בדיקות ביצועים', duration: 3, priority: 'medium', isCritical: false, dependencies: [] },
          { name: 'בדיקות קבלה', duration: 5, priority: 'critical', isCritical: true, dependencies: ['בדיקות אינטגרציה'] },
        ],
      },
      {
        name: 'השקה',
        duration: 7,
        tasks: [
          { name: 'הכנת סביבת ייצור', duration: 3, priority: 'critical', isCritical: true, dependencies: [] },
          { name: 'העלאה לייצור', duration: 1, priority: 'critical', isCritical: true, dependencies: ['הכנת סביבת ייצור'] },
          { name: 'ניטור ותיקונים', duration: 5, priority: 'high', isCritical: false, dependencies: ['העלאה לייצור'] },
        ],
      },
    ],
    milestones: [
      { name: 'אישור אפיון', afterPhase: 'אפיון ותכנון' },
      { name: 'השלמת פיתוח', afterPhase: 'פיתוח' },
      { name: 'אישור QA', afterPhase: 'בדיקות' },
      { name: 'השקה', afterPhase: 'השקה' },
    ],
    risks: [
      'שינויים בדרישות במהלך הפיתוח',
      'תלויות טכנולוגיות לא צפויות',
      'עיכובים באישור עיצוב',
      'בעיות ביצועים בייצור',
    ],
  },
  marketing: {
    projectType: 'שיווק',
    phases: [
      {
        name: 'מחקר ואסטרטגיה',
        duration: 10,
        tasks: [
          { name: 'מחקר שוק', duration: 5, priority: 'high', isCritical: true, dependencies: [] },
          { name: 'ניתוח מתחרים', duration: 4, priority: 'medium', isCritical: false, dependencies: [] },
          { name: 'הגדרת קהל יעד', duration: 3, priority: 'critical', isCritical: true, dependencies: ['מחקר שוק'] },
          { name: 'בניית אסטרטגיה', duration: 5, priority: 'critical', isCritical: true, dependencies: ['הגדרת קהל יעד'] },
        ],
      },
      {
        name: 'יצירת תוכן',
        duration: 15,
        tasks: [
          { name: 'כתיבת תוכן', duration: 10, priority: 'high', isCritical: true, dependencies: [] },
          { name: 'עיצוב גרפי', duration: 8, priority: 'high', isCritical: false, dependencies: [] },
          { name: 'הפקת וידאו', duration: 10, priority: 'medium', isCritical: false, dependencies: [] },
          { name: 'אישור תוכן', duration: 3, priority: 'critical', isCritical: true, dependencies: ['כתיבת תוכן', 'עיצוב גרפי'] },
        ],
      },
      {
        name: 'ביצוע קמפיין',
        duration: 30,
        tasks: [
          { name: 'הקמת קמפיינים', duration: 3, priority: 'critical', isCritical: true, dependencies: [] },
          { name: 'ניהול שוטף', duration: 25, priority: 'high', isCritical: true, dependencies: ['הקמת קמפיינים'] },
          { name: 'אופטימיזציה', duration: 20, priority: 'high', isCritical: false, dependencies: ['הקמת קמפיינים'] },
        ],
      },
      {
        name: 'דיווח וסיכום',
        duration: 5,
        tasks: [
          { name: 'איסוף נתונים', duration: 2, priority: 'high', isCritical: false, dependencies: [] },
          { name: 'ניתוח תוצאות', duration: 2, priority: 'high', isCritical: true, dependencies: ['איסוף נתונים'] },
          { name: 'הכנת דוח סיכום', duration: 2, priority: 'medium', isCritical: false, dependencies: ['ניתוח תוצאות'] },
        ],
      },
    ],
    milestones: [
      { name: 'אישור אסטרטגיה', afterPhase: 'מחקר ואסטרטגיה' },
      { name: 'תוכן מוכן', afterPhase: 'יצירת תוכן' },
      { name: 'סיום קמפיין', afterPhase: 'ביצוע קמפיין' },
      { name: 'דוח סופי', afterPhase: 'דיווח וסיכום' },
    ],
    risks: [
      'תקציב לא מספיק',
      'שינויים בשוק',
      'תגובות שליליות',
      'ביצועים נמוכים מהצפוי',
    ],
  },
  event: {
    projectType: 'אירועים',
    phases: [
      {
        name: 'תכנון ראשוני',
        duration: 14,
        tasks: [
          { name: 'הגדרת מטרות האירוע', duration: 2, priority: 'critical', isCritical: true, dependencies: [] },
          { name: 'קביעת תקציב', duration: 3, priority: 'critical', isCritical: true, dependencies: ['הגדרת מטרות האירוע'] },
          { name: 'בחירת מקום', duration: 7, priority: 'high', isCritical: true, dependencies: ['קביעת תקציב'] },
          { name: 'קביעת תאריך', duration: 2, priority: 'critical', isCritical: true, dependencies: ['בחירת מקום'] },
        ],
      },
      {
        name: 'הפקה ולוגיסטיקה',
        duration: 21,
        tasks: [
          { name: 'הזמנת ספקים', duration: 10, priority: 'high', isCritical: true, dependencies: [] },
          { name: 'תכנון תפריט', duration: 5, priority: 'medium', isCritical: false, dependencies: [] },
          { name: 'עיצוב והפקה', duration: 14, priority: 'high', isCritical: false, dependencies: [] },
          { name: 'הזמנות ורישום', duration: 10, priority: 'high', isCritical: true, dependencies: [] },
        ],
      },
      {
        name: 'ביצוע',
        duration: 3,
        tasks: [
          { name: 'הקמת אתר האירוע', duration: 1, priority: 'critical', isCritical: true, dependencies: [] },
          { name: 'ניהול האירוע', duration: 1, priority: 'critical', isCritical: true, dependencies: ['הקמת אתר האירוע'] },
          { name: 'פירוק', duration: 1, priority: 'medium', isCritical: false, dependencies: ['ניהול האירוע'] },
        ],
      },
    ],
    milestones: [
      { name: 'אישור מקום ותאריך', afterPhase: 'תכנון ראשוני' },
      { name: 'סגירת ספקים', afterPhase: 'הפקה ולוגיסטיקה' },
      { name: 'יום האירוע', afterPhase: 'ביצוע' },
    ],
    risks: [
      'ביטול ספקים ברגע האחרון',
      'מזג אוויר (לאירוע חיצוני)',
      'חריגה מתקציב',
      'מספר משתתפים נמוך',
    ],
  },
}

function detectProjectType(prompt: string): string {
  const lower = prompt.toLowerCase()
  if (/בנייה|בניין|קבלן|שיפוץ|נדל"ן|בית|דירה|תשתית/.test(lower)) return 'construction'
  if (/תוכנה|אפליקציה|אתר|פיתוח|קוד|מערכת|web|app/.test(lower)) return 'software'
  if (/שיווק|קמפיין|פרסום|מדיה|דיגיטל|מותג|branding/.test(lower)) return 'marketing'
  if (/אירוע|כנס|השקה|תערוכה|חתונה|מסיבה|event/.test(lower)) return 'event'
  return 'software' // default
}

function extractProjectName(prompt: string): string {
  const lines = prompt.split('\n').filter(l => l.trim())
  const firstLine = lines[0]?.trim() || ''
  if (firstLine.length <= 50) return firstLine
  const words = firstLine.split(' ').slice(0, 5).join(' ')
  return words
}

export function generateAIPlan(prompt: string): AIPlanResult {
  const type = detectProjectType(prompt)
  const template = PROJECT_TEMPLATES[type]!
  const projectName = extractProjectName(prompt) || `פרויקט ${template.projectType}`

  const totalDuration = template.phases!.reduce((sum, p) => sum + p.duration, 0)

  return {
    projectName,
    projectType: template.projectType!,
    description: prompt,
    estimatedDuration: `${totalDuration} ימים (~${Math.ceil(totalDuration / 30)} חודשים)`,
    phases: template.phases!,
    milestones: template.milestones!,
    risks: template.risks!,
    summary: `תוכנית פרויקט "${projectName}" מסוג ${template.projectType} כוללת ${template.phases!.length} שלבים עיקריים, ${template.phases!.reduce((sum, p) => sum + p.tasks.length, 0)} משימות ו-${template.milestones!.length} אבני דרך. משך הפרויקט המוערך: ${totalDuration} ימי עבודה.`,
  }
}
