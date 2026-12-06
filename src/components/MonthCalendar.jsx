import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { addDays, daysBetween, formatMonth, fromKey, isSameDay, startOfDay, startOfWeek, WEEKDAYS_LETTER, WEEK_ORDER } from '../lib/dates.js'
import { isDone, isScheduled } from '../lib/stats.js'
import { ChevronIcon } from './Icons.jsx'

// Month view for one habit. Filled circles are done days, outlined circles
// are missed scheduled days. Past scheduled days can be tapped to fix them.
// Changing month slides the grid left or right.
export default function MonthCalendar({ habit }) {
  const { checks, toggleCheck } = useHabits()
  const today = startOfDay(new Date())
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [dir, setDir] = useState(0)
  const created = fromKey(habit.createdAt)

  const go = (n) => {
    setDir(n)
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))
  }

  const gridStart = startOfWeek(month)
  // only as many week rows as this month needs (4 to 6)
  const monthEnd = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const rows = Math.ceil((daysBetween(gridStart, monthEnd) + 1) / 7)
  const cells = Array.from({ length: rows * 7 }, (_, i) => addDays(gridStart, i))
  const atCurrent = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
  const atFirst = month <= new Date(created.getFullYear(), created.getMonth(), 1)

  return (
    <div className="cal">
      <div className="cal-head">
        <button className="icon-btn" onClick={() => go(-1)} disabled={atFirst} aria-label="Previous month"><ChevronIcon dir="left" /></button>
        <AnimatePresence mode="wait" initial={false}>
          <motion.h3 key={month.toISOString()} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
            {formatMonth(month)}
          </motion.h3>
        </AnimatePresence>
        <button className="icon-btn" onClick={() => go(1)} disabled={atCurrent} aria-label="Next month"><ChevronIcon /></button>
      </div>
      <div className="cal-week">{WEEK_ORDER.map((d) => <span key={d}>{WEEKDAYS_LETTER[d]}</span>)}</div>
      <div className="cal-clip">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div
            key={month.toISOString()}
            className="cal-grid"
            custom={dir}
            initial={(d) => ({ x: d * 60, opacity: 0 })}
            animate={{ x: 0, opacity: 1 }}
            exit={(d) => ({ x: d * -60, opacity: 0 })}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
          >
            {cells.map((day) => {
              const inMonth = day.getMonth() === month.getMonth()
              const tracked = day >= created && day <= today
              const scheduled = isScheduled(habit, day)
              const done = isDone(checks, habit.id, day)
              const canTap = inMonth && tracked && scheduled
              let state = 'off'
              if (done) state = 'done'
              else if (canTap && !isSameDay(day, today)) state = 'missed'
              else if (canTap) state = 'open'
              return (
                <motion.button
                  key={day.toISOString()}
                  className={`cal-day is-${state} ${inMonth ? '' : 'is-out'} ${isSameDay(day, today) ? 'is-today' : ''}`}
                  disabled={!canTap}
                  onClick={() => toggleCheck(habit.id, day)}
                  whileTap={canTap ? { scale: 0.85 } : undefined}
                  aria-label={`${day.toDateString()}${done ? ', done' : ''}`}
                >
                  <motion.span className="cal-dot" initial={false} animate={{ scale: done ? 1 : 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 24 }} />
                  <span className="cal-num">{day.getDate()}</span>
                </motion.button>
              )
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
