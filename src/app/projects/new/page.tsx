'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'

const TYPES = [
  { value: 'general', label: 'כללי' },
  { value: 'construction', label: 'בנייה' },
  { value: 'software', label: 'תוכנה' },
  { value: 'marketing', label: 'שיווק' },
  { value: 'event', label: 'אירועים' },
]

export default function NewProjectPage() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ name: '', type: 'general', description: '', startDate: '', endDate: '', budget: '' })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.name.trim()) return
    setBusy(true)
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.name, type: f.type, description: f.description,
          startDate: f.startDate || null, endDate: f.endDate || null,
          budget: f.budget ? parseFloat(f.budget) : null,
        }),
      })
      if (res.ok) { const p = await res.json(); router.push(`/projects/${p.id}`) }
    } finally { setBusy(false) }
  }

  return (
    <div className="page-shell max-w-xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/projects" className="p-2 rounded-lg hover:bg-slate-100 transition-colors">
          <ArrowRight className="w-5 h-5 text-slate-400" />
        </Link>
        <div>
          <h1 className="page-title">פרויקט חדש</h1>
          <p className="page-desc">הזן את פרטי הפרויקט</p>
        </div>
      </div>

      <form onSubmit={submit} className="card p-5 md:p-6 space-y-4">
        <Field label="שם הפרויקט *">
          <input className="input" placeholder="לדוגמה: בניית בית מגורים בהרצליה" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required />
        </Field>

        <Field label="סוג">
          <select className="input" value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
            {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </Field>

        <Field label="תיאור">
          <textarea className="textarea" rows={3} placeholder="מטרות, היקף ודרישות..." value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="תאריך התחלה">
            <input type="date" className="input" value={f.startDate} onChange={e => setF({ ...f, startDate: e.target.value })} />
          </Field>
          <Field label="תאריך יעד">
            <input type="date" className="input" value={f.endDate} onChange={e => setF({ ...f, endDate: e.target.value })} />
          </Field>
        </div>

        <Field label="תקציב (₪)">
          <input type="number" className="input" placeholder="0" value={f.budget} onChange={e => setF({ ...f, budget: e.target.value })} />
        </Field>

        <div className="flex gap-3 pt-2">
          <button type="submit" className="btn-primary text-sm" disabled={busy}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            צור פרויקט
          </button>
          <Link href="/projects" className="btn-secondary text-sm">ביטול</Link>
        </div>
      </form>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
