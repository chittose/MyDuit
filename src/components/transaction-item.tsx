'use client'

import { useState } from 'react'
import { ArrowUpRight, ArrowDownRight, Edit2, Trash2, Loader2 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { deleteTransaction } from '@/lib/actions'
import EditTransactionModal from './edit-transaction-modal'

interface TransactionItemProps {
  transaction: Record<string, any>
  wallets: Record<string, any>[]
  formattedAmount: string
}

export default function TransactionItem({ transaction, wallets, formattedAmount }: TransactionItemProps) {
  const [showEdit, setShowEdit] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    const result = await deleteTransaction(transaction.id)
    if (result && result.error) {
      alert('Failed to delete transaction: ' + result.error)
    }
    setDeleting(false)
    setShowConfirm(false)
  }

  const dateStr = transaction.created_at ? new Date(transaction.created_at).toLocaleDateString() : 'Unknown Date'

  return (
    <>
      <div className="px-6 py-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${transaction.type === 'IN' ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
            {transaction.type === 'IN' ? <ArrowUpRight size={20} className="text-emerald-400" /> : <ArrowDownRight size={20} className="text-rose-400" />}
          </div>
          <div>
            <p className="text-base font-semibold text-white">{transaction.description || transaction.category}</p>
            <p className="text-xs text-zinc-500">{dateStr} • {transaction.category} • Wallet: <span className="text-zinc-400">{transaction.wallets?.name || '-'}</span></p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <p className={`text-base font-bold tabular-nums ${transaction.type === 'IN' ? 'text-emerald-400' : 'text-rose-400'}`}>
            {transaction.type === 'IN' ? '+' : '-'}{formattedAmount}
          </p>
          
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              onClick={() => setShowEdit(true)} 
              className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
              title="Edit Transaction"
            >
              <Edit2 size={16} />
            </button>
            <button 
              onClick={() => setShowConfirm(true)} 
              className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete Transaction"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      </div>

      {showEdit && (
        <EditTransactionModal 
          transaction={transaction}
          wallets={wallets}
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
              <h3 className="text-lg font-semibold text-white mb-2">Hapus Transaksi?</h3>
              <p className="text-sm text-zinc-400">
                Yakin mau hapus transaksi <span className="font-semibold text-white">{transaction.description || transaction.category}</span> senilai <span className="font-semibold text-white">{formattedAmount}</span>? Saldo otomatis tidak akan kembali aslinya.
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
