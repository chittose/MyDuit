'use client'

import { useState } from 'react'

export default function CryptoIcon({ ticker, size = 36 }: { ticker: string; size?: number }) {
  const [error, setError] = useState(false)
  const t = ticker.toLowerCase()
  const url = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/128/color/${t}.png`

  if (error) {
    return (
      <div
        className="bg-gradient-to-br from-indigo-500/20 to-indigo-600/10 rounded-full flex items-center justify-center text-xs font-bold text-indigo-300"
        style={{ width: size, height: size }}
      >
        {ticker.slice(0, 3)}
      </div>
    )
  }

  return (
    <img
      src={url}
      alt={ticker}
      width={size}
      height={size}
      className="rounded-full bg-white/5"
      onError={() => setError(true)}
    />
  )
}
