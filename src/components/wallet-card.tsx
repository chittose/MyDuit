'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Loader2 } from 'lucide-react'
import { createPortal } from 'react-dom'
import { deleteWallet } from '@/lib/actions'

import { fmtCurrency } from '@/lib/format-currency'

function getWalletIcon(type: string): string {
  switch (type) {
    case 'BANK': return '🏦'
    case 'EWALLET': return '📱'
    case 'CASH': return '💵'
    case 'INVESTMENT': return '📊'
    default: return '💰'
  }
}

interface WalletData {
  id: string
  name: string
  type: string
  balance: number
  color_hex: string
}

export default function WalletCard({ wallet, currency, usdToIdr }: { wallet: WalletData; currency: string; usdToIdr: number }) {
  const router = useRouter()
  const [showConfirm, setShowConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    const result = await deleteWallet(wallet.id)
    if (result && result.error) {
      console.error('Delete error', result.error)
      alert('Gagal menghapus wallet: ' + result.error)
    }
    setDeleting(false)
    setShowConfirm(false)
  }

  return (
    <>
      <div className="bg-[#111115] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-all group relative">
        <div className="flex items-center justify-between mb-6">
          <span className="text-3xl">{getWalletIcon(wallet.type)}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-zinc-500 bg-white/5 px-3 py-1 rounded-full">{wallet.type}</span>
            <button
              onClick={(e) => { e.stopPropagation(); setShowConfirm(true) }}
              className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all opacity-0 group-hover:opacity-100"
              title="Delete wallet"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-white mb-1">{wallet.name}</h3>
        <p className="text-3xl font-bold text-white mb-4 group-hover:text-emerald-50 transition-colors tabular-nums">
          {fmtCurrency(wallet.balance, currency, usdToIdr)}
        </p>
        <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: wallet.color_hex || '#3b82f6', opacity: 0.5 }}></div>
      </div>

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
              <h3 className="text-lg font-semibold text-white mb-2">Hapus Wallet?</h3>
              <p className="text-sm text-zinc-400">
                Yakin hapus <span className="font-semibold text-white">{wallet.name}</span>? Wallet dan semua transaksi terkait akan dihapus.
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

          <style jsx>{`
            @keyframes modalIn {
              from { opacity: 0; transform: scale(0.95) translateY(10px); }
              to { opacity: 1; transform: scale(1) translateY(0); }
            }
          `}</style>
        </div>,
        document.body
      )}
    </>
  )
}
