import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import TopHeader from '@/components/top-header'
import PriceTicker from '@/components/price-ticker'
import AddTransactionModal from '@/components/add-transaction-modal'
import { getWallets, getTransactions, getAssets, getWalletIcon, getMonthlyStats } from '@/lib/supabase-queries'
import { fetchLivePrices, getUsdToIdr } from '@/lib/prices'
import { fmtCurrency } from '@/lib/format-currency'
import { formatTxDate } from '@/lib/format-date'
import CryptoIcon from '@/components/crypto-icon'
import NetWorthChart from '@/components/net-worth-chart'
import AllocationChart from '@/components/allocation-chart'
import {
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Wallet,
  TrendingUp,
  Landmark,
  ChevronRight,
  Inbox,
  Plus,
} from 'lucide-react'
import Link from 'next/link'

export const revalidate = 30

export default async function Dashboard() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Investor'
  const currency = profile?.currency_preference || 'IDR'

  const wallets = await getWallets(user.id)
  const recentTx = await getTransactions(user.id, 5)
  const assets = await getAssets(user.id)
  const monthlyStats = await getMonthlyStats(user.id)

  // Fetch live crypto prices
  const cryptoTickers = assets.filter((a: any) => a.category === 'CRYPTO').map((a: any) => a.ticker)
  const [livePrices, usdToIdr] = await Promise.all([
    fetchLivePrices(cryptoTickers),
    getUsdToIdr(),
  ])

  const fmt = (n: number) => fmtCurrency(n, currency, usdToIdr)

  const totalCash = wallets.reduce((s: number, w: any) => s + (parseFloat(w.balance) || 0), 0)

  // Calculate investment value using LIVE prices for crypto
  const totalInvestment = assets.reduce((s: number, a: any) => {
    const units = parseFloat(a.units) || 0
    if (a.category === 'CRYPTO') {
      const liveUsd = livePrices[a.ticker?.toUpperCase()]
      if (liveUsd) return s + (units * liveUsd * usdToIdr)
    }
    return s + (units * (parseFloat(a.avg_buy_price) || 0))
  }, 0)

  const netWorth = totalCash + totalInvestment

  // Calculate percentage changes
  const calcTrend = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0
    return ((current - previous) / previous) * 100
  }
  
  const incomeTrend = calcTrend(monthlyStats.currentIncome, monthlyStats.previousIncome)
  const expenseTrend = calcTrend(monthlyStats.currentExpense, monthlyStats.previousExpense)

  const allocationData = [
    { name: 'Cash', value: totalCash, color: '#3b82f6' },
    { 
      name: 'Crypto', 
      value: assets.filter((a: any) => a.category === 'CRYPTO').reduce((s: number, a: any) => s + ((parseFloat(a.units) || 0) * (livePrices[a.ticker?.toUpperCase()] || 0) * usdToIdr), 0),
      color: '#8b5cf6'
    },
    {
      name: 'US Stocks',
      value: assets.filter((a: any) => a.category === 'STOCK_US').reduce((s: number, a: any) => s + ((parseFloat(a.units) || 0) * (parseFloat(a.avg_buy_price) || 0)), 0),
      color: '#06b6d4'
    },
    {
      name: 'IDX Stocks',
      value: assets.filter((a: any) => a.category === 'STOCK_IDX').reduce((s: number, a: any) => s + ((parseFloat(a.units) || 0) * (parseFloat(a.avg_buy_price) || 0)), 0),
      color: '#f59e0b'
    },
    {
      name: 'Gold',
      value: assets.filter((a: any) => a.category === 'GOLD_GLOBAL' || a.category === 'GOLD_LOCAL').reduce((s: number, a: any) => s + ((parseFloat(a.units) || 0) * (parseFloat(a.avg_buy_price) || 0)), 0),
      color: '#eab308'
    }
  ]

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar activePage="dashboard" />
      <main className="flex-1 min-w-0 ml-0 lg:ml-[260px] transition-all duration-300">
        <TopHeader displayName={displayName} email={user.email || ''} />
        <PriceTicker currency={currency} />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">

          {/* NET WORTH HERO */}
          <section className="animate-fade-in">
            <div className="bg-gradient-to-br from-[#18181b] via-[#111115] to-[#09090b] border border-white/10 rounded-3xl p-6 sm:p-10 relative overflow-hidden shadow-2xl group hover:border-emerald-500/20 transition-all duration-500">
              <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4 group-hover:bg-emerald-500/20 transition-colors duration-700"></div>
              <div className="absolute bottom-0 left-0 w-56 h-56 bg-indigo-500/10 rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4 group-hover:bg-indigo-500/20 transition-colors duration-700"></div>
              <div className="absolute inset-0 bg-white/[0.01] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <p className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Total Net Worth</p>
                    <Eye size={16} className="text-zinc-500 cursor-pointer hover:text-white transition-colors" />
                  </div>
                  <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-200 to-zinc-400 mb-5">{fmt(netWorth)}</h2>
                  <div className="flex items-center gap-4 bg-white/5 w-fit px-4 py-2 rounded-full border border-white/5 backdrop-blur-sm">
                    <span className="text-sm font-medium text-zinc-300">{wallets.length} <span className="text-zinc-500">wallet(s)</span></span>
                    <div className="w-1 h-1 rounded-full bg-zinc-600"></div>
                    <span className="text-sm font-medium text-zinc-300">{assets.length} <span className="text-zinc-500">asset(s)</span></span>
                  </div>
                </div>
                <div className="relative z-20 shadow-lg shadow-emerald-500/10 rounded-xl overflow-hidden">
                   <AddTransactionModal wallets={wallets} />
                </div>
              </div>
              <div className="mt-8 pt-6 border-t border-white/5">
                <NetWorthChart currentNetWorth={netWorth} currency={currency} usdToIdr={usdToIdr} />
              </div>
            </div>
          </section>

          {/* STAT CARDS */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 animate-fade-in" style={{ animationDelay: '100ms' }}>
            {[
              { label: 'Total Cash', value: fmt(totalCash), icon: Wallet, color: 'from-blue-500/20 to-blue-600/5', iconColor: 'text-blue-400', borderColor: 'border-blue-500/10' },
              { label: 'Investments', value: fmt(totalInvestment), icon: TrendingUp, color: 'from-emerald-500/20 to-emerald-600/5', iconColor: 'text-emerald-400', borderColor: 'border-emerald-500/10' },
              { 
                label: 'Income (This Month)', 
                value: fmt(monthlyStats.currentIncome), 
                icon: ArrowUpRight, 
                color: 'from-emerald-500/20 to-emerald-600/5', 
                iconColor: 'text-emerald-400', 
                borderColor: 'border-emerald-500/10',
                trend: incomeTrend,
                trendType: 'positive'
              },
              { 
                label: 'Expense (This Month)', 
                value: fmt(monthlyStats.currentExpense), 
                icon: ArrowDownRight, 
                color: 'from-rose-500/20 to-rose-600/5', 
                iconColor: 'text-rose-400', 
                borderColor: 'border-rose-500/10',
                trend: expenseTrend,
                trendType: 'negative'
              },
            ].map((stat) => (
              <div key={stat.label} className={`bg-[#111115]/80 backdrop-blur-md border border-white/5 ${stat.borderColor} rounded-2xl p-6 hover:border-white/10 hover:bg-[#18181b]/90 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20 transition-all duration-300 cursor-pointer group flex flex-col justify-between`}>
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-inner`}><stat.icon size={20} className={stat.iconColor} /></div>
                    {stat.trend !== undefined && (
                      <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        stat.trend > 0 
                          ? (stat.trendType === 'positive' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400')
                          : stat.trend < 0
                          ? (stat.trendType === 'positive' ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400')
                          : 'bg-zinc-500/10 text-zinc-400'
                      }`}>
                        {stat.trend > 0 ? <TrendingUp size={10} /> : stat.trend < 0 ? <TrendingUp size={10} className="rotate-180" /> : null}
                        {stat.trend > 0 ? '+' : ''}{stat.trend.toFixed(1)}%
                      </div>
                    )}
                  </div>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white mb-1.5 truncate tracking-tight">{stat.value}</p>
                </div>
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-widest">{stat.label}</p>
              </div>
            ))}
          </section>

          {/* BOTTOM GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 animate-fade-in" style={{ animationDelay: '200ms' }}>
            {/* Recent Transactions */}
            <div className="lg:col-span-3 bg-[#111115] border border-white/5 rounded-2xl">
              <div className="px-6 py-5 flex items-center justify-between border-b border-white/5">
                <h3 className="text-base font-semibold text-white">Recent Transactions</h3>
                <Link href="/transactions" className="text-xs font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-1">View All <ChevronRight size={14} /></Link>
              </div>
              {recentTx.length === 0 ? (
                <div className="px-6 py-16 m-6 flex flex-col items-center justify-center text-center bg-zinc-900/30 border-2 border-dashed border-white/5 rounded-2xl hover:border-white/10 hover:bg-zinc-900/50 transition-colors">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                    <Inbox size={28} className="text-zinc-500" />
                  </div>
                  <p className="text-sm font-semibold text-white">Belum ada transaksi</p>
                  <p className="text-xs text-zinc-500 mt-1.5 max-w-[200px]">Catat pemasukan atau pengeluaran pertamamu untuk mulai memantau arus kas.</p>
                </div>
              ) : (
                <div className="divide-y divide-white/5">
                  {recentTx.map((tx: Record<string, any>, i: number) => (
                    <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tx.type === 'IN' ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
                          {tx.type === 'IN' ? <ArrowUpRight size={18} className="text-emerald-400" /> : <ArrowDownRight size={18} className="text-rose-400" />}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{tx.description || tx.category}</p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <p className="text-xs text-zinc-400">{tx.category} • {tx.wallets?.name || '-'}</p>
                            <span className="text-[10px] text-zinc-500 px-1.5 py-0.5 bg-white/5 rounded-md border border-white/5">{formatTxDate(tx.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      <p className={`text-sm font-semibold tabular-nums ${tx.type === 'IN' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {tx.type === 'IN' ? '+' : '-'}{fmt(parseFloat(tx.amount))}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-2 space-y-6">
              
              {/* Wallets */}
              <div className="bg-[#111115] border border-white/5 rounded-2xl">
                <div className="px-6 py-5 flex items-center justify-between border-b border-white/5">
                  <h3 className="text-base font-semibold text-white">My Wallets</h3>
                  <Link href="/wallets" className="p-1.5 rounded-lg bg-white/5 border border-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"><Plus size={14} /></Link>
                </div>
                {wallets.length === 0 ? (
                  <div className="m-5 p-8 flex flex-col items-center text-center bg-violet-500/5 border-2 border-dashed border-violet-500/20 rounded-xl hover:bg-violet-500/10 transition-colors">
                    <Wallet size={32} className="text-violet-500/50 mb-3" />
                    <p className="text-sm font-medium text-white">Belum ada dompet</p>
                    <p className="text-xs text-zinc-500 mt-1 mb-4">Pantau saldo rekening atau e-wallet di sini.</p>
                    <Link href="/wallets" className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium rounded-lg transition-colors shadow-lg shadow-violet-500/20">
                      + Tambah Wallet
                    </Link>
                  </div>
                ) : (
                  <div className="p-4 space-y-3">
                    {wallets.map((w: any, i: number) => (
                      <div key={i} className="flex items-center justify-between px-4 py-3 bg-white/[0.02] rounded-xl border border-white/5 hover:border-white/10 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{getWalletIcon(w.type)}</span>
                          <div><p className="text-sm font-medium text-white">{w.name}</p><p className="text-xs text-zinc-500">{w.type}</p></div>
                        </div>
                        <p className="text-sm font-semibold text-white tabular-nums">{fmt(parseFloat(w.balance) || 0)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Portfolio */}
              <div className="bg-[#111115] border border-white/5 rounded-2xl">
                <div className="px-6 py-5 flex items-center justify-between border-b border-white/5">
                  <h3 className="text-base font-semibold text-white">Portfolio</h3>
                  <Link href="/portfolio" className="text-xs font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-1">All Assets <ChevronRight size={14} /></Link>
                </div>
                {assets.length === 0 ? (
                  <div className="m-5 p-8 flex flex-col items-center text-center bg-amber-500/5 border-2 border-dashed border-amber-500/20 rounded-xl hover:bg-amber-500/10 transition-colors">
                    <Landmark size={32} className="text-amber-500/50 mb-3" />
                    <p className="text-sm font-medium text-white">Belum ada aset investasi</p>
                    <p className="text-xs text-zinc-500 mt-1 mb-4">Mulai lacak portofolio kripto atau saham.</p>
                    <Link href="/portfolio" className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg transition-colors shadow-lg shadow-amber-500/20">
                      + Tambah Aset Pertama
                    </Link>
                  </div>
                ) : (
                  <div className="p-4 space-y-4">
                    <div className="bg-white/[0.02] border border-white/5 rounded-xl p-4">
                      <p className="text-xs font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Asset Allocation</p>
                      <AllocationChart data={allocationData} currency={currency} usdToIdr={usdToIdr} />
                    </div>
                    <div className="space-y-3">
                    {assets.slice(0, 4).map((a: any, i: number) => {
                      const units = parseFloat(a.units) || 0
                      const unitLabel = a.category === 'CRYPTO' ? a.ticker : (a.unit_label || 'unit')
                      let valueIdr = units * (parseFloat(a.avg_buy_price) || 0)
                      if (a.category === 'CRYPTO' && livePrices[a.ticker?.toUpperCase()]) {
                        valueIdr = units * livePrices[a.ticker.toUpperCase()] * usdToIdr
                      }
                      return (
                        <div key={i} className="flex items-center justify-between px-4 py-3 bg-white/[0.02] rounded-xl border border-white/5 hover:border-white/10 transition-colors cursor-pointer">
                          <div className="flex items-center gap-3">
                            {a.category === 'CRYPTO' ? (
                              <CryptoIcon ticker={a.ticker} size={36} />
                            ) : (
                              <div className="w-9 h-9 bg-white/5 rounded-lg flex items-center justify-center text-sm font-bold text-zinc-300">{a.ticker?.slice(0,3)}</div>
                            )}
                            <div>
                              <p className="text-sm font-medium text-white">{a.ticker}</p>
                              <p className="text-xs text-zinc-500">{a.name || a.category}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-white tabular-nums">{units} {unitLabel}</p>
                            <p className="text-[10px] text-zinc-500">{fmt(valueIdr)}</p>
                          </div>
                        </div>
                      )
                    })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
