import { motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { addDays, isSameDay, startOfWeek, startOfDay, WEEKDAYS_LETTER } from '../lib/dates.js'
import { dayProgress } from '../lib/stats.js'
import { ChevronIcon } from './Icons.jsx'

// Seven days (Mon-Sun) with a small progress ring under each. Tapping a past
// day lets you look back and fix a check-in you forgot. Future days are locked.
export default function WeekStrip({ selected, onSelect }) {
  const { habits, checks } = useHabits()
  const today = startOfDay(new Date())
  const weekStart = startOfWeek(selected)
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const isThisWeek = isSameDay(weekStart, startOfWeek(today))

  return (
    <div className="week card">
      <button className="week-nav" aria-label="Previous week" onClick={() => onSelect(addDays(selected, -7))}>
        <ChevronIcon dir="left" />
      </button>
      <div className="week-days">
        {days.map((day) => {
          const future = day > today
          const active = isSameDay(day, selected)
          const { ratio, total } = dayProgress(habits, checks, day)
          return (
            <button
              key={day.toISOString()}
              className="week-day"
              disabled={future}
              aria-pressed={active}
              aria-label={day.toDateString()}
              onClick={() => onSelect(day)}
            >
              {active && <motion.span layoutId="week-pill" className="week-pill" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
              <span className="week-letter">{WEEKDAYS_LETTER[day.getDay()]}</span>
              <span className={`week-num ${isSameDay(day, today) ? 'is-today' : ''}`}>{day.getDate()}</span>
              <MiniRing ratio={future || total === 0 ? 0 : ratio} />
            </button>
          )
        })}
      </div>
      <button
        className="week-nav"
        aria-label="Next week"
        disabled={isThisWeek}
        onClick={() => {
          const next = addDays(selected, 7)
          onSelect(next > today ? today : next)
        }}
      >
        <ChevronIcon />
      </button>
    </div>
  )
}

function MiniRing({ ratio }) {
  const r = 7
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" className="mini-ring" aria-hidden>
      <circle cx="9" cy="9" r={r} fill="none" stroke="var(--line)" strokeWidth="2.5" />
      <motion.circle
        cx="9" cy="9" r={r} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"
        style={{ rotate: -90, transformOrigin: '50% 50%' }}
        initial={false}
        animate={{ pathLength: Math.max(ratio, 0.0001), opacity: ratio > 0 ? 1 : 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      />
      {ratio >= 1 && <circle cx="9" cy="9" r="3" fill="var(--accent)" />}
    </svg>
  )
}
