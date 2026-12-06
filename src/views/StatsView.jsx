import { motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { addDays, startOfDay } from '../lib/dates.js'
import { completionRate, currentStreak, dayProgress, totalCheckIns } from '../lib/stats.js'
import { navigate } from '../state/useHashRoute.js'
import ThemeToggle from '../components/ThemeToggle.jsx'
import EmptyState from '../components/EmptyState.jsx'
import StatTile from '../components/StatTile.jsx'
import Heatmap from '../components/Heatmap.jsx'
import WeekBars from '../components/WeekBars.jsx'
import { ChevronIcon, FlameIcon } from '../components/Icons.jsx'

export default function StatsView({ onAdd }) {
  const { habits, checks } = useHabits()
  const today = startOfDay(new Date())
  const monthAgo = addDays(today, -29)

  const header = (
    <header className="page-head">
      <div>
        <p className="eyebrow">Your progress</p>
        <h1 className="title">Stats<em>.</em></h1>
      </div>
      <ThemeToggle />
    </header>
  )
  if (habits.length === 0) return <>{header}<EmptyState onAdd={onAdd} /></>

  const rows = habits
    .map((h) => ({ habit: h, rate: completionRate(h, checks, monthAgo, today), streak: currentStreak(h, checks) }))
    .sort((a, b) => b.rate - a.rate)
  const top = [...rows].sort((a, b) => b.streak - a.streak)[0]

  // overall rate = all completed scheduled days / all scheduled days in 30 days
  let done = 0, total = 0, perfect = 0
  for (let d = monthAgo; d <= today; d = addDays(d, 1)) {
    const p = dayProgress(habits, checks, d)
    done += p.done
    total += p.total
    if (p.total > 0 && p.done === p.total) perfect++
  }

  return (
    <>
      {header}
      <div className="tiles">
        <StatTile index={0} label="Longest streak now" value={top.streak} suffix=" days" hint={`${top.habit.emoji} ${top.habit.name}`} />
        <StatTile index={1} label="Last 30 days" value={total ? Math.round((done / total) * 100) : 0} suffix="%" hint={`${done} of ${total} check-ins`} />
        <StatTile index={2} label="Perfect days" value={perfect} hint="In the last 30 days" />
        <StatTile index={3} label="All check-ins" value={totalCheckIns(checks)} hint={`Across ${habits.length} habits`} />
      </div>

      <h3 className="section-title"><span>Activity</span><span>Recent weeks</span></h3>
      <section className="card chart-card"><Heatmap /></section>

      <h3 className="section-title"><span>Weekly completion</span><span>%</span></h3>
      <section className="card chart-card"><WeekBars /></section>

      <h3 className="section-title"><span>Habits</span><span>Last 30 days</span></h3>
      <ul className="rank card">
        {rows.map(({ habit, rate, streak }, i) => (
          <li key={habit.id} style={{ '--c': `var(--h-${habit.color})`, '--c-soft': `var(--h-${habit.color}-soft)` }}>
            <button className="rank-row" onClick={() => navigate(`/habit/${habit.id}`)}>
              <span className="habit-emoji small">{habit.emoji}</span>
              <span className="rank-body">
                <span className="rank-top">
                  <span className="habit-name">{habit.name}</span>
                  <span className="rank-pct">{Math.round(rate * 100)}%</span>
                </span>
                <span className="rank-track">
                  <motion.span className="rank-bar" style={{ originX: 0 }} initial={{ scaleX: 0 }}
                    animate={{ scaleX: rate }} transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.3 + i * 0.07 }} />
                </span>
                <span className="habit-meta streak-line">{streak > 0 ? <><FlameIcon /> {streak} day streak</> : 'No streak yet'}</span>
              </span>
              <ChevronIcon className="rank-chev" />
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}
