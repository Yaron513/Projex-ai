'use client'

import { Bell, Search, User } from 'lucide-react'

interface HeaderProps {
  title?: string
}

export default function Header({ title }: HeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-surface-200 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        {title && <h2 className="text-lg font-semibold text-surface-800">{title}</h2>}
      </div>

      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-surface-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="חיפוש..."
            className="pr-10 pl-4 py-2 rounded-lg border border-surface-200 bg-surface-50 text-sm
                       focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 w-64"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-surface-50 transition-colors">
          <Bell className="w-5 h-5 text-surface-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User */}
        <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-50 transition-colors">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-primary-600" />
          </div>
        </button>
      </div>
    </header>
  )
}
