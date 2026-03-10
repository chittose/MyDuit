/**
 * prices.ts – CoinMarketCap API (primary) + Binance fallback
 *
 * Fetches live crypto prices in USD.
 * Fetches USD→IDR rate from exchangerate-api (free, no key needed).
 *
 * Requires env: CMC_API_KEY (get free at https://pro.coinmarketcap.com)
 */

const CMC_API_KEY = process.env.CMC_API_KEY || ''
const CMC_BASE = 'https://pro-api.coinmarketcap.com'

// ─── Live prices in USD ──────────────────────────────────────────
export async function fetchLivePrices(tickers: string[]): Promise<Record<string, number>> {
  const prices: Record<string, number> = {}
  if (tickers.length === 0) return prices

  const uniqueTickers = [...new Set(tickers.map((t) => t.toUpperCase()))]

  // ── Primary: CoinMarketCap ──
  if (CMC_API_KEY) {
    try {
      const symbols = uniqueTickers.join(',')
      const res = await fetch(
        `${CMC_BASE}/v2/cryptocurrency/quotes/latest?symbol=${symbols}&convert=USD`,
        {
          headers: { 'X-CMC_PRO_API_KEY': CMC_API_KEY, Accept: 'application/json' },
          next: { revalidate: 60 },
        }
      )
      if (res.ok) {
        const json = await res.json()
        const data = json.data // { BTC: [{ quote: { USD: { price: ... }}} ], ... }
        for (const ticker of uniqueTickers) {
          const entries = data[ticker]
          if (entries && entries.length > 0) {
            const priceUsd = entries[0]?.quote?.USD?.price
            if (priceUsd) prices[ticker] = priceUsd
          }
        }
      } else {
        console.error('CMC API error:', res.status, await res.text().catch(() => ''))
      }
    } catch (e) {
      console.error('CMC fetch failed:', e)
    }
  }

  // ── Fallback: Binance for any tickers not resolved by CMC ──
  const missing = uniqueTickers.filter((t) => !prices[t])
  if (missing.length > 0) {
    try {
      const res = await fetch('https://api.binance.com/api/v3/ticker/price', {
        next: { revalidate: 30 },
      })
      if (res.ok) {
        const data: { symbol: string; price: string }[] = await res.json()
        for (const t of missing) {
          const match = data.find((d) => d.symbol === `${t}USDT`)
          if (match) prices[t] = parseFloat(match.price)
        }
      }
    } catch (e) {
      console.error('Binance fallback failed:', e)
    }
  }

  // ── Last resort: CoinGecko (free, no key) ──
  const stillMissing = uniqueTickers.filter((t) => !prices[t])
  if (stillMissing.length > 0) {
    const geckoMap: Record<string, string> = {
      BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', TRX: 'tron',
      BNB: 'binancecoin', XRP: 'ripple', DOGE: 'dogecoin', ADA: 'cardano',
      AVAX: 'avalanche-2', DOT: 'polkadot', MATIC: 'matic-network',
      LINK: 'chainlink', SHIB: 'shiba-inu', PEPE: 'pepe', ARB: 'arbitrum',
      SUI: 'sui', OP: 'optimism', APT: 'aptos', SEI: 'sei-network',
      INJ: 'injective-protocol', NEAR: 'near', ATOM: 'cosmos',
    }
    const geckoIds = stillMissing
      .filter((s) => geckoMap[s])
      .map((s) => geckoMap[s])
    if (geckoIds.length > 0) {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${geckoIds.join(',')}&vs_currencies=usd`,
          { next: { revalidate: 120 } }
        )
        if (res.ok) {
          const data = await res.json()
          for (const s of stillMissing) {
            const geckoId = geckoMap[s]
            if (geckoId && data[geckoId]?.usd) {
              prices[s] = data[geckoId].usd
            }
          }
        }
      } catch {}
    }
  }

  return prices
}

// ─── USD → IDR exchange rate ──────────────────────────────────────
let cachedRate = 0
let rateLastFetch = 0

export async function getUsdToIdr(): Promise<number> {
  const now = Date.now()
  // Cache for 30 minutes
  if (now - rateLastFetch < 1800000 && cachedRate > 0) return cachedRate

  // Try exchangerate-api (free, no key, accurate official rate)
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      next: { revalidate: 1800 },
    })
    if (res.ok) {
      const data = await res.json()
      if (data.rates?.IDR) {
        cachedRate = data.rates.IDR
        rateLastFetch = now
        return cachedRate
      }
    }
  } catch {}

  // Fallback: Binance USDTIDR (not perfect but reasonable)
  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=USDTBIDR', {
      next: { revalidate: 300 },
    })
    if (res.ok) {
      const data = await res.json()
      cachedRate = parseFloat(data.price) || 16300
      rateLastFetch = now
    }
  } catch {}

  // Ultimate fallback
  if (cachedRate === 0) cachedRate = 16300
  return cachedRate
}

// ─── Crypto icon URL ──────────────────────────────────────────────
export function getCryptoIcon(ticker: string): string {
  const t = ticker.toLowerCase()
  return `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${t}.png`
}
