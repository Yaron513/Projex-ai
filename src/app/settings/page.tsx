import { Settings, User, Bell, Palette, Database } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="page-container max-w-2xl">
      <div className="mb-6">
        <h1 className="page-title flex items-center gap-2">
          <Settings className="w-7 h-7 text-primary-600" />
          הגדרות
        </h1>
        <p className="page-subtitle">ניהול הגדרות המערכת</p>
      </div>

      <div className="space-y-4">
        {/* Profile */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <User className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h3 className="font-medium text-surface-800">פרופיל</h3>
              <p className="text-xs text-surface-400">ניהול פרטי המשתמש</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">שם מלא</label>
              <input type="text" className="input" defaultValue="מנהל פרויקטים" />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">אימייל</label>
              <input type="email" className="input" defaultValue="admin@projex.ai" />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <Bell className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-medium text-surface-800">התראות</h3>
              <p className="text-xs text-surface-400">ניהול העדפות התראות</p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              'התראות על אבני דרך קרובות',
              'התראות על משימות באיחור',
              'סיכום שבועי באימייל',
            ].map((item) => (
              <label key={item} className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 rounded accent-primary-600" />
                <span className="text-sm text-surface-700">{item}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Display */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center">
              <Palette className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <h3 className="font-medium text-surface-800">תצוגה</h3>
              <p className="text-xs text-surface-400">הגדרות ממשק</p>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-surface-700 mb-1">שפה</label>
              <select className="input" defaultValue="he">
                <option value="he">עברית</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center">
              <Database className="w-5 h-5 text-cyan-600" />
            </div>
            <div>
              <h3 className="font-medium text-surface-800">נתונים</h3>
              <p className="text-xs text-surface-400">ייצוא וגיבוי</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-secondary text-sm">ייצוא נתונים</button>
            <button className="btn-secondary text-sm">גיבוי</button>
          </div>
        </div>

        <button className="btn-primary w-full">שמור שינויים</button>
      </div>
    </div>
  )
}
