'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { updateAsset, deleteAsset } from '@/lib/actions'
import CryptoIcon from '@/components/crypto-icon'
import { Pencil, Trash2, X, Loader2, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react'
import { createPortal } from 'react-dom'

function formatCurrency(n: number, currency: string = 'IDR') {
  if (currency === 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n)
  }
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
}

function formatRupiah(value: string): string {
  const num = value.replace(/\D/g, '')
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function getCategoryBadge(cat: string) {
  switch (cat) {
    case 'CRYPTO': return { bg: 'bg-indigo-500/10', text: 'text-indigo-400', label: 'Crypto' }
    case 'STOCK_IDX': return { bg: 'bg-blue-500/10', text: 'text-blue-400', label: 'IDX' }
    case 'STOCK_US': return { bg: 'bg-cyan-500/10', text: 'text-cyan-400', label: 'US' }
    case 'GOLD_GLOBAL': return { bg: 'bg-amber-500/10', text: 'text-amber-400', label: 'Gold' }
    case 'GOLD_LOCAL': return { bg: 'bg-yellow-500/10', text: 'text-yellow-400', label: 'Emas' }
    default: return { bg: 'bg-zinc-500/10', text: 'text-zinc-400', label: cat }
  }
}

interface AssetRow {
  id: string
  category: string
  ticker: string
  name: string | null
  units: number
  unit_label: string
  avg_buy_price: number
}

// ─── EDIT MODAL ─────────────────────────────────────────────────
function EditAssetModal({
  asset,
  usdToIdr,
  onClose,
  onSaved,
}: {
  asset: AssetRow & { avgBuy: number }
  usdToIdr: number
  onClose: () => void
  onSaved: () => void
}) {
  const isCrypto = asset.category === 'CRYPTO'
  const unitLabel = isCrypto ? asset.ticker : asset.unit_label
  const [units, setUnits] = useState(String(asset.units))
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR')
  const [priceDisplay, setPriceDisplay] = useState(() => {
    // Initialize with the current avg buy price in IDR formatted
    const v = Math.round(asset.avgBuy)
    return v > 0 ? formatRupiah(String(v)) : ''
  })
  const [saving, setSaving] = useState(false)

  // Prevent body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const handleSave = async () => {
    setSaving(true)
    // Parse units — absolute value, no negatives
    const parsedUnits = Math.abs(parseFloat(units) || 0)

    // Parse price
    let priceIdr: number
    if (currency === 'IDR') {
      priceIdr = parseFloat(priceDisplay.replace(/\./g, '')) || 0
    } else {
      // USD → convert to IDR
      const usdPrice = parseFloat(priceDisplay) || 0
      priceIdr = Math.round(usdPrice * usdToIdr)
    }

    await updateAsset(asset.id, {
      units: parsedUnits,
      avg_buy_price: priceIdr,
    })
    setSaving(false)
    onSaved()
  }

  const modal = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        style={{ animation: 'fadeIn 0.2s ease-out' }}
        onClick={onClose}
      />
      <div
        className="relative z-[10000] w-full max-w-md bg-[#111115] border border-white/10 rounded-2xl shadow-2xl"
        style={{ animation: 'modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            {isCrypto ? (
              <CryptoIcon ticker={asset.ticker} size={32} />
            ) : (
              <div className={`w-8 h-8 rounded-full ${getCategoryBadge(asset.category).bg} flex items-center justify-center text-xs font-bold ${getCategoryBadge(asset.category).text}`}>
                {asset.ticker.slice(0, 3)}
              </div>
            )}
            <div>
              <h2 className="text-base font-semibold text-white">Edit {asset.ticker}</h2>
              <p className="text-xs text-zinc-500">{asset.name || asset.ticker}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/10 transition-all">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Holdings / Quantity */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Holdings <span className="text-xs text-zinc-500 ml-1">({unitLabel})</span>
            </label>
            <input
              type="number"
              step="any"
              min="0"
              value={units}
              onChange={(e) => {
                // Only allow positive values
                const val = e.target.value
                if (val === '' || parseFloat(val) >= 0) {
                  setUnits(val)
                }
              }}
              onBlur={() => {
                // Enforce absolute on blur
                const n = parseFloat(units)
                if (!isNaN(n) && n < 0) setUnits(String(Math.abs(n)))
              }}
              className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
              placeholder={`e.g. 0.5 ${unitLabel}`}
            />
          </div>

          {/* Average Buy Price */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-zinc-300">Average Buy Price</label>
              {isCrypto && (
                <div className="flex bg-[#0a0a0d] rounded-lg border border-white/10 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      if (currency === 'USD') {
                        // Convert current USD display back to IDR
                        const usdVal = parseFloat(priceDisplay) || 0
                        const idrVal = Math.round(usdVal * usdToIdr)
                        setCurrency('IDR')
                        setPriceDisplay(idrVal > 0 ? formatRupiah(String(idrVal)) : '')
                      }
                    }}
                    className={`px-3 py-1 text-xs font-semibold transition-all ${currency === 'IDR' ? 'bg-emerald-500 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >IDR</button>
                  <button
                    type="button"
                    onClick={() => {
                      if (currency === 'IDR') {
                        // Convert current IDR display to USD
                        const idrVal = parseFloat(priceDisplay.replace(/\./g, '')) || 0
                        const usdVal = idrVal / usdToIdr
                        setCurrency('USD')
                        setPriceDisplay(usdVal > 0 ? usdVal.toFixed(2) : '')
                      }
                    }}
                    className={`px-3 py-1 text-xs font-semibold transition-all ${currency === 'USD' ? 'bg-emerald-500 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >USD</button>
                </div>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
                {currency === 'IDR' ? 'Rp' : '$'}
              </span>
              <input
                type="text"
                value={priceDisplay}
                onChange={(e) => {
                  if (currency === 'IDR') {
                    setPriceDisplay(formatRupiah(e.target.value))
                  } else {
                    setPriceDisplay(e.target.value.replace(/[^0-9.]/g, ''))
                  }
                }}
                placeholder={currency === 'IDR' ? '1.500.000.000' : '95000.50'}
                className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
              />
            </div>
            {/* USD→IDR preview */}
            {isCrypto && currency === 'USD' && priceDisplay && (
              <p className="text-xs text-zinc-500">
                ≈ Rp {Math.round((parseFloat(priceDisplay) || 0) * usdToIdr).toLocaleString('id-ID')}
                <span className="text-zinc-600 ml-1">(1 USD = Rp {usdToIdr.toLocaleString('id-ID')})</span>
              </p>
            )}
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-12 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {saving ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : 'Save Changes'}
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  )

  return createPortal(modal, document.body)
}

// ─── DELETE CONFIRM MODAL ───────────────────────────────────────
function DeleteConfirmModal({
  asset,
  onClose,
  onDeleted,
}: {
  asset: AssetRow
  onClose: () => void
  onDeleted: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const handleDelete = async () => {
    setDeleting(true)
    await deleteAsset(asset.id)
    setDeleting(false)
    onDeleted()
  }

  const modal = (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className="relative z-[10000] w-full max-w-sm bg-[#111115] border border-white/10 rounded-2xl shadow-2xl p-6"
        style={{ animation: 'modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trash2 size={24} className="text-rose-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Hapus {asset.ticker}?</h3>
          <p className="text-sm text-zinc-400">
            Yakin mau hapus <span className="font-semibold text-white">{asset.ticker}</span> ({asset.name || '-'}) dari portfolio? Aksi ini tidak bisa di-undo.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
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
    </div>
  )

  return createPortal(modal, document.body)
}


// ─── MAIN PORTFOLIO CLIENT ──────────────────────────────────────
export default function PortfolioClient({
  assets,
  livePrices,
  usdToIdr,
  currency = 'IDR',
}: {
  assets: AssetRow[]
  livePrices: Record<string, number>
  usdToIdr: number
  currency?: string
}) {
  const router = useRouter()
  const [editAsset, setEditAsset] = useState<(AssetRow & { avgBuy: number }) | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<AssetRow | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fmt = (n: number) => {
    if (currency === 'USD') {
      const usdAmount = n / usdToIdr
      return formatCurrency(usdAmount, 'USD')
    }
    return formatCurrency(n)
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    router.refresh()
    setTimeout(() => setRefreshing(false), 2000)
  }

  // Calculate portfolio totals
  let totalCurrentValue = 0
  let totalCostBasis = 0

  const enriched = assets.map((a) => {
    const units = Math.abs(parseFloat(String(a.units)) || 0)
    const avgBuy = Math.abs(parseFloat(String(a.avg_buy_price)) || 0)
    const costBasis = units * avgBuy

    // Get live price in IDR
    let currentPriceIdr = avgBuy // fallback to avg buy if no live price
    if (a.category === 'CRYPTO') {
      const liveUsd = livePrices[a.ticker.toUpperCase()]
      if (liveUsd) {
        currentPriceIdr = liveUsd * usdToIdr
      }
    }
    // For stocks and gold, we don't have live prices yet — use avg_buy
    const currentValue = units * currentPriceIdr
    const pnl = currentValue - costBasis
    const pnlPct = costBasis > 0 ? ((pnl / costBasis) * 100) : 0

    totalCurrentValue += currentValue
    totalCostBasis += costBasis

    return { ...a, units, avgBuy, costBasis, currentPriceIdr, currentValue, pnl, pnlPct }
  })

  const totalPnl = totalCurrentValue - totalCostBasis
  const totalPnlPct = totalCostBasis > 0 ? ((totalPnl / totalCostBasis) * 100) : 0

  return (
    <div className="space-y-8">
      {/* Edit Modal */}
      {editAsset && (
        <EditAssetModal
          asset={editAsset}
          usdToIdr={usdToIdr}
          onClose={() => setEditAsset(null)}
          onSaved={() => { setEditAsset(null); router.refresh() }}
        />
      )}

      {/* Delete Confirm Modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          asset={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => { setDeleteTarget(null); router.refresh() }}
        />
      )}

      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-zinc-400 text-sm font-medium hover:bg-white/10 hover:text-white transition-all disabled:opacity-50"
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh Prices'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="bg-gradient-to-br from-[#111115] to-[#0d0d10] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/4"></div>
          <p className="text-sm font-medium text-zinc-400 mb-2 relative z-10">Current Value</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white relative z-10 truncate">{fmt(totalCurrentValue)}</h2>
          <div className={`flex items-center gap-1 mt-2 relative z-10 ${totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {totalPnl >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span className="text-sm font-semibold">{totalPnl >= 0 ? '+' : ''}{fmt(totalPnl)} ({totalPnlPct.toFixed(2)}%)</span>
          </div>
        </div>
        <div className="bg-[#111115] border border-white/5 rounded-2xl p-6">
          <p className="text-sm font-medium text-zinc-400 mb-2">Cost Basis</p>
          <h2 className="text-3xl font-extrabold text-white">{fmt(totalCostBasis)}</h2>
          <p className="text-sm text-zinc-500 mt-2">{assets.length} asset(s)</p>
        </div>
        <div className="bg-[#111115] border border-white/5 rounded-2xl p-6">
          <p className="text-sm font-medium text-zinc-400 mb-2">Exchange Rate</p>
          <h2 className="text-2xl font-extrabold text-white">1 USD = {formatCurrency(usdToIdr)}</h2>
          <p className="text-sm text-zinc-500 mt-2">Live Exchange Rate</p>
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-[#111115] border border-white/5 rounded-2xl overflow-hidden">
        <div className="hidden lg:block px-6 py-4 border-b border-white/5">
          <div className="grid grid-cols-12 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            <div className="col-span-3">Asset</div>
            <div className="col-span-2">Holdings</div>
            <div className="col-span-2">Avg Buy</div>
            <div className="col-span-2">Live Price</div>
            <div className="col-span-2">P/L</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
        </div>
        <div className="divide-y divide-white/5">
          {enriched.map((a) => {
            const badge = getCategoryBadge(a.category)
            const unitLabel = a.category === 'CRYPTO' ? a.ticker : a.unit_label

            return (
              <div key={a.id} className="px-4 sm:px-6 py-4 flex flex-wrap items-center gap-3 lg:grid lg:grid-cols-12 hover:bg-white/[0.02] transition-all duration-200 group">
                {/* Asset info + icon */}
                <div className="lg:col-span-3 flex items-center gap-3 flex-1 min-w-0">
                  {a.category === 'CRYPTO' ? (
                    <CryptoIcon ticker={a.ticker} size={40} />
                  ) : (
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${badge.bg} flex items-center justify-center text-xs font-bold ${badge.text}`}>
                      {a.ticker.slice(0, 4)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white">{a.ticker}</p>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${badge.bg} ${badge.text}`}>{badge.label}</span>
                    </div>
                    <p className="text-xs text-zinc-500">{a.name || '-'}</p>
                  </div>
                </div>

                {/* Holdings */}
                <div className="lg:col-span-2 hidden lg:block">
                  <p className="text-sm text-zinc-300 font-medium tabular-nums">{a.units} {unitLabel}</p>
                </div>

                {/* Avg Buy */}
                <div className="lg:col-span-2 hidden lg:block">
                  <p className="text-sm text-zinc-400 tabular-nums">{fmt(a.avgBuy)}</p>
                </div>

                {/* Live Price */}
                <div className="lg:col-span-2 hidden lg:block">
                  <p className="text-sm text-white font-medium tabular-nums">{fmt(a.currentPriceIdr)}</p>
                  {a.category === 'CRYPTO' && livePrices[a.ticker.toUpperCase()] && (
                    <p className="text-[10px] text-zinc-500">${livePrices[a.ticker.toUpperCase()]?.toLocaleString('en-US', { maximumFractionDigits: 2 })}</p>
                  )}
                </div>

                {/* P/L */}
                <div className="lg:col-span-2 text-right lg:text-left">
                  <div className={`flex items-center gap-1 ${a.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {a.pnl > 0 ? <TrendingUp size={12} /> : a.pnl < 0 ? <TrendingDown size={12} /> : <Minus size={12} />}
                    <span className="text-sm font-semibold tabular-nums">{a.pnl >= 0 ? '+' : ''}{fmt(a.pnl)}</span>
                  </div>
                  <p className={`text-[10px] font-medium ${a.pnlPct >= 0 ? 'text-emerald-500/60' : 'text-rose-500/60'}`}>{a.pnlPct >= 0 ? '+' : ''}{a.pnlPct.toFixed(2)}%</p>
                </div>

                {/* Actions */}
                <div className="lg:col-span-1 flex items-center justify-end gap-1">
                  <button
                    onClick={() => setEditAsset(a)}
                    className="p-1.5 rounded-lg text-zinc-600 hover:text-white hover:bg-white/5 transition-all lg:opacity-0 lg:group-hover:opacity-100"
                    title="Edit"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(a)}
                    className="p-1.5 rounded-lg text-zinc-600 hover:text-rose-400 hover:bg-rose-500/10 transition-all lg:opacity-0 lg:group-hover:opacity-100"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
