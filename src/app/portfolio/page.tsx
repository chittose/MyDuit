import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import TopHeader from '@/components/top-header'
import PriceTicker from '@/components/price-ticker'
import AddAssetModal from '@/components/add-asset-modal'
import PortfolioClient from '@/components/portfolio-client'
import { getAssets } from '@/lib/supabase-queries'
import { fetchLivePrices, getUsdToIdr } from '@/lib/prices'
import { Inbox } from 'lucide-react'

export const revalidate = 30

export default async function PortfolioPage() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Investor'
  const currency = profile?.currency_preference || 'IDR'

  const assets = await getAssets(user.id)

  // Extract crypto tickers for live price fetch
  const cryptoTickers = assets
    .filter((a: any) => a.category === 'CRYPTO')
    .map((a: any) => a.ticker)

  // Fetch live prices + USD to IDR rate
  const [livePrices, usdToIdr] = await Promise.all([
    fetchLivePrices(cryptoTickers),
    getUsdToIdr(),
  ])

  // Prepare serializable asset data
  const assetsData = assets.map((a: any) => ({
    id: a.id,
    category: a.category,
    ticker: a.ticker,
    name: a.name,
    units: parseFloat(a.units) || 0,
    unit_label: a.unit_label || 'unit',
    avg_buy_price: parseFloat(a.avg_buy_price) || 0,
  }))

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar activePage="portfolio" />
      <main className="flex-1 min-w-0 ml-0 lg:ml-[260px] transition-all duration-300">
        <TopHeader displayName={displayName} email={user.email || ''} />
        <PriceTicker currency={currency} />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Investments</p>
              <h1 className="text-2xl font-semibold text-white mt-1">Portfolio</h1>
            </div>
            <AddAssetModal />
          </div>

          {assets.length === 0 ? (
            <div className="bg-[#111115] border border-white/5 rounded-2xl p-16 flex flex-col items-center text-center">
              <Inbox size={48} className="text-zinc-700 mb-4" />
              <h3 className="text-lg font-semibold text-zinc-300 mb-2">Belum Ada Aset Investasi</h3>
              <p className="text-sm text-zinc-500 max-w-sm">Tambahkan aset pertamamu — Crypto (BTC, ETH), Saham (BBCA), atau Emas (gram/troy oz).</p>
            </div>
          ) : (
            <PortfolioClient
              assets={assetsData}
              livePrices={livePrices}
              usdToIdr={usdToIdr}
              currency={currency}
            />
          )}
        </div>
      </main>
    </div>
  )
}
