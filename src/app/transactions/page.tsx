import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import TopHeader from '@/components/top-header'
import AddTransactionModal from '@/components/add-transaction-modal'
import TransactionItem from '@/components/transaction-item'
import { getTransactions, getWallets } from '@/lib/supabase-queries'
import { fmtCurrency } from '@/lib/format-currency'
import { getUsdToIdr } from '@/lib/prices'
import { ArrowUpRight, ArrowDownRight, Filter, Inbox } from 'lucide-react'

export default async function TransactionsPage() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Investor'

  const currency = profile?.currency_preference || 'IDR'
  const usdToIdr = await getUsdToIdr()

  const fmt = (n: number) => fmtCurrency(n, currency, usdToIdr)
  const transactions = await getTransactions(user.id)
  const wallets = await getWallets(user.id)

  const totalIn = transactions.filter((t: any) => t.type === 'IN').reduce((s: number, t: any) => s + (parseFloat(t.amount) || 0), 0)
  const totalOut = transactions.filter((t: any) => t.type === 'OUT').reduce((s: number, t: any) => s + (parseFloat(t.amount) || 0), 0)

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar activePage="transactions" />
      <main className="flex-1 min-w-0 ml-0 lg:ml-[260px] transition-all duration-300">
        <TopHeader displayName={displayName} email={user.email || ''} />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">History</p>
              <h1 className="text-2xl font-semibold text-white mt-1">Transactions</h1>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-zinc-300 font-medium text-sm hover:bg-white/10 transition-colors">
                <Filter size={16} /> Filter
              </button>
              <AddTransactionModal wallets={wallets} />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            <div className="bg-[#111115] border border-emerald-500/10 rounded-2xl p-5">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Total Income</p>
              <p className="text-2xl font-bold text-emerald-400">{fmt(totalIn)}</p>
            </div>
            <div className="bg-[#111115] border border-rose-500/10 rounded-2xl p-5">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Total Expenses</p>
              <p className="text-2xl font-bold text-rose-400">{fmt(totalOut)}</p>
            </div>
            <div className="bg-[#111115] border border-white/5 rounded-2xl p-5">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Net Balance</p>
              <p className={`text-2xl font-bold ${totalIn - totalOut >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{fmt(totalIn - totalOut)}</p>
            </div>
          </div>

          <div className="bg-[#111115] border border-white/5 rounded-2xl">
            {transactions.length === 0 ? (
              <div className="px-6 py-16 flex flex-col items-center text-center">
                <Inbox size={48} className="text-zinc-700 mb-4" />
                <h3 className="text-lg font-semibold text-zinc-300 mb-2">Belum Ada Transaksi</h3>
                <p className="text-sm text-zinc-500 max-w-sm">Catat pengeluaran atau pemasukan pertamamu.</p>
              </div>
            ) : (
              <>
                <div className="hidden lg:grid px-6 py-4 border-b border-white/5">
                  <div className="grid grid-cols-12 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                    <div className="col-span-4">Description</div>
                    <div className="col-span-2">Category</div>
                    <div className="col-span-2">Wallet</div>
                    <div className="col-span-2">Date</div>
                    <div className="col-span-2 text-right">Amount</div>
                  </div>
                </div>
                <div className="divide-y divide-white/5">
                  {transactions.map((tx: any) => (
                    <TransactionItem 
                      key={tx.id} 
                      transaction={tx} 
                      wallets={wallets}
                      formattedAmount={fmt(parseFloat(tx.amount))}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
