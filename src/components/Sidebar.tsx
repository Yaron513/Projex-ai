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
} from 'lucide-react'
import clsx from 'clsx'

const nav = [
  { href: '/', label: 'דשבורד', icon: LayoutDashboard },
  { href: '/projects', label: 'פרויקטים', icon: FolderKanban },
  { href: '/ai-planner', label: 'תכנון AI', icon: BrainCircuit },
  { href: '/analytics', label: 'ניתוח מתקדם', icon: BarChart3 },
  { href: '/goals', label: 'מעקב יעדים', icon: Target },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden lg:flex w-[220px] flex-col border-l border-slate-200 bg-white h-screen sticky top-0">
      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-slate-100">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <span className="text-[15px] font-bold text-slate-900 tracking-tight">PROJEX AI</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== '/' && pathname.startsWith(item.href))
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors',
                active
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              )}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.8} />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-4">
        <Link
          href="/settings"
          className={clsx(
            'flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors',
            pathname === '/settings'
              ? 'bg-brand-50 text-brand-700'
              : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
          )}
        >
          <Settings className="w-[18px] h-[18px]" strokeWidth={1.8} />
          הגדרות
        </Link>
      </div>
    </aside>
  )
}
