'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createWallet } from '@/lib/actions'
import Modal from '@/components/modal'
import { Plus, Loader2 } from 'lucide-react'

const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#f97316']

function formatRupiah(value: string): string {
  const num = value.replace(/\D/g, '')
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export default function AddWalletModal() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [balanceDisplay, setBalanceDisplay] = useState('0')

  return (
    <Modal
      trigger={
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/20 active:scale-95">
          <Plus size={18} /> Add Wallet
        </button>
      }
      title="💰 Add New Wallet"
    >
      {(close) => (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            setLoading(true)
            const formData = new FormData(e.currentTarget)
            // Convert formatted balance back to number
            const rawBalance = balanceDisplay.replace(/\./g, '')
            formData.set('balance', rawBalance)
            try {
              const result = await createWallet(formData)
              if (result.error) {
                setError(result.error)
              } else {
                close()
                router.refresh()
              }
            } catch (err) {
              setError('Gagal menyimpan. Pastikan schema sudah dijalankan di Supabase.')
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

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Wallet Name</label>
            <input name="name" required placeholder="e.g. Bank BCA, GoPay, Cash" className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/30 transition-all placeholder:text-zinc-600" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Type</label>
            <select name="type" required className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all">
              <option value="BANK">🏦 Bank Account</option>
              <option value="EWALLET">📱 E-Wallet</option>
              <option value="CASH">💵 Cash</option>
              <option value="INVESTMENT">📊 Investment Account</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Initial Balance</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">Rp</span>
              <input
                type="text"
                value={balanceDisplay}
                onChange={(e) => setBalanceDisplay(formatRupiah(e.target.value))}
                className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Color</label>
            <div className="flex gap-2 flex-wrap">
              {colors.map((c) => (
                <label key={c} className="cursor-pointer">
                  <input type="radio" name="color_hex" value={c} defaultChecked={c === '#3b82f6'} className="sr-only peer" />
                  <div className="w-9 h-9 rounded-xl border-2 border-transparent peer-checked:border-white peer-checked:scale-110 transition-all duration-200 hover:scale-105" style={{ backgroundColor: c }} />
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 mt-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 size={18} className="animate-spin" /> Creating...</> : 'Create Wallet'}
          </button>
        </form>
      )}
    </Modal>
  )
}
