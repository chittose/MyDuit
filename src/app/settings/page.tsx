import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import TopHeader from '@/components/top-header'
import { Input } from '@/components/ui/input'
import { updateProfileAction } from './actions'
import { User, Mail, Calendar, Shield } from 'lucide-react'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: { success?: string }
}) {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Investor'

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar activePage="settings" />
      <main className="flex-1 min-w-0 ml-0 lg:ml-[260px] transition-all duration-300">
        <TopHeader displayName={displayName} email={user.email || ''} />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8 max-w-2xl">
          <div>
            <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Preferences</p>
            <h1 className="text-2xl font-semibold text-white mt-1">Settings</h1>
          </div>

          {searchParams?.success && (
            <div className="bg-emerald-500/10 text-emerald-400 text-sm p-3 rounded-xl border border-emerald-500/20">
              ✓ {searchParams.success}
            </div>
          )}

          {/* Profile Section */}
          <div className="bg-[#111115] border border-white/5 rounded-2xl">
            <div className="px-6 py-5 border-b border-white/5">
              <h3 className="text-base font-semibold text-white flex items-center gap-2"><User size={18} /> Profile</h3>
            </div>
            <form className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Full Name</label>
                <Input name="full_name" defaultValue={profile?.full_name || ''} placeholder="Your full name" className="bg-[#0d0d10] border-white/5 focus-visible:ring-1 focus-visible:ring-emerald-500/30 h-11" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Currency Preference</label>
                <select name="currency_preference" defaultValue={profile?.currency_preference || 'IDR'} className="w-full h-11 rounded-lg bg-[#0d0d10] border border-white/5 text-white text-sm px-3 focus:outline-none focus:ring-1 focus:ring-emerald-500/30">
                  <option value="IDR">🇮🇩 IDR — Indonesian Rupiah</option>
                  <option value="USD">🇺🇸 USD — US Dollar</option>
                </select>
              </div>
              <button
                formAction={updateProfileAction}
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
              >
                Save Changes
              </button>
            </form>
          </div>

          {/* Account Info (Read-only) */}
          <div className="bg-[#111115] border border-white/5 rounded-2xl">
            <div className="px-6 py-5 border-b border-white/5">
              <h3 className="text-base font-semibold text-white flex items-center gap-2"><Shield size={18} /> Account</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4">
                <Mail size={16} className="text-zinc-500" />
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">Email</p>
                  <p className="text-sm text-white">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Calendar size={16} className="text-zinc-500" />
                <div>
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">Joined</p>
                  <p className="text-sm text-white">{new Date(user.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sign Out */}
          <div className="bg-[#111115] border border-rose-500/10 rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white mb-2">Danger Zone</h3>
            <p className="text-sm text-zinc-500 mb-4">Sign out dari akun MyDuit kamu.</p>
            <form action="/auth/signout" method="post">
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 font-semibold text-sm hover:bg-rose-500/20 transition-colors">
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
