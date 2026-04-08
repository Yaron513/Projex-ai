'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'

const PROJECT_TYPES = [
  { value: 'construction', label: 'בנייה' },
  { value: 'software', label: 'תוכנה' },
  { value: 'marketing', label: 'שיווק' },
  { value: 'event', label: 'אירועים' },
  { value: 'general', label: 'כללי' },
]

export default function NewProjectPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    type: 'general',
    description: '',
    startDate: '',
    endDate: '',
    budget: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return

    setLoading(true)
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          type: form.type,
          description: form.description,
          startDate: form.startDate || null,
          endDate: form.endDate || null,
          budget: form.budget ? parseFloat(form.budget) : null,
        }),
      })

      if (res.ok) {
        const project = await res.json()
        router.push(`/projects/${project.id}`)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-container max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/projects"
          className="p-2 rounded-lg hover:bg-surface-100 transition-colors"
        >
          <ArrowRight className="w-5 h-5 text-surface-400" />
        </Link>
        <div>
          <h1 className="page-title">פרויקט חדש</h1>
          <p className="text-surface-500 text-sm">הזן את פרטי הפרויקט ליצירת פרויקט חדש</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">שם הפרויקט *</label>
          <input
            type="text"
            className="input"
            placeholder="לדוגמה: בניית בית מגורים בהרצליה"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">סוג פרויקט</label>
          <select
            className="input"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
          >
            {PROJECT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">תיאור</label>
          <textarea
            className="textarea"
            rows={4}
            placeholder="תאר את מטרות הפרויקט, היקפו ודרישותיו..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">תאריך התחלה</label>
            <input
              type="date"
              className="input"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">תאריך יעד</label>
            <input
              type="date"
              className="input"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
        </div>

        {/* Budget */}
        <div>
          <label className="block text-sm font-medium text-surface-700 mb-1.5">תקציב (₪)</label>
          <input
            type="number"
            className="input"
            placeholder="0"
            value={form.budget}
            onChange={(e) => setForm({ ...form, budget: e.target.value })}
          />
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary flex items-center gap-2" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            צור פרויקט
          </button>
          <Link href="/projects" className="btn-secondary">
            ביטול
          </Link>
        </div>
      </form>
    </div>
  )
}
