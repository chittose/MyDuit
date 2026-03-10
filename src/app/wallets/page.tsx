import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import TopHeader from '@/components/top-header'
import AddWalletModal from '@/components/add-wallet-modal'
import WalletCard from '@/components/wallet-card'
import PriceTicker from '@/components/price-ticker'
import { getWallets } from '@/lib/supabase-queries'
import { getUsdToIdr } from '@/lib/prices'
import { fmtCurrency } from '@/lib/format-currency'
import { Inbox } from 'lucide-react'

export default async function WalletsPage() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Investor'
  const currency = profile?.currency_preference || 'IDR'

  const [wallets, usdToIdr] = await Promise.all([
    getWallets(user.id),
    getUsdToIdr(),
  ])

  const fmt = (n: number) => fmtCurrency(n, currency, usdToIdr)
  const totalBalance = wallets.reduce((s: number, w: any) => s + (parseFloat(w.balance) || 0), 0)

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar activePage="wallets" />
      <main className="flex-1 min-w-0 ml-0 lg:ml-[260px] transition-all duration-300">
        <TopHeader displayName={displayName} email={user.email || ''} />
        <PriceTicker currency={currency} />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Manage</p>
              <h1 className="text-2xl font-semibold text-white mt-1">My Wallets</h1>
            </div>
            <AddWalletModal />
          </div>

          <div className="bg-gradient-to-br from-[#111115] to-[#0d0d10] border border-white/5 rounded-2xl p-5 sm:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/4"></div>
            <div className="relative z-10">
              <p className="text-sm font-medium text-zinc-400 mb-2">Total Liquid Balance</p>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">{fmt(totalBalance)}</h2>
              <p className="text-sm text-zinc-500 mt-2">Across {wallets.length} wallet(s)</p>
            </div>
          </div>

          {wallets.length === 0 ? (
            <div className="bg-[#111115] border border-white/5 rounded-2xl p-16 flex flex-col items-center text-center">
              <Inbox size={48} className="text-zinc-700 mb-4" />
              <h3 className="text-lg font-semibold text-zinc-300 mb-2">Belum Ada Wallet</h3>
              <p className="text-sm text-zinc-500 max-w-sm">Buat wallet pertamamu dengan klik tombol &quot;Add Wallet&quot; di atas.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {wallets.map((w: any) => (
                  <WalletCard
                    key={w.id}
                    wallet={{
                      id: w.id,
                      name: w.name,
                      type: w.type,
                      balance: parseFloat(w.balance) || 0,
                      color_hex: w.color_hex || '#3b82f6',
                    }}
                    currency={currency}
                    usdToIdr={usdToIdr}
                  />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
