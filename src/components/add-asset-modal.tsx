'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createAsset } from '@/lib/actions'
import Modal from '@/components/modal'
import { Plus, Loader2, Search, ChevronDown, X } from 'lucide-react'

function formatRupiah(value: string): string {
  const num = value.replace(/\D/g, '')
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

interface CoinInfo {
  id: number
  symbol: string
  name: string
  price: number
  rank: number
  logo: string
}

// ─── Searchable Crypto Dropdown ────────────────────────────────
function CryptoSearchDropdown({
  onSelect,
  selected,
  onClear,
}: {
  onSelect: (coin: CoinInfo) => void
  selected: CoinInfo | null
  onClear: () => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [coins, setCoins] = useState<CoinInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Fetch coin list (cached)
  const loadCoins = useCallback(async () => {
    if (loaded) return
    setLoading(true)
    try {
      const res = await fetch('/api/crypto-list')
      const data = await res.json()
      setCoins(data.coins || [])
      setLoaded(true)
    } catch {
      setCoins([])
    }
    setLoading(false)
  }, [loaded])

  // Click outside to close
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = coins.filter((c) => {
    const q = search.toLowerCase()
    return c.symbol.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)
  }).slice(0, 50) // limit displayed results

  const handleOpen = () => {
    setOpen(true)
    loadCoins()
    setTimeout(() => inputRef.current?.focus(), 50)
  }

  if (selected) {
    return (
      <div className="flex items-center gap-3 px-4 h-11 rounded-xl bg-[#0a0a0d] border border-emerald-500/30">
        <img
          src={selected.logo}
          alt={selected.symbol}
          className="w-6 h-6 rounded-full"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
        />
        <span className="text-sm font-semibold text-white flex-1">
          {selected.symbol} <span className="text-zinc-500 font-normal">— {selected.name}</span>
        </span>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onClear() }}
          className="p-1 rounded-md text-zinc-500 hover:text-white hover:bg-white/10 transition-all"
        >
          <X size={14} />
        </button>
      </div>
    )
  }

  return (
    <div ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={handleOpen}
        className="w-full flex items-center gap-3 px-4 h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-left hover:border-white/20 transition-all"
      >
        <Search size={16} className="text-zinc-500" />
        <span className="text-sm text-zinc-500 flex-1">Search crypto (BTC, ETH, SOL...)</span>
        <ChevronDown size={16} className="text-zinc-500" />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 bg-[#111115] border border-white/10 rounded-xl shadow-2xl overflow-hidden"
          style={{ animation: 'fadeIn 0.15s ease-out' }}
        >
          {/* Search input */}
          <div className="p-3 border-b border-white/5">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Type to search..."
                className="w-full h-9 rounded-lg bg-[#0a0a0d] border border-white/10 text-white text-sm pl-9 pr-3 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 placeholder:text-zinc-600"
                autoComplete="off"
              />
            </div>
          </div>

          {/* Results */}
          <div className="max-h-[240px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-6 gap-2 text-zinc-500 text-sm">
                <Loader2 size={16} className="animate-spin" /> Loading coins...
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-500">
                {search ? `No results for "${search}"` : 'No coins available'}
              </div>
            ) : (
              filtered.map((coin) => (
                <button
                  key={coin.id}
                  type="button"
                  onClick={() => {
                    onSelect(coin)
                    setOpen(false)
                    setSearch('')
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 transition-colors text-left"
                >
                  <img
                    src={coin.logo}
                    alt={coin.symbol}
                    className="w-7 h-7 rounded-full shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${coin.symbol.toLowerCase()}.png`
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white">
                      {coin.symbol}
                      <span className="font-normal text-zinc-500 ml-2">{coin.name}</span>
                    </p>
                  </div>
                  <span className="text-xs text-zinc-600 tabular-nums shrink-0">#{coin.rank}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Modal ─────────────────────────────────────────────────
export default function AddAssetModal() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('CRYPTO')
  const [currency, setCurrency] = useState<'IDR' | 'USD'>('IDR')
  const [priceDisplay, setPriceDisplay] = useState('')
  const [usdToIdr, setUsdToIdr] = useState(16300)

  // Crypto search state
  const [selectedCoin, setSelectedCoin] = useState<CoinInfo | null>(null)
  // Manual ticker/name for non-crypto
  const [manualTicker, setManualTicker] = useState('')
  const [manualName, setManualName] = useState('')

  const isCrypto = category === 'CRYPTO'

  // Fetch the live USD→IDR rate on mount
  useEffect(() => {
    fetch('/api/exchange-rate')
      .then((r) => r.json())
      .then((d) => { if (d.rate) setUsdToIdr(d.rate) })
      .catch(() => {})
  }, [])

  const resetForm = () => {
    setSelectedCoin(null)
    setManualTicker('')
    setManualName('')
    setPriceDisplay('')
    setCurrency('IDR')
    setError('')
  }

  return (
    <Modal
      trigger={
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/20 active:scale-95">
          <Plus size={18} /> Add Asset
        </button>
      }
      title="📊 Add Investment Asset"
    >
      {(close) => (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            setLoading(true)
            const formData = new FormData(e.currentTarget)

            // Set ticker and name based on category
            if (isCrypto && selectedCoin) {
              formData.set('ticker', selectedCoin.symbol)
              formData.set('name', selectedCoin.name)
            } else if (!isCrypto) {
              formData.set('ticker', manualTicker.toUpperCase())
              formData.set('name', manualName)
            } else {
              setError('Please select a cryptocurrency')
              setLoading(false)
              return
            }

            // Parse price value
            let priceValue: number
            if (currency === 'IDR') {
              priceValue = parseFloat(priceDisplay.replace(/\./g, '')) || 0
            } else {
              const usdPrice = parseFloat(priceDisplay) || 0
              priceValue = Math.round(usdPrice * usdToIdr)
            }
            formData.set('avg_buy_price', String(priceValue))

            try {
              const result = await createAsset(formData)
              if (result.error) {
                setError(result.error)
              } else {
                resetForm()
                close()
                router.refresh()
              }
            } catch (err) {
              setError('Gagal menyimpan. Coba lagi.')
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
            <label className="text-sm font-medium text-zinc-300">Category</label>
            <select
              name="category"
              required
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setPriceDisplay('')
                setSelectedCoin(null)
                setManualTicker('')
                setManualName('')
              }}
              className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
            >
              <option value="CRYPTO">🪙 Crypto (BTC, ETH, SOL, TRX...)</option>
              <option value="STOCK_IDX">📈 Saham IDX (BBCA, GOTO...)</option>
              <option value="STOCK_US">🇺🇸 Saham US (AAPL, TSLA...)</option>
              <option value="GOLD_GLOBAL">🏆 Gold Global (troy oz)</option>
              <option value="GOLD_LOCAL">🥇 Gold Indonesia (gram)</option>
            </select>
          </div>

          {/* Crypto: Searchable dropdown */}
          {isCrypto ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-300">Token</label>
              <CryptoSearchDropdown
                selected={selectedCoin}
                onSelect={setSelectedCoin}
                onClear={() => setSelectedCoin(null)}
              />
              {/* Hidden inputs for form submission */}
              <input type="hidden" name="ticker" value={selectedCoin?.symbol || ''} />
              <input type="hidden" name="name" value={selectedCoin?.name || ''} />
            </div>
          ) : (
            /* Non-crypto: Manual ticker + name */
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Ticker / Symbol</label>
                <input
                  name="ticker"
                  required
                  value={manualTicker}
                  onChange={(e) => setManualTicker(e.target.value)}
                  placeholder={category === 'STOCK_IDX' ? 'BBCA' : 'GOLD'}
                  className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all placeholder:text-zinc-600"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Full Name</label>
                <input
                  name="name"
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Bank Central Asia"
                  className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all placeholder:text-zinc-600"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-zinc-300">
              Quantity
              <span className="text-xs text-zinc-500 ml-2">
                {isCrypto ? `(coin${selectedCoin ? `, e.g. 0.5 ${selectedCoin.symbol}` : ''})` :
                 category === 'STOCK_IDX' ? '(lot)' :
                 category === 'STOCK_US' ? '(shares)' :
                 category === 'GOLD_GLOBAL' ? '(troy oz)' : '(gram)'}
              </span>
            </label>
            <input
              name="units"
              type="number"
              step="any"
              required
              min="0"
              placeholder={isCrypto ? '0.5' : category.includes('STOCK') ? '10' : '25'}
              className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm px-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-zinc-300">Average Buy Price</label>
              {isCrypto && (
                <div className="flex bg-[#0a0a0d] rounded-lg border border-white/10 overflow-hidden">
                  <button type="button" onClick={() => { setCurrency('IDR'); setPriceDisplay('') }} className={`px-3 py-1 text-xs font-semibold transition-all ${currency === 'IDR' ? 'bg-emerald-500 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>IDR</button>
                  <button type="button" onClick={() => { setCurrency('USD'); setPriceDisplay('') }} className={`px-3 py-1 text-xs font-semibold transition-all ${currency === 'USD' ? 'bg-emerald-500 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>USD</button>
                </div>
              )}
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-zinc-500">
                {currency === 'IDR' ? 'Rp' : '$'}
              </span>
              <input
                type="text"
                required
                value={priceDisplay}
                onChange={(e) => {
                  if (currency === 'IDR') {
                    setPriceDisplay(formatRupiah(e.target.value))
                  } else {
                    setPriceDisplay(e.target.value.replace(/[^0-9.]/g, ''))
                  }
                }}
                placeholder={currency === 'IDR' ? '900.000.000' : '95000.50'}
                className="w-full h-11 rounded-xl bg-[#0a0a0d] border border-white/10 text-white text-sm pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all tabular-nums placeholder:text-zinc-600"
              />
            </div>
            {isCrypto && currency === 'USD' && priceDisplay && (
              <p className="text-xs text-zinc-500 mt-1">
                ≈ Rp {Math.round((parseFloat(priceDisplay) || 0) * usdToIdr).toLocaleString('id-ID')}
                <span className="text-zinc-600 ml-1">(1 USD = Rp {usdToIdr.toLocaleString('id-ID')})</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-xl bg-emerald-500 text-white font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 size={18} className="animate-spin" /> Adding...</> : 'Add Asset'}
          </button>
        </form>
      )}
    </Modal>
  )
}
