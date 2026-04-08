'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  FolderKanban,
  BrainCircuit,
  BarChart3,
  Target,
  Settings,
  Sparkles,
} from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { href: '/', label: 'דשבורד', icon: LayoutDashboard },
  { href: '/projects', label: 'פרויקטים', icon: FolderKanban },
  { href: '/ai-planner', label: 'תכנון AI', icon: BrainCircuit },
  { href: '/analytics', label: 'ניתוח מתקדם', icon: BarChart3 },
  { href: '/goals', label: 'מעקב יעדים', icon: Target },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 bg-white border-l border-surface-200 h-screen sticky top-0 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-surface-200">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-surface-900">PROJEX AI</h1>
            <p className="text-[10px] text-surface-400 -mt-0.5">ניהול פרויקטים חכם</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href))
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700 border border-primary-200'
                  : 'text-surface-600 hover:bg-surface-50 hover:text-surface-900'
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-surface-200">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-surface-500 hover:bg-surface-50 hover:text-surface-700 transition-colors"
        >
          <Settings className="w-5 h-5" />
          הגדרות
        </Link>
      </div>
    </aside>
  )
}
