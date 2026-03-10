import { NextResponse } from 'next/server'

const CMC_API_KEY = process.env.CMC_API_KEY || ''

export const revalidate = 60 // 1 minute cache

export async function GET() {
  const tickers: { symbol: string; name: string; price: number; change24h: number; type: string }[] = []

  // ── Crypto from CMC ──
  if (CMC_API_KEY) {
    try {
      const res = await fetch(
        `https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=20&sort=market_cap&convert=USD`,
        {
          headers: { 'X-CMC_PRO_API_KEY': CMC_API_KEY, Accept: 'application/json' },
          next: { revalidate: 60 },
        }
      )
      if (res.ok) {
        const json = await res.json()
        for (const c of json.data || []) {
          tickers.push({
            symbol: c.symbol,
            name: c.name,
            price: c.quote?.USD?.price || 0,
            change24h: c.quote?.USD?.percent_change_24h || 0,
            type: 'crypto',
          })
        }
      }
    } catch (e) {
      console.error('CMC ticker fetch failed:', e)
    }
  }

  // ── USD/IDR rate ──
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', { next: { revalidate: 1800 } })
    if (res.ok) {
      const data = await res.json()
      if (data.rates?.IDR) {
        tickers.push({
          symbol: 'USD/IDR',
          name: 'US Dollar / Rupiah',
          price: data.rates.IDR,
          change24h: 0,
          type: 'forex',
        })
      }
    }
  } catch {}

  // ── Gold (via free metals API) ──
  try {
    const res = await fetch('https://api.metalpriceapi.com/v1/latest?api_key=demo&base=USD&currencies=XAU', { next: { revalidate: 300 } })
    if (res.ok) {
      const data = await res.json()
      if (data.rates?.USDXAU) {
        // XAU rate is inverted (USD per oz = 1/rate)
        const goldPrice = 1 / data.rates.USDXAU
        tickers.push({
          symbol: 'GOLD',
          name: 'Gold (troy oz)',
          price: goldPrice,
          change24h: 0,
          type: 'commodity',
        })
      }
    }
  } catch {
    // Fallback: hardcoded reasonable gold price if API fails
    tickers.push({
      symbol: 'GOLD',
      name: 'Gold (troy oz)',
      price: 2900,
      change24h: 0,
      type: 'commodity',
    })
  }

  return NextResponse.json({ tickers })
}
