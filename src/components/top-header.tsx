import { Search, Bell } from 'lucide-react'

export default function TopHeader({ displayName, email }: { displayName: string; email: string }) {
  const initials = displayName.slice(0, 2).toUpperCase()
  return (
    <header className="sticky top-0 z-30 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex items-center justify-between px-4 sm:px-8 py-4">
        {/* Spacer for mobile hamburger */}
        <div className="w-10 lg:w-0" />
        <div className="flex items-center gap-2 sm:gap-4">
          <button className="p-2 rounded-xl border border-white/5 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors hidden sm:flex">
            <Search size={18} />
          </button>
          <button className="p-2 rounded-xl border border-white/5 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors relative">
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full"></span>
          </button>
          <div className="flex items-center gap-3 pl-3 sm:pl-4 border-l border-white/10">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-white">{displayName}</p>
              <p className="text-xs text-zinc-500 truncate max-w-[150px]">{email}</p>
            </div>
            <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0">
              {initials}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
