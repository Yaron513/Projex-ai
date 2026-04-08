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
  return d.toLocaleDateString('he-IL', { month: 'short', day: 'numeric' })
}

export function statusChipClass(status: string): string {
  const map: Record<string, string> = {
    planning:    'chip-blue',
    active:      'chip-teal',
    in_progress: 'chip-teal',
    on_hold:     'chip-amber',
    completed:   'chip-green',
    achieved:    'chip-green',
    reached:     'chip-green',
    cancelled:   'chip-red',
    missed:      'chip-red',
    at_risk:     'chip-orange',
    pending:     'chip-slate',
    blocked:     'chip-red',
    draft:       'chip-slate',
    applied:     'chip-green',
    discarded:   'chip-slate',
  }
  return map[status] ?? 'chip-slate'
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    planning:    'בתכנון',
    active:      'פעיל',
    in_progress: 'בביצוע',
    on_hold:     'מושהה',
    completed:   'הושלם',
    cancelled:   'בוטל',
    pending:     'ממתין',
    blocked:     'חסום',
    achieved:    'הושג',
    at_risk:     'בסיכון',
    missed:      'לא הושג',
    reached:     'הושג',
    draft:       'טיוטה',
    applied:     'יושם',
    discarded:   'נמחק',
  }
  return map[status] ?? status
}

export function priorityChipClass(priority: string): string {
  const map: Record<string, string> = {
    critical: 'chip-red',
    high:     'chip-orange',
    medium:   'chip-blue',
    low:      'chip-slate',
  }
  return map[priority] ?? 'chip-slate'
}

export function priorityLabel(priority: string): string {
  const map: Record<string, string> = {
    critical: 'קריטי',
    high:     'גבוה',
    medium:   'בינוני',
    low:      'נמוך',
  }
  return map[priority] ?? priority
}

export function daysUntil(date: string | Date | null): number | null {
  if (!date) return null
  return Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000)
}

export function addDays(date: Date, days: number): Date {
  const r = new Date(date)
  r.setDate(r.getDate() + days)
  return r
}

export function pct(value: number, total: number): number {
  return total > 0 ? Math.round((value / total) * 100) : 0
}
