'use client'

import { useMemo } from 'react'
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts'
import { fmtCurrency } from '@/lib/format-currency'

interface NetWorthChartProps {
  currentNetWorth: number
  currency: string
  usdToIdr: number
}

export default function NetWorthChart({ currentNetWorth, currency, usdToIdr }: NetWorthChartProps) {
  const data = useMemo(() => {
    // Generate 30 days of mock data that ends at currentNetWorth
    const arr = []
    let current = currentNetWorth * 0.8 // start at 80% 30 days ago
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      
      if (i === 0) {
        current = currentNetWorth
      } else {
        // Random walk towards currentNetWorth
        const diff = currentNetWorth - current
        const step = diff / i
        const randomFluctuation = currentNetWorth * 0.02 * (Math.random() - 0.5)
        current += step + randomFluctuation
      }

      arr.push({
        date: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        value: current > 0 ? current : 0
      })
    }
    return arr
  }, [currentNetWorth])

  return (
    <div className="h-[80px] w-full mt-4 -mx-1">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Tooltip 
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-[#111115] border border-white/10 p-2 rounded-lg shadow-xl">
                    <p className="text-xs text-zinc-400 mb-1">{payload[0].payload.date}</p>
                    <p className="text-sm font-semibold text-white">
                      {fmtCurrency(payload[0].value as number, currency, usdToIdr)}
                    </p>
                  </div>
                )
              }
              return null
            }}
          />
          <Line 
            type="monotone" 
            dataKey="value" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={false}
            isAnimationActive={true}
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
