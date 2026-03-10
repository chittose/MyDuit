import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/sidebar'
import TopHeader from '@/components/top-header'
import AddGoalModal from '@/components/add-goal-modal'
import GoalCard from '@/components/goal-card'
import { getGoals } from '@/lib/supabase-queries'
import { fmtCurrency } from '@/lib/format-currency'
import { getUsdToIdr } from '@/lib/prices'
import { Inbox } from 'lucide-react'

export default async function GoalsPage() {
  const supabase = createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Investor'

  const currency = profile?.currency_preference || 'IDR'
  const usdToIdr = await getUsdToIdr()

  const fmt = (n: number) => fmtCurrency(n, currency, usdToIdr)
  const goals = await getGoals(user.id)

  return (
    <div className="flex min-h-screen bg-[#09090b]">
      <Sidebar activePage="goals" />
      <main className="flex-1 min-w-0 ml-0 lg:ml-[260px] transition-all duration-300">
        <TopHeader displayName={displayName} email={user.email || ''} />
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 lg:space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-zinc-500 font-medium uppercase tracking-widest">Track Progress</p>
              <h1 className="text-2xl font-semibold text-white mt-1">Financial Goals</h1>
            </div>
            <AddGoalModal />
          </div>

          {goals.length === 0 ? (
            <div className="bg-[#111115] border border-white/5 rounded-2xl p-16 flex flex-col items-center text-center">
              <Inbox size={48} className="text-zinc-700 mb-4" />
              <h3 className="text-lg font-semibold text-zinc-300 mb-2">Belum Ada Target Tabungan</h3>
              <p className="text-sm text-zinc-500 max-w-sm">Buat goal pertamamu — misalnya beli laptop, liburan, dana darurat, dll!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {goals.map((g: Record<string, any>) => (
                <GoalCard 
                  key={g.id} 
                  goal={g}
                  formattedCurrent={fmt(parseFloat(g.current_amount) || 0)}
                  formattedRemaining={fmt(Math.max((parseFloat(g.target_amount) || 1) - (parseFloat(g.current_amount) || 0), 0))}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
