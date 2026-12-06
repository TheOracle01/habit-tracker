import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { navigate } from '../state/useHashRoute.js'
import { FlameIcon } from './Icons.jsx'
import { scheduleText } from '../lib/format.js'

// One habit on the Today screen.
// Tap the circle to check in: the circle springs, the tick draws itself,
// little dots burst outwards and the card fills with the habit's colour.
export default function HabitCard({ habit, done, streak, onToggle, muted = false }) {
  const [bursts, setBursts] = useState([])
  const nextBurst = useRef(0)

  const handleToggle = () => {
    if (!done) {
      const id = nextBurst.current++
      setBursts((b) => [...b, id])
      setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 700)
      navigator.vibrate?.(12) // small buzz on Android phones
    }
    onToggle()
  }

  return (
    <motion.li
      layout
      className={`habit ${done ? 'is-done' : ''} ${muted ? 'is-muted' : ''}`}
      style={{ '--c': `var(--h-${habit.color})`, '--c-soft': `var(--h-${habit.color}-soft)` }}
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
    >
      <motion.span className="habit-fill" initial={false} animate={{ scaleX: done ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 22 }} />

      <button className="habit-main" onClick={() => navigate(`/habit/${habit.id}`)}>
        <span className="habit-emoji">{habit.emoji}</span>
        <span className="habit-text">
          <span className="habit-name">{habit.name}</span>
          <span className="habit-meta">
            {streak > 0 ? (
              <span className="streak">
                <FlameIcon />
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={streak} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }} transition={{ duration: 0.2 }}>
                    {streak}
                  </motion.span>
                </AnimatePresence>
                <span>day streak</span>
              </span>
            ) : (
              <span>{muted ? scheduleText(habit.days) : 'Start a streak today'}</span>
            )}
          </span>
        </span>
      </button>

      {!muted && (
        <motion.button
          className="check"
          onClick={handleToggle}
          aria-pressed={done}
          aria-label={`${done ? 'Undo' : 'Check in'}: ${habit.name}`}
          whileTap={{ scale: 0.82 }}
          animate={{ scale: done ? [1, 1.18, 1] : 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        >
          <motion.span className="check-bg" initial={false} animate={{ scale: done ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }} />
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden>
            <motion.path d="M5.5 12.5l4.2 4.2L18.5 8" fill="none" stroke="currentColor" strokeWidth="3"
              strokeLinecap="round" strokeLinejoin="round" initial={false}
              animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
              transition={{ duration: 0.3, delay: done ? 0.08 : 0 }} />
          </svg>
          {bursts.map((id) => <Burst key={id} />)}
        </motion.button>
      )}
    </motion.li>
  )
}

function Burst() {
  return (
    <span className="burst" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <motion.i key={i} initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, scale: 0, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} />
        )
      })}
    </span>
  )
}
