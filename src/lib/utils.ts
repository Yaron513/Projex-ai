export function formatDate(date: string | Date | null): string {
  if (!date) return '—'
  const d = new Date(date)
  return d.toLocaleDateString('he-IL', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateShort(date: string | Date | null): string {
  if (!date) return '—'
  const d = new Date(date)
  return d.toLocaleDateString('he-IL', {
    month: 'short',
    day: 'numeric',
  })
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'planning': return 'bg-blue-100 text-blue-700'
    case 'active': case 'in_progress': return 'bg-emerald-100 text-emerald-700'
    case 'on_hold': case 'blocked': return 'bg-amber-100 text-amber-700'
    case 'completed': case 'achieved': case 'reached': return 'bg-green-100 text-green-700'
    case 'cancelled': case 'missed': return 'bg-red-100 text-red-700'
    case 'at_risk': return 'bg-orange-100 text-orange-700'
    case 'pending': case 'draft': return 'bg-surface-100 text-surface-600'
    default: return 'bg-surface-100 text-surface-600'
  }
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    planning: 'בתכנון',
    active: 'פעיל',
    in_progress: 'בביצוע',
    on_hold: 'מושהה',
    completed: 'הושלם',
    cancelled: 'בוטל',
    pending: 'ממתין',
    blocked: 'חסום',
    achieved: 'הושג',
    at_risk: 'בסיכון',
    missed: 'לא הושג',
    reached: 'הושג',
    draft: 'טיוטה',
    applied: 'יושם',
    discarded: 'נמחק',
  }
  return labels[status] || status
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'critical': return 'bg-red-100 text-red-700'
    case 'high': return 'bg-orange-100 text-orange-700'
    case 'medium': return 'bg-blue-100 text-blue-700'
    case 'low': return 'bg-surface-100 text-surface-600'
    default: return 'bg-surface-100 text-surface-600'
  }
}

export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    critical: 'קריטי',
    high: 'גבוה',
    medium: 'בינוני',
    low: 'נמוך',
  }
  return labels[priority] || priority
}

export function daysUntil(date: string | Date | null): number | null {
  if (!date) return null
  const d = new Date(date)
  const now = new Date()
  const diff = d.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}
