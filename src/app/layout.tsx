import type { Metadata } from 'next'
import './globals.css'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'
import MobileNav from '@/components/MobileNav'

export const metadata: Metadata = {
  title: 'PROJEX AI — ניהול פרויקטים חכם',
  description: 'מערכת חכמה לניהול פרויקטים עם תכנון AI, ניתוח מתקדם ומעקב יעדים',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="he" dir="rtl">
      <body className="flex min-h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col min-h-screen min-w-0">
          <MobileNav />
          <Header />
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  )
}
