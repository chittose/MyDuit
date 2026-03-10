'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { editTransaction } from '@/lib/actions'

interface EditTransactionModalProps {
  transaction: any
  wallets: any[]
  onClose: () => void
}

export default function EditTransactionModal({ transaction, wallets, onClose }: EditTransactionModalProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const result = await editTransaction(transaction.id, formData)

    if (result?.error) {
      alert('Error updating transaction: ' + result.error)
      setLoading(false)
      return
    }

    setLoading(false)
    onClose()
  }

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div 
        className="relative z-[10000] w-full max-w-md bg-[#111115] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        style={{ animation: 'modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <h2 className="text-xl font-semibold text-white">Edit Transaction</h2>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400">Type</label>
              <select name="type" defaultValue={transaction.type} className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-emerald-500/50">
                <option value="OUT">Expense (Out)</option>
                <option value="IN">Income (In)</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400">Wallet</label>
              <select name="wallet_id" defaultValue={transaction.wallet_id} className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-emerald-500/50" required>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Category</label>
            <input name="category" defaultValue={transaction.category} type="text" placeholder="e.g. Food, Salary, Transfer..." className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50" required />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-zinc-500">Rp</span>
              </div>
              <input name="amount" defaultValue={transaction.amount} type="number" step="0.01" className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500/50" required />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Notes (Optional)</label>
            <input name="description" defaultValue={transaction.description || ''} type="text" placeholder="Add some details..." className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50" />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full h-12 mt-6 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : 'Save Changes'}
          </button>
        </form>

        <style jsx>{`
          @keyframes modalIn {
            from { opacity: 0; transform: scale(0.95) translateY(10px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
        `}</style>
      </div>
    </div>,
    document.body
  )
}
