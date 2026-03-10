import { Gauge } from 'lucide-react'

// Data structure from API: 
// { "data": [ { "value": "73", "value_classification": "Greed", "timestamp": "171123..." } ], "metadata": { "error": null } }

async function fetchFnG() {
  try {
    const res = await fetch('https://api.alternative.me/fng/?limit=1', { next: { revalidate: 3600 } })
    if (!res.ok) return null
    const json = await res.json()
    if (json && json.data && json.data.length > 0) {
      return {
        value: parseInt(json.data[0].value, 10),
        classification: json.data[0].value_classification
      }
    }
  } catch (e) {
    console.error('Failed to fetch Fear & Greed index', e)
  }
  return null
}

export default async function FearGreedCard() {
  const fng = await fetchFnG()
  
  // Default values if API fails
  const value = fng?.value || 50
  const classification = fng?.classification || 'Neutral'

  // Determine colors based on value (0-100)
  // 0-24: Extreme Fear (Rose)
  // 25-44: Fear (Orange)
  // 45-54: Neutral (Yellow/Zinc)
  // 55-74: Greed (Emerald)
  // 75-100: Extreme Greed (Green)
  
  let colorClass = 'text-zinc-400'
  let bgClass = 'bg-zinc-500/20'
  let borderClass = 'border-zinc-500/20'
  let barColor = '#a1a1aa'
  
  if (value <= 24) {
    colorClass = 'text-rose-500'
    bgClass = 'bg-rose-500/20'
    borderClass = 'border-rose-500/20'
    barColor = '#f43f5e'
  } else if (value <= 44) {
    colorClass = 'text-orange-500'
    bgClass = 'bg-orange-500/20'
    borderClass = 'border-orange-500/20'
    barColor = '#f97316'
  } else if (value <= 54) {
    colorClass = 'text-yellow-500'
    bgClass = 'bg-yellow-500/20'
    borderClass = 'border-yellow-500/20'
    barColor = '#eab308'
  } else if (value <= 74) {
    colorClass = 'text-emerald-400'
    bgClass = 'bg-emerald-500/20'
    borderClass = 'border-emerald-500/20'
    barColor = '#34d399'
  } else {
    colorClass = 'text-green-500'
    bgClass = 'bg-green-500/20'
    borderClass = 'border-green-500/20'
    barColor = '#22c55e'
  }

  // Calculate rotation for gauge (needle) - from -90deg to +90deg
  // 0 -> -90, 50 -> 0, 100 -> +90
  const rotation = -90 + (value / 100) * 180

  return (
    <div className="bg-[#111115] border border-white/5 rounded-2xl p-6 relative overflow-hidden flex flex-col items-center justify-center min-h-[160px]">
      <div className="absolute top-2 left-4 flex items-center gap-2">
        <Gauge size={14} className="text-zinc-500" />
        <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Fear & Greed</span>
      </div>
      
      {/* Gauge visualization (Half Donut) */}
      <div className="relative w-40 h-20 mt-6 overflow-hidden">
        {/* Background track (always full top half) */}
        <div className="absolute w-40 h-40 rounded-full border-[12px] border-zinc-800 border-b-transparent border-l-transparent" style={{ transform: 'rotate(-45deg)' }}></div>
        
        {/* Colored arc representing the value */}
        <div 
          className="absolute w-40 h-40 rounded-full border-[12px] border-b-transparent border-l-transparent transition-all duration-1000 ease-out" 
          style={{ 
            transform: `rotate(${-225 + (value / 100) * 180}deg)`, 
            borderColor: barColor, 
            borderBottomColor: 'transparent',
            borderLeftColor: 'transparent',
          }}
        ></div>

        {/* Small center dot base */}
        <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-5 h-5 bg-zinc-800 rounded-full z-10 border-4 border-[#111115]"></div>
      </div>
      
      {/* Value text and classification */}
      <div className="text-center mt-3">
        <span className="text-3xl font-bold text-white leading-none">{value}</span>
      </div>
      
      <div className={`mt-2 px-3 py-1 rounded-full border ${bgClass} ${borderClass} ${colorClass} text-xs font-bold uppercase tracking-wider`}>
        {classification}
      </div>
    </div>
  )
}
