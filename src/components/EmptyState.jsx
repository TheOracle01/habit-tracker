import { motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'

export default function EmptyState({ onAdd }) {
  const { loadSample } = useHabits()
  return (
    <motion.div
      className="empty card"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22 }}
    >
      <motion.div
        className="empty-art"
        animate={{ rotate: [0, -8, 8, -4, 0], y: [0, -6, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.6 }}
        aria-hidden
      >
        🌱
      </motion.div>
      <h2>Start small.</h2>
      <p>Add one habit you want to keep. Tick it off each day and watch your streak grow.</p>
      <div className="empty-actions">
        <button className="btn btn-accent" onClick={onAdd}>Add your first habit</button>
        <button className="btn btn-ghost" onClick={loadSample}>Try with example habits</button>
      </div>
    </motion.div>
  )
}
