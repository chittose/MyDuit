'use client'

import { useMemo } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { fmtCurrency } from '@/lib/format-currency'

interface AllocationChartProps {
  data: { name: string; value: number; color: string }[]
  currency: string
  usdToIdr: number
}

export default function AllocationChart({ data, currency, usdToIdr }: AllocationChartProps) {
  const chartData = useMemo(() => {
    return data.filter(d => d.value > 0).sort((a, b) => b.value - a.value)
  }, [data])

  if (chartData.length === 0) {
    return (
      <div className="h-[120px] flex items-center justify-center">
        <p className="text-xs text-zinc-500">No data</p>
      </div>
    )
  }

  const total = chartData.reduce((s, d) => s + d.value, 0)

  return (
    <div className="h-[160px] w-full flex items-center gap-4">
      <div className="h-[120px] w-[120px] flex-shrink-0 relative">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={60}
              paddingAngle={2}
              dataKey="value"
              stroke="none"
              isAnimationActive={true}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-[#111115] border border-white/10 p-2 rounded-lg shadow-xl z-50">
                      <p className="text-xs text-zinc-400 mb-1">{payload[0].payload.name}</p>
                      <p className="text-sm font-semibold text-white">
                        {fmtCurrency(payload[0].value as number, currency, usdToIdr)}
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      <div className="flex-1 flex flex-col justify-center gap-2 overflow-y-auto max-h-[140px] pr-2 custom-scrollbar">
        {chartData.map((d, i) => (
          <div key={i} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
              <p className="text-xs text-white truncate">{d.name}</p>
            </div>
            <p className="text-xs font-semibold text-white tabular-nums">
              {((d.value / total) * 100).toFixed(1)}%
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
