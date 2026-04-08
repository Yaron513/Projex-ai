'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Menu,
  X,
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
  { href: '/settings', label: 'הגדרות', icon: Settings },
]

export default function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Close on route change
  useEffect(() => { setOpen(false) }, [pathname])

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* Mobile header */}
      <header className="lg:hidden sticky top-0 z-40 h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200 flex items-center justify-between px-4">
        <button
          onClick={() => setOpen(true)}
          className="p-2 -mr-2 rounded-lg hover:bg-slate-100 transition-colors"
          aria-label="תפריט"
        >
          <Menu className="w-5 h-5 text-slate-600" />
        </button>
        <span className="text-[15px] font-bold text-slate-900 tracking-tight">PROJEX AI</span>
      </header>

      {/* Overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/20 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={clsx(
          'lg:hidden fixed top-0 right-0 z-50 h-full w-[260px] bg-white shadow-elevated',
          'transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-brand-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">P</span>
            </div>
            <span className="text-sm font-bold text-slate-900">PROJEX AI</span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <nav className="px-3 py-3 space-y-0.5">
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
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  active
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50'
                )}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </div>
    </>
  )
}
