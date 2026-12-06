import { motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { heatmap } from '../lib/stats.js'

// GitHub-style grid: each square is one day, darker = more habits done.
// Columns are weeks; they pop in one after another from left to right.
export default function Heatmap({ weeks = 18 }) {
  const { habits, checks } = useHabits()
  const cols = heatmap(habits, checks, weeks)

  // month label above the first column of each month
  const months = cols.map((col, i) => {
    const m = col[0].date.getMonth()
    const prev = i > 0 ? cols[i - 1][0].date.getMonth() : null
    return m !== prev ? col[0].date.toLocaleDateString(undefined, { month: 'short' }) : ''
  })

  return (
    <div className="heatmap">
      <div className="heat-months" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
        {months.map((m, i) => <span key={i}>{m}</span>)}
      </div>
      <div className="heat-grid" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
        {cols.map((col, ci) => (
          <div key={ci} className="heat-col">
            {col.map((cell) => (
              <motion.span
                key={cell.key}
                className="heat-cell"
                title={cell.ratio === null ? '' : `${cell.date.toDateString()}: ${cell.done}/${cell.total} done`}
                style={{ background: cellColor(cell) }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22, delay: 0.15 + ci * 0.025 }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heat-legend">
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((r) => <i key={r} style={{ background: cellColor({ ratio: r, total: 1 }) }} />)}
        <span>More</span>
      </div>
    </div>
  )
}

function cellColor({ ratio, total }) {
  if (ratio === null) return 'transparent' // future
  if (!total || ratio === 0) return 'var(--bg-sunk)'
  return `color-mix(in srgb, var(--accent) ${Math.round(25 + ratio * 75)}%, var(--bg-sunk))`
}
