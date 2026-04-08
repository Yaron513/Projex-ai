'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Plus,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  X,
  Edit3,
  Trash2,
} from 'lucide-react'
import { getStatusColor, getStatusLabel, formatDate } from '@/lib/utils'

interface Goal {
  id: string
  name: string
  description: string
  targetValue: number
  currentValue: number
  unit: string
  dueDate: string | null
  status: string
  projectId: string | null
  project?: { id: string; name: string } | null
  createdAt: string
}

interface Props {
  initialGoals: Goal[]
  projects: { id: string; name: string }[]
}

export default function GoalsClient({ initialGoals, projects }: Props) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    targetValue: '100',
    currentValue: '0',
    unit: '%',
    dueDate: '',
    projectId: '',
  })

  const resetForm = () => {
    setForm({ name: '', description: '', targetValue: '100', currentValue: '0', unit: '%', dueDate: '', projectId: '' })
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)

    const payload = {
      name: form.name,
      description: form.description,
      targetValue: parseFloat(form.targetValue) || 100,
      currentValue: parseFloat(form.currentValue) || 0,
      unit: form.unit,
      dueDate: form.dueDate || null,
      projectId: form.projectId || null,
    }

    if (editingId) {
      await fetch(`/api/goals/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } else {
      await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    }

    resetForm()
    setSaving(false)
    router.refresh()
  }

  const editGoal = (goal: Goal) => {
    setForm({
      name: goal.name,
      description: goal.description,
      targetValue: String(goal.targetValue),
      currentValue: String(goal.currentValue),
      unit: goal.unit,
      dueDate: goal.dueDate ? goal.dueDate.split('T')[0] : '',
      projectId: goal.projectId || '',
    })
    setEditingId(goal.id)
    setShowForm(true)
  }

  const deleteGoal = async (id: string) => {
    if (!confirm('האם למחוק יעד זה?')) return
    await fetch(`/api/goals/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  const updateProgress = async (goalId: string, newValue: number) => {
    await fetch(`/api/goals/${goalId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentValue: newValue }),
    })
    router.refresh()
  }

  const achieved = initialGoals.filter(g => g.status === 'achieved').length
  const active = initialGoals.filter(g => g.status === 'active').length
  const atRisk = initialGoals.filter(g => g.status === 'at_risk').length

  return (
    <div>
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
            <Target className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-surface-900">{initialGoals.length}</p>
            <p className="text-xs text-surface-500">סה״כ יעדים</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-surface-900">{achieved}</p>
            <p className="text-xs text-surface-500">הושגו</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-surface-900">{active}</p>
            <p className="text-xs text-surface-500">פעילים</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-xl font-bold text-surface-900">{atRisk}</p>
            <p className="text-xs text-surface-500">בסיכון</p>
          </div>
        </div>
      </div>

      {/* Add Goal Button / Form */}
      {showForm ? (
        <form onSubmit={handleSubmit} className="card p-6 mb-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-surface-800">
              {editingId ? 'ערוך יעד' : 'יעד חדש'}
            </h3>
            <button type="button" onClick={resetForm} className="p-1 hover:bg-surface-100 rounded">
              <X className="w-4 h-4 text-surface-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">שם היעד *</label>
              <input
                type="text"
                className="input"
                placeholder="לדוגמה: השלמת 80% מהמשימות"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">פרויקט</label>
              <select
                className="input"
                value={form.projectId}
                onChange={e => setForm({ ...form, projectId: e.target.value })}
              >
                <option value="">ללא פרויקט</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-surface-700 mb-1">תיאור</label>
            <textarea
              className="textarea"
              rows={2}
              placeholder="תיאור היעד..."
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">ערך יעד</label>
              <input
                type="number"
                className="input"
                value={form.targetValue}
                onChange={e => setForm({ ...form, targetValue: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">ערך נוכחי</label>
              <input
                type="number"
                className="input"
                value={form.currentValue}
                onChange={e => setForm({ ...form, currentValue: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">יחידת מידה</label>
              <input
                type="text"
                className="input"
                placeholder="%"
                value={form.unit}
                onChange={e => setForm({ ...form, unit: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">תאריך יעד</label>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={e => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary flex items-center gap-2" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
              {editingId ? 'עדכן' : 'צור יעד'}
            </button>
            <button type="button" onClick={resetForm} className="btn-secondary">
              ביטול
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="card p-4 w-full mb-6 text-sm text-surface-400 hover:text-surface-600 hover:bg-surface-50 transition-colors flex items-center gap-2 justify-center"
        >
          <Plus className="w-4 h-4" />
          הוסף יעד חדש
        </button>
      )}

      {/* Goals List */}
      {initialGoals.length === 0 ? (
        <div className="card p-12 text-center">
          <Target className="w-16 h-16 text-surface-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-surface-700 mb-2">אין יעדים עדיין</h3>
          <p className="text-surface-400 max-w-sm mx-auto">
            הגדר יעדים למעקב אחר ההתקדמות של הפרויקטים שלך
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {initialGoals.map((goal) => {
            const progress = goal.targetValue > 0
              ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
              : 0

            return (
              <div key={goal.id} className="card p-5 animate-fade-in">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-surface-800">{goal.name}</h3>
                      <span className={`badge ${getStatusColor(goal.status)}`}>
                        {getStatusLabel(goal.status)}
                      </span>
                    </div>
                    {goal.description && (
                      <p className="text-sm text-surface-500">{goal.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1">
                      {goal.project && (
                        <span className="text-xs text-primary-600">{goal.project.name}</span>
                      )}
                      {goal.dueDate && (
                        <span className="text-xs text-surface-400">יעד: {formatDate(goal.dueDate)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => editGoal(goal)}
                      className="p-1.5 rounded hover:bg-surface-100 text-surface-400 hover:text-surface-600 transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="p-1.5 rounded hover:bg-red-50 text-surface-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-surface-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full animate-progress ${
                        progress >= 100 ? 'bg-green-500' :
                        progress >= 60 ? 'bg-primary-500' :
                        progress >= 30 ? 'bg-amber-500' :
                        'bg-surface-300'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-surface-700 w-20 text-left">
                    {goal.currentValue}/{goal.targetValue} {goal.unit}
                  </span>
                </div>

                {/* Quick Update Slider */}
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-xs text-surface-400">עדכון מהיר:</span>
                  <input
                    type="range"
                    min="0"
                    max={goal.targetValue}
                    step={goal.targetValue > 10 ? Math.round(goal.targetValue / 20) : 1}
                    defaultValue={goal.currentValue}
                    onChange={(e) => updateProgress(goal.id, parseFloat(e.target.value))}
                    className="flex-1 h-1 accent-primary-600"
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
