'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { X, Loader2 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { editGoal } from '@/lib/actions'

interface EditGoalModalProps {
  goal: any
  onClose: () => void
}

const EMOJIS = ['🎯', '🚗', '💻', '✈️', '🏠', '💍', '🎓', '🏥', '🎮', '📱', '🛍️', '💰']

export default function EditGoalModal({ goal, onClose }: EditGoalModalProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [selectedEmoji, setSelectedEmoji] = useState(goal.emoji || '🎯')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.set('emoji', selectedEmoji)

    const result = await editGoal(goal.id, formData)

    if (result?.error) {
      alert('Error updating goal: ' + result.error)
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
          <h2 className="text-xl font-semibold text-white">Edit Goal</h2>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-left">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Choose Icon</label>
            <div className="flex flex-wrap gap-2">
              {EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setSelectedEmoji(emoji)}
                  className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                    selectedEmoji === emoji ? 'bg-emerald-500/20 shadow-inner' : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Goal Name</label>
            <input name="name" defaultValue={goal.name} type="text" placeholder="e.g. Dana Darurat, Macbook..." className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50" required />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Target Amount</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-zinc-500">Rp</span>
              </div>
              <input name="target_amount" defaultValue={goal.target_amount} type="number" className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500/50" required />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Current Amount / Nabung Sekarang</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-zinc-500">Rp</span>
              </div>
              <input name="current_amount" defaultValue={goal.current_amount || 0} type="number" className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 text-white focus:outline-none focus:border-emerald-500/50" required />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Deadline (Optional)</label>
            <input 
              name="deadline" 
              type="date" 
              defaultValue={goal.deadline ? new Date(goal.deadline).toISOString().split('T')[0] : ''}
              className="w-full h-12 bg-white/5 border border-white/10 rounded-xl px-4 text-white focus:outline-none focus:border-emerald-500/50" 
            />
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
