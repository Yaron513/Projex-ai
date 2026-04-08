'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  BrainCircuit,
  Send,
  Loader2,
  Clock,
  FolderPlus,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import type { AIPlanResult } from '@/types'

const EXAMPLES = [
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
  const [openPhases, setOpenPhases] = useState<number[]>([])
  const [saving, setSaving] = useState(false)

  const generate = async () => {
    if (!prompt.trim() || loading) return
    setLoading(true); setPlan(null)
    try {
      const res = await fetch('/api/ai-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      if (res.ok) {
        const { plan: p } = await res.json()
        setPlan(p)
        setOpenPhases(p.phases.map((_: any, i: number) => i))
      }
    } finally { setLoading(false) }
  }

  const createProject = async () => {
    if (!plan || saving) return
    setSaving(true)
    try {
      const res = await fetch('/api/ai-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, plan, action: 'createProject' }),
      })
      if (res.ok) { const { projectId } = await res.json(); router.push(`/projects/${projectId}`) }
    } finally { setSaving(false) }
  }

  const toggle = (i: number) =>
    setOpenPhases(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i])

  const totalTasks = plan?.phases.reduce((s, p) => s + p.tasks.length, 0) ?? 0
  const criticalCount = plan?.phases.reduce((s, p) => s + p.tasks.filter(t => t.isCritical).length, 0) ?? 0

  return (
    <div className="page-shell">
      <div className="page-header">
        <h1 className="page-title">תכנון AI</h1>
        <p className="page-desc">תאר את הפרויקט שלך וה-AI יבנה עבורך לוח זמנים מקצועי</p>
      </div>

      {/* ─── Prompt ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        {/* Left: Prompt input */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-teal-500" />
            <span className="text-sm font-semibold text-slate-700">AI Prompt</span>
          </div>
          <textarea
            className="textarea text-sm mb-3"
            rows={6}
            placeholder="תאר את הפרויקט שלך בכמה משפטים..."
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) generate() }}
          />

          <div className="flex flex-wrap gap-1.5 mb-4">
            {EXAMPLES.map(ex => (
              <button
                key={ex}
                onClick={() => setPrompt(ex)}
                className="text-2xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 hover:bg-brand-50 hover:text-brand-600 transition-colors"
              >
                {ex}
              </button>
            ))}
          </div>

          <button onClick={generate} disabled={!prompt.trim() || loading} className="btn-primary text-sm w-full sm:w-auto">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {loading ? 'מייצר תוכנית...' : 'צור לוח זמנים אוטומטי'}
          </button>
        </div>

        {/* Right: Result overview */}
        <div className="card p-5 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <BrainCircuit className="w-4 h-4 text-brand-500" />
            <span className="text-sm font-semibold text-slate-700">Result</span>
          </div>

          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center py-10 animate-fade-in">
              <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-3" />
              <p className="text-sm text-slate-500">מנתח את הפרויקט...</p>
            </div>
          )}

          {!plan && !loading && (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <BrainCircuit className="w-10 h-10 text-slate-200 mb-3" />
              <p className="text-sm text-slate-400">הזן תיאור פרויקט ולחץ על "צור לוח זמנים"</p>
            </div>
          )}

          {plan && !loading && (
            <div className="flex-1 animate-fade-in">
              <h3 className="text-base font-bold text-slate-900 mb-1">{plan.projectName}</h3>
              <p className="text-xs text-slate-500 mb-4">{plan.summary}</p>

              <div className="grid grid-cols-2 gap-3 mb-4">
                <Stat label="שלבים" value={plan.phases.length} />
                <Stat label="משימות" value={totalTasks} />
                <Stat label="קריטיות" value={criticalCount} warn />
                <Stat label="אבני דרך" value={plan.milestones.length} />
              </div>

              {/* Action chips */}
              <div className="flex flex-wrap gap-2">
                <button onClick={createProject} disabled={saving} className="btn-primary text-xs py-2 px-4">
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FolderPlus className="w-3.5 h-3.5" />}
                  צור פרויקט
                </button>
                <button className="btn-teal text-xs py-2 px-4">
                  <Clock className="w-3.5 h-3.5" />
                  יצירת לוח זמנים
                </button>
                <button onClick={() => { setPlan(null); setPrompt('') }} className="btn-ghost text-xs py-2 px-4">
                  תכנון חדש
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Detailed Result ─── */}
      {plan && !loading && (
        <div className="space-y-4 animate-fade-in">
          {/* Phases */}
          {plan.phases.map((phase, i) => (
            <div key={i} className="card">
              <button
                onClick={() => toggle(i)}
                className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-md bg-brand-50 text-brand-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div className="text-right">
                    <h4 className="text-sm font-medium text-slate-800">{phase.name}</h4>
                    <p className="text-2xs text-slate-400">{phase.duration} ימים · {phase.tasks.length} משימות</p>
                  </div>
                </div>
                {openPhases.includes(i) ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>
              {openPhases.includes(i) && (
                <div className="border-t border-slate-100">
                  {phase.tasks.map((task, ti) => (
                    <div key={ti} className="px-5 py-2.5 flex items-center gap-3 border-b border-slate-50 last:border-0">
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${task.isCritical ? 'text-red-400' : 'text-slate-300'}`} />
                      <span className="flex-1 text-sm text-slate-700">{task.name}</span>
                      {task.isCritical && <span className="chip-red text-2xs">קריטי</span>}
                      <span className="text-2xs text-slate-400">{task.duration} ימים</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Milestones */}
          <div className="card">
            <div className="px-5 py-3.5 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-700">אבני דרך</h3>
            </div>
            {plan.milestones.map((ms, i) => (
              <div key={i} className="px-5 py-2.5 flex items-center gap-3 border-b border-slate-50 last:border-0">
                <span className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-2xs font-bold text-amber-600">{i + 1}</span>
                <span className="flex-1 text-sm text-slate-700">{ms.name}</span>
                <span className="text-2xs text-slate-400">אחרי: {ms.afterPhase}</span>
              </div>
            ))}
          </div>

          {/* Risks */}
          {plan.risks.length > 0 && (
            <div className="card">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-semibold text-slate-700">סיכונים מזוהים</h3>
              </div>
              {plan.risks.map((r, i) => (
                <div key={i} className="px-5 py-2.5 flex items-center gap-3 border-b border-slate-50 last:border-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  <span className="text-sm text-slate-600">{r}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-center">
      <p className={`text-lg font-bold ${warn && value > 0 ? 'text-red-500' : 'text-slate-800'}`}>{value}</p>
      <p className="text-2xs text-slate-500">{label}</p>
    </div>
  )
}
