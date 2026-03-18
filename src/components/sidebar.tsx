'use client'

import { useState, useEffect, createContext, useContext } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Wallet, ArrowUpDown, TrendingUp, Target, Settings, LogOut, Menu, X } from 'lucide-react'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/', key: 'dashboard' },
  { icon: Wallet, label: 'Wallets', href: '/wallets', key: 'wallets' },
  { icon: ArrowUpDown, label: 'Transactions', href: '/transactions', key: 'transactions' },
  { icon: TrendingUp, label: 'Portfolio', href: '/portfolio', key: 'portfolio' },
  { icon: Target, label: 'Goals', href: '/goals', key: 'goals' },
]

export default function Sidebar({ activePage }: { activePage: string }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Close sidebar on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2.5 rounded-xl bg-[#111115] border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-all shadow-lg"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          style={{ animation: 'fadeIn 0.2s ease-out' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-[260px] bg-[#0f0f12] border-r border-white/5 flex flex-col fixed h-full z-50
        transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
        lg:translate-x-0
        ${open ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-emerald-500 rounded-xl flex items-center justify-center animate-pulse-glow">
              <TrendingUp className="text-white" size={18} />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">MyDuit</span>
          </div>
          {/* Close button on mobile */}
          <button
            onClick={() => setOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-all"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 mt-2 space-y-1">
          {navItems.map((item) => {
            const isActive = activePage === item.key
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 mb-1 rounded-xl text-sm font-semibold transition-all duration-300 group ${
                  isActive
                    ? 'bg-emerald-500/10 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                    : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <item.icon size={18} className={isActive ? 'text-emerald-400' : 'text-zinc-500 group-hover:text-zinc-400'} />
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-3 space-y-1 border-t border-white/5">
          <Link href="/settings" className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${activePage === 'settings' ? 'bg-white/10 text-white' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}>
            <Settings size={18} className={activePage === 'settings' ? 'text-emerald-400' : ''} /> Settings
          </Link>
          <form action="/auth/signout" method="post">
            <button type="submit" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-500 hover:text-red-400 hover:bg-red-500/5 transition-all">
              <LogOut size={18} /> Logout
            </button>
          </form>
        </div>
      </aside>
    </>
  )
}
