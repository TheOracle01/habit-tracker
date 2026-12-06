import { motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { weeklyRates } from '../lib/stats.js'

// Bar chart of completion per week. Bars grow up from the bottom one by one.
export default function WeekBars({ weeks = 8 }) {
  const { habits, checks } = useHabits()
  const data = weeklyRates(habits, checks, weeks)
  const last = data.length - 1

  return (
    <div className="bars" role="img" aria-label="Weekly completion rate for the last 8 weeks">
      {data.map((w, i) => (
        <div key={i} className="bar-col">
          <span className="bar-pct">{w.total ? Math.round(w.ratio * 100) : '–'}</span>
          <div className="bar-track">
            <motion.div
              className={`bar ${i === last ? 'is-now' : ''}`}
              style={{ originY: 1 }}
              initial={{ scaleY: 0 }}
              animate={{ scaleY: Math.max(w.ratio, 0.02) }}
              transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.2 + i * 0.05 }}
            />
          </div>
          <span className="bar-label">
            {i === last ? 'Now' : w.start.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
          </span>
        </div>
      ))}
    </div>
  )
}
