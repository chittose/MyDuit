import { NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ticker = searchParams.get('ticker');
  const category = searchParams.get('category');

  // Support batch fetch: /api/prices?symbols=BTC,ETH,SOL
  const symbolsParam = searchParams.get('symbols');

  if (symbolsParam) {
    return handleBatchFetch(symbolsParam);
  }

  if (!ticker || !category) {
    return NextResponse.json({ error: 'Missing ticker or category parameter' }, { status: 400 });
  }

  const supabase = createClient();

  // Check database cache
  const { data: cachedPrice } = await supabase
    .from('price_cache')
    .select('*')
    .eq('ticker', ticker)
    .single();

  const now = new Date();
  const FIVE_MINUTES_MS = 5 * 60 * 1000;

  if (cachedPrice && now.getTime() - new Date(cachedPrice.updated_at).getTime() < FIVE_MINUTES_MS) {
    return NextResponse.json({
      ticker,
      price: cachedPrice.last_price,
      source: cachedPrice.source,
      cached: true,
    });
  }

  let newPrice: number | null = null;
  let source = '';

  try {
    if (category === 'CRYPTO') {
      // Primary: Binance Free API
      const binanceSymbol = `${ticker.toUpperCase()}USDT`;
      const binanceRes = await fetch(`https://api.binance.com/api/v3/ticker/price?symbol=${binanceSymbol}`, {
        cache: 'no-store',
      });

      if (binanceRes.ok) {
        const data = await binanceRes.json();
        newPrice = parseFloat(data.price);
        source = 'Binance';
      } else {
        // Fallback: CoinGecko
        const geckoId = COINGECKO_IDS[ticker.toUpperCase()];
        if (geckoId) {
          const geckoRes = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=${geckoId}&vs_currencies=usd`,
            { cache: 'no-store' }
          );
          if (geckoRes.ok) {
            const geckoData = await geckoRes.json();
            if (geckoData[geckoId]?.usd) {
              newPrice = geckoData[geckoId].usd;
              source = 'CoinGecko';
            }
          }
        }
      }
    } else if (category === 'STOCK_IDX') {
      source = 'Manual';
      newPrice = null;
    } else if (category === 'STOCK_US') {
      source = 'Manual';
      newPrice = null;
    } else if (category === 'GOLD_GLOBAL' || category === 'GOLD_LOCAL') {
      source = 'Manual';
      newPrice = null;
    }

    if (newPrice !== null) {
      await supabase
        .from('price_cache')
        .upsert({
          ticker,
          last_price: newPrice,
          source,
          updated_at: now.toISOString(),
        }, { onConflict: 'ticker' });

      return NextResponse.json({
        ticker,
        price: newPrice,
        source,
        cached: false,
      });
    }

    // If we can't fetch a live price, return cached if exists
    if (cachedPrice) {
      return NextResponse.json({
        ticker,
        price: cachedPrice.last_price,
        source: cachedPrice.source + ' (stale)',
        cached: true,
      });
    }

    return NextResponse.json({ ticker, price: null, source: 'unavailable' });
  } catch (error) {
    console.error(`Error fetching price for ${ticker}:`, error);
    if (cachedPrice) {
      return NextResponse.json({ ticker, price: cachedPrice.last_price, source: 'cache-fallback', cached: true });
    }
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Batch fetch handler for crypto symbols
async function handleBatchFetch(symbolsParam: string) {
  const symbols = symbolsParam.split(',').map((s) => s.trim().toUpperCase());
  const prices: Record<string, number> = {};

  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/price', {
      next: { revalidate: 60 },
    });

    if (res.ok) {
      const data: { symbol: string; price: string }[] = await res.json();
      for (const sym of symbols) {
        const match = data.find((d) => d.symbol === `${sym}USDT`);
        if (match) prices[sym] = parseFloat(match.price);
      }
    }
  } catch (e) {
    console.error('Binance batch failed:', e);
  }

  // Fallback for missing
  const missing = symbols.filter((s) => !prices[s]);
  if (missing.length > 0) {
    const geckoIds = missing.filter((s) => COINGECKO_IDS[s]).map((s) => COINGECKO_IDS[s]);
    if (geckoIds.length > 0) {
      try {
        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${geckoIds.join(',')}&vs_currencies=usd`,
          { next: { revalidate: 60 } }
        );
        if (res.ok) {
          const data = await res.json();
          for (const sym of missing) {
            const geckoId = COINGECKO_IDS[sym];
            if (geckoId && data[geckoId]?.usd) prices[sym] = data[geckoId].usd;
          }
        }
      } catch (e2) {
        console.error('CoinGecko fallback failed:', e2);
      }
    }
  }

  return NextResponse.json({ prices, timestamp: new Date().toISOString() });
}

const COINGECKO_IDS: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  TRX: 'tron',
  BNB: 'binancecoin',
  XRP: 'ripple',
  DOGE: 'dogecoin',
  ADA: 'cardano',
  AVAX: 'avalanche-2',
  DOT: 'polkadot',
  MATIC: 'matic-network',
  LINK: 'chainlink',
  SHIB: 'shiba-inu',
  PEPE: 'pepe',
  ARB: 'arbitrum',
  SUI: 'sui',
  OP: 'optimism',
  APT: 'aptos',
  SEI: 'sei-network',
  INJ: 'injective-protocol',
};
