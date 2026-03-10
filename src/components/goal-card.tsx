'use client'

import { useState } from 'react'
import { Edit2, Trash2, Loader2 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { deleteGoal } from '@/lib/actions'
import EditGoalModal from './edit-goal-modal'

interface GoalCardProps {
  goal: Record<string, any>
  formattedCurrent: string
  formattedRemaining: string
}

export default function GoalCard({ goal, formattedCurrent, formattedRemaining }: GoalCardProps) {
  const [showEdit, setShowEdit] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    const result = await deleteGoal(goal.id)
    if (result && result.error) {
      alert('Failed to delete goal: ' + result.error)
    }
    setDeleting(false)
    setShowConfirm(false)
  }

  const current = parseFloat(goal.current_amount) || 0
  const target = parseFloat(goal.target_amount) || 1
  const pct = Math.min(Math.round((current / target) * 100), 100)
  const isComplete = pct >= 100
  const deadlineStr = goal.deadline
    ? new Date(goal.deadline).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Ongoing'

  return (
    <>
      <div className={`bg-[#111115] border rounded-2xl p-6 hover:border-white/10 transition-all group relative ${isComplete ? 'border-emerald-500/20' : 'border-white/5'}`}>
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-2xl">{goal.emoji || '🎯'}</div>
            <div>
              <h3 className="text-base font-semibold text-white">{goal.name}</h3>
              <p className="text-xs text-zinc-500 mt-0.5">Deadline: {deadlineStr}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={(e) => { e.stopPropagation(); setShowEdit(true) }}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
              title="Edit Goal"
            >
              <Edit2 size={16} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setShowConfirm(true) }}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete Goal"
            >
              <Trash2 size={16} />
            </button>
          </div>

          {isComplete && <div className="absolute top-6 right-6 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-lg uppercase tracking-wider group-hover:opacity-0 transition-opacity">Achieved</div>}
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-semibold">
            <span className="text-white">{formattedCurrent}</span>
            <span className="text-zinc-500">{pct}%</span>
          </div>
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${isComplete ? 'bg-emerald-400' : 'bg-[#3b82f6]'}`}
              style={{ width: `${pct}%` }}
            ></div>
          </div>
          {!isComplete && <p className="text-xs text-zinc-500 mt-2 text-right">Needs <span className="text-zinc-400 font-medium">{formattedRemaining}</span> more</p>}
        </div>
      </div>

      {showEdit && (
        <EditGoalModal 
          goal={goal}
          onClose={() => setShowEdit(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showConfirm && createPortal(
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
          <div
            className="relative z-[10000] w-full max-w-sm bg-[#111115] border border-white/10 rounded-2xl shadow-2xl p-6"
            style={{ animation: 'modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trash2 size={24} className="text-rose-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Hapus Target?</h3>
              <p className="text-sm text-zinc-400">
                Yakin mau hapus target tabungan <span className="font-semibold text-white">{goal.name}</span>?
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 h-11 rounded-xl bg-white/5 border border-white/10 text-zinc-300 font-semibold text-sm hover:bg-white/10 transition-all"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 h-11 rounded-xl bg-rose-500 text-white font-semibold text-sm hover:bg-rose-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {deleting ? <><Loader2 size={16} className="animate-spin" /> Deleting...</> : 'Hapus'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
