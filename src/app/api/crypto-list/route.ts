import { NextResponse } from 'next/server'

const CMC_API_KEY = process.env.CMC_API_KEY || ''

export const revalidate = 3600 // cache 1 hour

export async function GET() {
  if (!CMC_API_KEY) {
    return NextResponse.json({ coins: [] })
  }

  try {
    // Fetch top 250 coins by market cap from CMC
    const res = await fetch(
      `https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=250&sort=market_cap&convert=USD`,
      {
        headers: {
          'X-CMC_PRO_API_KEY': CMC_API_KEY,
          Accept: 'application/json',
        },
        next: { revalidate: 3600 },
      }
    )

    if (!res.ok) {
      console.error('CMC listings error:', res.status)
      return NextResponse.json({ coins: [] })
    }

    const json = await res.json()
    const coins = (json.data || []).map((c: { id: number; symbol: string; name: string; quote: { USD: { price: number } }; cmc_rank: number }) => ({
      id: c.id,
      symbol: c.symbol,
      name: c.name,
      price: c.quote?.USD?.price || 0,
      rank: c.cmc_rank || 999,
      logo: `https://s2.coinmarketcap.com/static/img/coins/64x64/${c.id}.png`,
    }))

    return NextResponse.json({ coins })
  } catch (e) {
    console.error('CMC listings fetch failed:', e)
    return NextResponse.json({ coins: [] })
  }
}
