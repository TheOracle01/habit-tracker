import { motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { navigate } from '../state/useHashRoute.js'
import { addDays, fromKey, startOfDay } from '../lib/dates.js'
import { bestStreak, completionRate, currentStreak } from '../lib/stats.js'
import { scheduleText } from '../lib/format.js'
import { BackIcon, EditIcon } from '../components/Icons.jsx'
import StatTile from '../components/StatTile.jsx'
import MonthCalendar from '../components/MonthCalendar.jsx'

export default function HabitView({ id, onEdit }) {
  const { habits, checks } = useHabits()
  const habit = habits.find((h) => h.id === id)
  const back = () => (window.history.length > 1 ? window.history.back() : navigate('/'))

  if (!habit) {
    return (
      <div className="empty card">
        <div className="empty-art">🤔</div>
        <h2>Habit not found</h2>
        <p>It may have been deleted.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Back to today</button>
      </div>
    )
  }

  const today = startOfDay(new Date())
  const since = fromKey(habit.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
  const total = Object.keys(checks[habit.id] ?? {}).length

  return (
    <div style={{ '--c': `var(--h-${habit.color})`, '--c-soft': `var(--h-${habit.color}-soft)` }}>
      <div className="detail-bar">
        <button className="icon-btn" onClick={back} aria-label="Back"><BackIcon /></button>
        <button className="icon-btn" onClick={() => onEdit(habit)} aria-label="Edit habit"><EditIcon /></button>
      </div>

      <header className="detail-head">
        <motion.span className="habit-emoji big" initial={{ scale: 0.5, rotate: -12 }} animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 14, delay: 0.05 }}>
          {habit.emoji}
        </motion.span>
        <div>
          <h1 className="title detail-title">{habit.name}</h1>
          <p className="detail-sub">{scheduleText(habit.days)} · since {since}</p>
        </div>
      </header>

      <div className="tiles">
        <StatTile index={0} label="Current streak" value={currentStreak(habit, checks)} suffix=" days" />
        <StatTile index={1} label="Best streak" value={bestStreak(habit, checks)} suffix=" days" />
        <StatTile index={2} label="Last 30 days" value={Math.round(completionRate(habit, checks, addDays(today, -29), today) * 100)} suffix="%" />
        <StatTile index={3} label="Check-ins" value={total} />
      </div>

      <h3 className="section-title"><span>Calendar</span><span>Tap a day to fix it</span></h3>
      <section className="card chart-card"><MonthCalendar habit={habit} /></section>
    </div>
  )
}
