import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { getCarbonEquivalents, formatCO2 } from '../lib/carbon'
import { Leaf, Car, Tv, Plane } from 'lucide-react'

function AnimatedNumber({ target, decimals = 0 }) {
  const [val, setVal] = useState(0)
  useEffect(() => {
    let start = 0
    const step = target / 60
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setVal(target); clearInterval(timer) }
      else setVal(start)
    }, 16)
    return () => clearInterval(timer)
  }, [target])
  return <>{decimals > 0 ? val.toFixed(decimals) : Math.round(val)}</>
}

export default function CarbonSummary({ carbonKg, drives, compact = false }) {
  const safeCarbon = carbonKg || 0
  const eq = getCarbonEquivalents(safeCarbon)
  const totalWaste = drives?.reduce((s, d) => s + (d?.wasteCarbon || 0), 0) || 0

  const metrics = [
    { icon: Car, label: 'km driven', value: eq.kmDriven },
    { icon: Tv, label: 'Netflix hrs', value: eq.netflixHours },
    { icon: Plane, label: 'flight mins', value: eq.flightMinutes },
  ]

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="h-full p-4 sm:p-6 rounded-2xl bg-gradient-to-br from-brand-light/10 to-brand-dark/5 border border-brand-light/20 flex flex-col justify-between"
      >
        <div className="flex items-center gap-2 mb-4">
          <Leaf className="w-4 h-4 text-brand-light" />
          <span className="text-xs text-brand-light font-medium uppercase tracking-widest">Carbon footprint</span>
        </div>

        <div className="mb-4">
          <div className="text-3xl sm:text-4xl font-bold text-brand-light leading-none mb-1">
            <AnimatedNumber target={parseFloat((safeCarbon * 1000).toFixed(0))} /> g
          </div>
          <p className="text-white/50 text-xs mt-1">CO₂ per year from your files</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {metrics.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="bg-white/5 rounded-xl p-3 sm:p-2.5 text-center">
              <m.icon className="w-4 h-4 text-brand-light mx-auto mb-1.5" />
              <div className="text-sm font-bold text-white/80">
                <AnimatedNumber target={m.value} />
              </div>
              <div className="text-xs text-white/40 mt-0.5 leading-tight">{m.label}</div>
            </motion.div>
          ))}
        </div>

        {totalWaste > 0 && (
          <div className="mt-4 pt-4 border-t border-white/5 flex items-start sm:items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <p className="text-xs text-white/50">
              Save <span className="text-amber-400 font-medium">{formatCO2(totalWaste)}</span>/yr by cleaning clutter
            </p>
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="mb-8 p-4 sm:p-6 lg:p-7 rounded-2xl bg-gradient-to-br from-brand-light/10 to-brand-dark/5 border border-brand-light/20"
    >
      <div className="flex items-center gap-2 mb-5">
        <Leaf className="w-5 h-5 text-brand-light" />
        <span className="text-sm text-brand-light font-medium uppercase tracking-widest">Total carbon footprint</span>
      </div>
      <div className="flex items-start justify-between flex-wrap gap-6">
        <div>
          <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-light mb-1">
            <AnimatedNumber target={parseFloat((safeCarbon * 1000).toFixed(0))} /> g
          </div>
          <p className="text-white/50 text-sm">CO₂ per year from storing all your files</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 w-full lg:w-auto">
          {metrics.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }} className="text-center">
              <div className="w-10 h-10 rounded-xl bg-brand-light/10 flex items-center justify-center mx-auto mb-2">
                <m.icon className="w-5 h-5 text-brand-light" />
              </div>
              <div className="text-xl font-bold text-white/80"><AnimatedNumber target={m.value} /></div>
              <div className="text-xs text-white/50 mt-0.5">{m.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
      {totalWaste > 0 && (
        <div className="mt-5 pt-5 border-t border-white/5 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
          <p className="text-sm text-white/60">
            You could save <span className="text-amber-400 font-medium">{formatCO2(totalWaste)}</span> CO₂/year by cleaning up identified clutter
          </p>
        </div>
      )}
    </motion.div>
  )
}
