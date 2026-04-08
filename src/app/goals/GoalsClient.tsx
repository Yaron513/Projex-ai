'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus, Target, TrendingUp, AlertTriangle,
  CheckCircle2, Loader2, X, Edit3, Trash2,
} from 'lucide-react'
import { statusChipClass, statusLabel, formatDate } from '@/lib/utils'

interface Goal {
  id: string; name: string; description: string; targetValue: number; currentValue: number
  unit: string; dueDate: string | null; status: string; projectId: string | null
  project?: { id: string; name: string } | null; createdAt: string
}

interface Props { initialGoals: Goal[]; projects: { id: string; name: string }[] }

export default function GoalsClient({ initialGoals, projects }: Props) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [f, setF] = useState({ name: '', description: '', targetValue: '100', currentValue: '0', unit: '%', dueDate: '', projectId: '' })

  const reset = () => { setF({ name: '', description: '', targetValue: '100', currentValue: '0', unit: '%', dueDate: '', projectId: '' }); setEditId(null); setShowForm(false) }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.name.trim()) return
    setSaving(true)
    const body = { name: f.name, description: f.description, targetValue: parseFloat(f.targetValue) || 100, currentValue: parseFloat(f.currentValue) || 0, unit: f.unit, dueDate: f.dueDate || null, projectId: f.projectId || null }
    if (editId) await fetch(`/api/goals/${editId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    else await fetch('/api/goals', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    reset(); setSaving(false); router.refresh()
  }

  const edit = (g: Goal) => {
    setF({ name: g.name, description: g.description, targetValue: String(g.targetValue), currentValue: String(g.currentValue), unit: g.unit, dueDate: g.dueDate?.split('T')[0] || '', projectId: g.projectId || '' })
    setEditId(g.id); setShowForm(true)
  }

  const del = async (id: string) => { if (!confirm('למחוק יעד זה?')) return; await fetch(`/api/goals/${id}`, { method: 'DELETE' }); router.refresh() }

  const updateProg = async (id: string, val: number) => {
    await fetch(`/api/goals/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentValue: val }) })
    router.refresh()
  }

  const achieved = initialGoals.filter(g => g.status === 'achieved').length
  const active = initialGoals.filter(g => g.status === 'active').length
  const atRisk = initialGoals.filter(g => g.status === 'at_risk').length

  return (
    <div>
      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <MiniStat icon={Target} label="סה״כ" value={initialGoals.length} color="brand" />
        <MiniStat icon={CheckCircle2} label="הושגו" value={achieved} color="emerald" />
        <MiniStat icon={TrendingUp} label="פעילים" value={active} color="teal" />
        <MiniStat icon={AlertTriangle} label="בסיכון" value={atRisk} color="orange" />
      </div>

      {/* Form */}
      {showForm ? (
        <form onSubmit={submit} className="card p-5 mb-5 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">{editId ? 'ערוך יעד' : 'יעד חדש'}</h3>
            <button type="button" onClick={reset} className="p-1 hover:bg-slate-100 rounded"><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <Field label="שם היעד *"><input className="input text-sm" placeholder="לדוגמה: השלמת 80% מהמשימות" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} required /></Field>
            <Field label="פרויקט">
              <select className="input text-sm" value={f.projectId} onChange={e => setF({ ...f, projectId: e.target.value })}>
                <option value="">ללא</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="תיאור"><textarea className="textarea text-sm" rows={2} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} /></Field>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 mb-4">
            <Field label="ערך יעד"><input type="number" className="input text-sm" value={f.targetValue} onChange={e => setF({ ...f, targetValue: e.target.value })} /></Field>
            <Field label="ערך נוכחי"><input type="number" className="input text-sm" value={f.currentValue} onChange={e => setF({ ...f, currentValue: e.target.value })} /></Field>
            <Field label="יחידה"><input className="input text-sm" value={f.unit} onChange={e => setF({ ...f, unit: e.target.value })} /></Field>
            <Field label="תאריך יעד"><input type="date" className="input text-sm" value={f.dueDate} onChange={e => setF({ ...f, dueDate: e.target.value })} /></Field>
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
              {editId ? 'עדכן' : 'צור יעד'}
            </button>
            <button type="button" onClick={reset} className="btn-secondary text-sm">ביטול</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setShowForm(true)} className="card w-full py-3 mb-5 text-sm text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors flex items-center gap-2 justify-center">
          <Plus className="w-4 h-4" /> הוסף יעד חדש
        </button>
      )}

      {/* Goals list */}
      {initialGoals.length === 0 ? (
        <div className="card py-16 text-center">
          <Target className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-700 mb-1">אין יעדים עדיין</h3>
          <p className="text-sm text-slate-400">הגדר יעדים למעקב אחר ההתקדמות</p>
        </div>
      ) : (
        <div className="space-y-3">
          {initialGoals.map(g => {
            const prog = g.targetValue > 0 ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100)) : 0
            const barColor = prog >= 100 ? 'bg-emerald-500' : prog >= 60 ? 'bg-brand-500' : prog >= 30 ? 'bg-amber-400' : 'bg-slate-300'
            return (
              <div key={g.id} className="card p-4 md:p-5">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-medium text-slate-800">{g.name}</h3>
                      <span className={statusChipClass(g.status)}>{statusLabel(g.status)}</span>
                    </div>
                    {g.description && <p className="text-xs text-slate-500 mt-0.5">{g.description}</p>}
                    <div className="flex items-center gap-3 mt-1 text-2xs text-slate-400">
                      {g.project && <span className="text-brand-600">{g.project.name}</span>}
                      {g.dueDate && <span>יעד: {formatDate(g.dueDate)}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button onClick={() => edit(g)} className="p-1.5 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"><Edit3 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => del(g.id)} className="p-1.5 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                {/* Progress */}
                <div className="flex items-center gap-3 mb-2">
                  <div className="progress-track flex-1 h-2">
                    <div className={`progress-fill h-2 rounded-full ${barColor}`} style={{ width: `${prog}%` }} />
                  </div>
                  <span className="text-xs font-medium text-slate-600 w-20 text-left">{g.currentValue}/{g.targetValue} {g.unit}</span>
                </div>

                {/* Slider */}
                <div className="flex items-center gap-2">
                  <span className="text-2xs text-slate-400">עדכון:</span>
                  <input type="range" min={0} max={g.targetValue} step={g.targetValue > 10 ? Math.max(1, Math.round(g.targetValue / 20)) : 1}
                    defaultValue={g.currentValue} onChange={e => updateProg(g.id, parseFloat(e.target.value))}
                    className="flex-1 h-1 accent-brand-600" />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MiniStat({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
  const c: Record<string, string> = { brand: 'bg-brand-50 text-brand-600', emerald: 'bg-emerald-50 text-emerald-600', teal: 'bg-teal-50 text-teal-600', orange: 'bg-orange-50 text-orange-600' }
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${c[color]}`}><Icon className="w-4 h-4" /></div>
      <div><p className="text-lg font-bold text-slate-900">{value}</p><p className="text-2xs text-slate-500">{label}</p></div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>{children}</div>
}
