'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface TickerItem {
  symbol: string
  name: string
  price: number
  change24h: number
  type: string
}

function formatPrice(price: number, currency: string, type: string): string {
  if (type === 'forex') {
    return currency === 'USD'
      ? `Rp ${price.toLocaleString('id-ID', { maximumFractionDigits: 0 })}`
      : `Rp ${price.toLocaleString('id-ID', { maximumFractionDigits: 0 })}`
  }
  if (currency === 'USD') {
    return `$${price.toLocaleString('en-US', { maximumFractionDigits: price < 1 ? 6 : 2 })}`
  }
  return `$${price.toLocaleString('en-US', { maximumFractionDigits: price < 1 ? 6 : 2 })}`
}

export default function PriceTicker({ currency = 'IDR' }: { currency?: string }) {
  const [tickers, setTickers] = useState<TickerItem[]>([])

  useEffect(() => {
    const fetchTickers = async () => {
      try {
        const res = await fetch('/api/price-ticker')
        const data = await res.json()
        setTickers(data.tickers || [])
      } catch {}
    }
    fetchTickers()
    const interval = setInterval(fetchTickers, 60000) // refresh every minute
    return () => clearInterval(interval)
  }, [])

  if (tickers.length === 0) return null

  // Double the tickers for seamless loop
  const items = [...tickers, ...tickers]

  return (
    <div className="w-full overflow-hidden bg-[#0a0a0d]/80 backdrop-blur-sm border-b border-white/5">
      <div className="price-ticker-scroll flex items-center gap-6 py-2 px-4 whitespace-nowrap">
        {items.map((t, i) => (
          <div key={`${t.symbol}-${i}`} className="flex items-center gap-2 shrink-0">
            {t.type === 'crypto' && (
              <img
                src={`https://s2.coinmarketcap.com/static/img/coins/32x32/${getCmcId(t.symbol)}.png`}
                alt={t.symbol}
                className="w-4 h-4 rounded-full"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            )}
            {t.type === 'forex' && <span className="text-xs">💱</span>}
            {t.type === 'commodity' && <span className="text-xs">🥇</span>}
            <span className="text-xs font-semibold text-zinc-300">{t.symbol}</span>
            <span className="text-xs text-white font-medium tabular-nums">
              {formatPrice(t.price, currency, t.type)}
            </span>
            {t.change24h !== 0 && (
              <span className={`flex items-center gap-0.5 text-[10px] font-semibold tabular-nums ${t.change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {t.change24h >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                {t.change24h >= 0 ? '+' : ''}{t.change24h.toFixed(2)}%
              </span>
            )}
          </div>
        ))}
      </div>

      <style jsx>{`
        .price-ticker-scroll {
          animation: scroll-left 40s linear infinite;
          width: max-content;
        }
        .price-ticker-scroll:hover {
          animation-play-state: paused;
        }
        @keyframes scroll-left {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}

// Map common tickers to CMC IDs for logo
function getCmcId(symbol: string): number {
  const map: Record<string, number> = {
    BTC: 1, ETH: 1027, USDT: 825, BNB: 1839, SOL: 5426,
    XRP: 52, USDC: 3408, ADA: 2010, DOGE: 74, TRX: 1958,
    AVAX: 5805, DOT: 6636, LINK: 1975, MATIC: 3890, SHIB: 5994,
    TON: 11419, UNI: 7083, BCH: 1831, LTC: 2, NEAR: 6535,
  }
  return map[symbol] || 1
}
