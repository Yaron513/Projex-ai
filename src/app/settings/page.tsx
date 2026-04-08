import { User, Bell, Palette, Database } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="page-shell max-w-xl">
      <div className="page-header">
        <h1 className="page-title">הגדרות</h1>
        <p className="page-desc">ניהול הגדרות המערכת</p>
      </div>

      <div className="space-y-4">
        <Section icon={User} title="פרופיל" desc="פרטי המשתמש">
          <Field label="שם מלא"><input className="input text-sm" defaultValue="מנהל פרויקטים" /></Field>
          <Field label="אימייל"><input className="input text-sm" defaultValue="admin@projex.ai" /></Field>
        </Section>

        <Section icon={Bell} title="התראות" desc="העדפות התראות">
          {['אבני דרך קרובות', 'משימות באיחור', 'סיכום שבועי באימייל'].map(t => (
            <label key={t} className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-brand-600" />
              <span className="text-sm text-slate-700">{t}</span>
            </label>
          ))}
        </Section>

        <Section icon={Palette} title="תצוגה" desc="הגדרות ממשק">
          <Field label="שפה">
            <select className="input text-sm" defaultValue="he">
              <option value="he">עברית</option>
              <option value="en">English</option>
            </select>
          </Field>
        </Section>

        <Section icon={Database} title="נתונים" desc="ייצוא וגיבוי">
          <div className="flex gap-3">
            <button className="btn-secondary text-sm">ייצוא נתונים</button>
            <button className="btn-secondary text-sm">גיבוי</button>
          </div>
        </Section>

        <button className="btn-primary w-full text-sm">שמור שינויים</button>
      </div>
    </div>
  )
}

function Section({ icon: Icon, title, desc, children }: { icon: any; title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center"><Icon className="w-4 h-4 text-slate-500" /></div>
        <div><h3 className="text-sm font-medium text-slate-800">{title}</h3><p className="text-2xs text-slate-400">{desc}</p></div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>{children}</div>
}
