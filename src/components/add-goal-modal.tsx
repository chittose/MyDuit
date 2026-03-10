'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createGoal } from '@/lib/actions'
import Modal from '@/components/modal'
import { Plus, Loader2 } from 'lucide-react'

const emojis = ['🎯', '💻', '✈️', '🏠', '🚗', '📚', '🛡️', '💍', '🎓', '🎮', '📱', '⌚']

function formatRupiah(value: string): string {
  const num = value.replace(/\D/g, '')
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export default function AddGoalModal() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [targetDisplay, setTargetDisplay] = useState('')
  const [currentDisplay, setCurrentDisplay] = useState('0')

  return (
    <Modal
      trigger={
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/20 active:scale-95">
          <Plus size={18} /> Add Goal
        </button>
      }
      title="🎯 Create Financial Goal"
    >
      {(close) => (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            setLoading(true)
            const formData = new FormData(e.currentTarget)
            formData.set('target_amount', targetDisplay.replace(/\./g, ''))
            formData.set('current_amount', currentDisplay.replace(/\./g, ''))
            try {
              const result = await createGoal(formData)
              if (result.error) {
                setError(result.error)
              } else {
                close()
                router.refresh()
              }
            } catch (err) {
              setError('Gagal membuat goal. Pastikan schema terbaru sudah dijalankan di Supabase.')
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
            <label className="text-sm font-medium text-zinc-300">Choose Icon</label>
            <div className="flex gap-2 flex-wrap">
              {emojis.map((em) => (
                <label key={em} className="cursor-pointer">
                  <input type="radio" name="emoji" value={em} defaultChecked={em === '🎯'} className="sr-only peer" />
                  <div className="w-11 h-11 rounded-xl bg-white/5 border-2 border-transparent peer-checked:border-emerald-500 peer-checked:bg-emerald-500/10 peer-checked:scale-110 flex items-center justify-center text-xl transition-all duration-200 hover:bg-white/10 hover:scale-105">
                    {em}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Goal Name</label>
            <input name="name" required placeholder="e.g. Beli MacBook Pro, Liburan ke Jepang" className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all placeholder:text-zinc-600" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Target Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">Rp</span>
                <input
                  type="text"
                  required
                  value={targetDisplay}
                  onChange={(e) => setTargetDisplay(formatRupiah(e.target.value))}
                  placeholder="25.000.000"
                  className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Current Saved</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">Rp</span>
                <input
                  type="text"
                  value={currentDisplay}
                  onChange={(e) => setCurrentDisplay(formatRupiah(e.target.value))}
                  className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">Deadline <span className="text-xs text-zinc-600">(optional)</span></label>
            <input name="deadline" type="date" className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 size={18} className="animate-spin" /> Creating...</> : 'Create Goal 🎉'}
          </button>
        </form>
      )}
    </Modal>
  )
}
