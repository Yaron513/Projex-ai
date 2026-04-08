'use client'

import { Bell, Search } from 'lucide-react'

export default function Header() {
  return (
    <header className="hidden lg:flex h-14 bg-white border-b border-slate-200 items-center justify-between px-6">
      {/* Search */}
      <div className="relative w-72">
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          placeholder="חיפוש פרויקטים, משימות..."
          className="w-full pr-9 pl-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700
                     placeholder:text-slate-400 transition-colors
                     focus:outline-none focus:bg-white focus:border-brand-400 focus:ring-2 focus:ring-brand-500/10"
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button className="relative p-2 rounded-lg hover:bg-slate-50 transition-colors">
          <Bell className="w-[18px] h-[18px] text-slate-500" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>
        <div className="w-px h-5 bg-slate-200 mx-1" />
        <button className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-slate-50 transition-colors">
          <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center">
            <span className="text-xs font-bold text-brand-700">מ</span>
          </div>
          <span className="text-sm text-slate-600">מנהל</span>
        </button>
      </div>
    </header>
  )
}
