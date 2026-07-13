'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Clock,
  Table2,
  FileJson,
  BarChart3,
  Menu,
  X,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { href: '/', label: '首页', icon: LayoutDashboard },
  { href: '/timeline', label: '时间线', icon: Clock },
  { href: '/table', label: '数据表格', icon: Table2 },
  { href: '/import', label: 'JSON导入', icon: FileJson },
  { href: '/stats', label: '统计', icon: BarChart3 },
]

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-56 flex-col fixed h-screen bg-white border-r border-[#e8e4df] z-10">
        <div className="p-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#1a1a1a] flex items-center justify-center">
              <span className="text-white text-sm font-bold">西</span>
            </div>
            <span className="text-lg font-semibold tracking-tight text-[#1a1a1a]">
              西米OS
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#1a1a1a] text-white'
                    : 'text-[#737373] hover:bg-[#f5f2ee] hover:text-[#1a1a1a]'
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 text-xs text-[#a8a29e] text-center">
          西米OS v1.0
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white/80 backdrop-blur-md border-b border-[#e8e4df] z-20 flex items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#1a1a1a] flex items-center justify-center">
            <span className="text-white text-xs font-bold">西</span>
          </div>
          <span className="text-base font-semibold text-[#1a1a1a]">西米OS</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-[#f5f2ee]"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 bg-white z-10">
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#1a1a1a] text-white'
                      : 'text-[#737373] hover:bg-[#f5f2ee]'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 md:ml-56 pt-14 md:pt-0">
        <div className="w-full min-w-0 max-w-6xl mx-auto p-4 md:p-8">{children}</div>
      </main>
    </div>
  )
}
