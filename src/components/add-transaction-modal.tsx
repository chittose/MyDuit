'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createTransaction } from '@/lib/actions'
import Modal from '@/components/modal'
import { Plus, Loader2 } from 'lucide-react'

const categories = ['Salary', 'Freelance', 'Business', 'Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Education', 'Transfer', 'Other']

function formatRupiah(value: string): string {
  const num = value.replace(/\D/g, '')
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export default function AddTransactionModal({ wallets }: { wallets: any[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [amountDisplay, setAmountDisplay] = useState('')

  return (
    <Modal
      trigger={
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/20 active:scale-95">
          <Plus size={18} /> Tambah Transaksi
        </button>
      }
      title="📝 New Transaction"
    >
      {(close) => (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            if (wallets.length === 0) { setError('Buat wallet terlebih dahulu!'); return }
            setLoading(true)
            const formData = new FormData(e.currentTarget)
            formData.set('amount', amountDisplay.replace(/\./g, ''))
            try {
              const result = await createTransaction(formData)
              if (result.error) {
                setError(result.error)
              } else {
                close()
                router.refresh()
              }
            } catch (err) {
              setError('Gagal menyimpan transaksi.')
            }
            setLoading(false)
          }}
          className="space-y-5"
        >
          {error && (
            <div className="bg-red-500/10 text-red-400 text-sm p-3 rounded-xl border border-red-500/20 animate-fade-in">
              ⚠️ {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Type</label>
              <select name="type" required className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all">
                <option value="IN">💰 Income (IN)</option>
                <option value="OUT">💸 Expense (OUT)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Category</label>
              <select name="category" required className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all">
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Wallet</label>
            <select name="wallet_id" required className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all">
              {wallets.length === 0 && <option value="">— Belum ada wallet —</option>}
              {wallets.map((w: any) => (
                <option key={w.id} value={w.id}>{w.name} ({w.type})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">Rp</span>
              <input
                type="text"
                required
                value={amountDisplay}
                onChange={(e) => setAmountDisplay(formatRupiah(e.target.value))}
                placeholder="50.000"
                className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Description</label>
            <input name="description" placeholder="e.g. Makan siang, Gaji, dll" className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all placeholder:text-zinc-600" />
          </div>

          <button
            type="submit"
            disabled={loading || wallets.length === 0}
            className="w-full h-12 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : 'Save Transaction'}
          </button>
        </form>
      )}
    </Modal>
  )
}
