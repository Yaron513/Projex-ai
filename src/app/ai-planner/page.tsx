'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BrainCircuit,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Save,
  FolderPlus,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'
import type { AIPlanResult } from '@/types'

const EXAMPLE_PROMPTS = [
  'בניית אתר תדמית לחברת הייטק עם 5 עמודים',
  'שיפוץ דירת 4 חדרים כולל מטבח ושני חדרי רחצה',
  'קמפיין שיווק דיגיטלי להשקת מוצר חדש',
  'כנס מקצועי ל-300 משתתפים בתל אביב',
]

export default function AIPlannerPage() {
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [plan, setPlan] = useState<AIPlanResult | null>(null)
  const [expandedPhases, setExpandedPhases] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  const generatePlan = async () => {
    if (!prompt.trim() || loading) return
    setLoading(true)
    setPlan(null)

    try {
      const res = await fetch('/api/ai-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })

      if (res.ok) {
        const data = await res.json()
        setPlan(data.plan)
        setExpandedPhases(data.plan.phases.map((_: any, i: number) => String(i)))
      }
    } finally {
      setLoading(false)
    }
  }

  const createProject = async () => {
    if (!plan || saving) return
    setSaving(true)

    try {
      const res = await fetch('/api/ai-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, plan, action: 'createProject' }),
      })

      if (res.ok) {
        const data = await res.json()
        router.push(`/projects/${data.projectId}`)
      }
    } finally {
      setSaving(false)
    }
  }

  const togglePhase = (idx: string) => {
    setExpandedPhases(prev =>
      prev.includes(idx) ? prev.filter(p => p !== idx) : [...prev, idx]
    )
  }

  const totalTasks = plan?.phases.reduce((sum, p) => sum + p.tasks.length, 0) || 0
  const criticalTasks = plan?.phases.reduce(
    (sum, p) => sum + p.tasks.filter(t => t.isCritical).length, 0
  ) || 0

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="page-title flex items-center gap-2">
          <BrainCircuit className="w-7 h-7 text-primary-600" />
          תכנון AI
        </h1>
        <p className="page-subtitle">תאר את הפרויקט שלך וה-AI יבנה עבורך לוח זמנים מקצועי</p>
      </div>

      {/* Prompt Input */}
      <div className="card p-6 mb-6">
        <div className="flex items-start gap-3 mb-4">
          <Sparkles className="w-5 h-5 text-primary-500 mt-1 shrink-0" />
          <div className="flex-1">
            <label className="block text-sm font-medium text-surface-700 mb-2">
              תאר את הפרויקט שלך
            </label>
            <textarea
              className="textarea text-base"
              rows={4}
              placeholder="לדוגמה: אני צריך לבנות אתר מסחר אלקטרוני לחנות בגדים עם 500 מוצרים, כולל מערכת תשלומים ומשלוחים..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.metaKey) generatePlan()
              }}
            />
          </div>
        </div>

        {/* Example prompts */}
        <div className="flex flex-wrap gap-2 mb-4">
          {EXAMPLE_PROMPTS.map((ex) => (
            <button
              key={ex}
              onClick={() => setPrompt(ex)}
              className="text-xs px-3 py-1.5 rounded-full bg-surface-100 text-surface-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
            >
              {ex}
            </button>
          ))}
        </div>

        <button
          onClick={generatePlan}
          disabled={!prompt.trim() || loading}
          className="btn-primary flex items-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          {loading ? 'מייצר תוכנית...' : 'צור לוח זמנים'}
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card p-12 text-center animate-fade-in">
          <Loader2 className="w-12 h-12 text-primary-500 mx-auto mb-4 animate-spin" />
          <h3 className="text-lg font-semibold text-surface-700 mb-2">מנתח את הפרויקט...</h3>
          <p className="text-sm text-surface-400">ה-AI מייצר עבורך תוכנית עבודה מפורטת</p>
        </div>
      )}

      {/* Plan Result */}
      {plan && !loading && (
        <div className="space-y-6 animate-fade-in">
          {/* Summary */}
          <div className="card p-6 bg-gradient-to-bl from-primary-50 to-white border-primary-200">
            <h2 className="text-xl font-bold text-surface-900 mb-2">{plan.projectName}</h2>
            <p className="text-sm text-surface-600 mb-4">{plan.summary}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600">{plan.phases.length}</p>
                <p className="text-xs text-surface-500">שלבים</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600">{totalTasks}</p>
                <p className="text-xs text-surface-500">משימות</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-amber-600">{criticalTasks}</p>
                <p className="text-xs text-surface-500">משימות קריטיות</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600">{plan.milestones.length}</p>
                <p className="text-xs text-surface-500">אבני דרך</p>
              </div>
            </div>
          </div>

          {/* Phases */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-surface-500">שלבי הפרויקט</h3>
            {plan.phases.map((phase, idx) => (
              <div key={idx} className="card">
                <button
                  onClick={() => togglePhase(String(idx))}
                  className="w-full p-4 flex items-center justify-between hover:bg-surface-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {expandedPhases.includes(String(idx)) ? (
                      <ChevronUp className="w-4 h-4 text-surface-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-surface-400" />
                    )}
                    <span className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-sm font-bold flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div className="text-right">
                      <h4 className="font-medium text-surface-800">{phase.name}</h4>
                      <p className="text-xs text-surface-400">{phase.duration} ימים • {phase.tasks.length} משימות</p>
                    </div>
                  </div>
                </button>

                {expandedPhases.includes(String(idx)) && (
                  <div className="border-t border-surface-100">
                    {phase.tasks.map((task, tidx) => (
                      <div
                        key={tidx}
                        className="px-4 py-3 flex items-center gap-3 border-b border-surface-50 last:border-0"
                      >
                        <CheckCircle2 className={`w-4 h-4 ${task.isCritical ? 'text-red-400' : 'text-surface-300'}`} />
                        <span className="flex-1 text-sm text-surface-700">{task.name}</span>
                        {task.isCritical && <span className="badge-red text-[10px]">קריטי</span>}
                        <span className="text-xs text-surface-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {task.duration} ימים
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Milestones */}
          <div className="card">
            <div className="p-4 border-b border-surface-100">
              <h3 className="text-sm font-semibold text-surface-700">אבני דרך</h3>
            </div>
            {plan.milestones.map((ms, idx) => (
              <div key={idx} className="px-4 py-3 flex items-center gap-3 border-b border-surface-50 last:border-0">
                <span className="text-lg">🏁</span>
                <span className="flex-1 text-sm text-surface-700">{ms.name}</span>
                <span className="text-xs text-surface-400">אחרי שלב: {ms.afterPhase}</span>
              </div>
            ))}
          </div>

          {/* Risks */}
          {plan.risks.length > 0 && (
            <div className="card">
              <div className="p-4 border-b border-surface-100">
                <h3 className="text-sm font-semibold text-surface-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                  סיכונים מזוהים
                </h3>
              </div>
              {plan.risks.map((risk, idx) => (
                <div key={idx} className="px-4 py-3 flex items-center gap-3 border-b border-surface-50 last:border-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  <span className="text-sm text-surface-600">{risk}</span>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={createProject} className="btn-primary flex items-center gap-2" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderPlus className="w-4 h-4" />}
              צור פרויקט מתוכנית זו
            </button>
            <button onClick={() => { setPlan(null); setPrompt('') }} className="btn-secondary">
              תכנון חדש
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
