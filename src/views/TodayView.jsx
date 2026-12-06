import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useHabits } from '../state/HabitsContext.jsx'
import { formatLong, isSameDay, startOfDay, toKey } from '../lib/dates.js'
import { currentStreak, dayProgress, isDone, isScheduled } from '../lib/stats.js'
import ThemeToggle from '../components/ThemeToggle.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ProgressRing from '../components/ProgressRing.jsx'
import WeekStrip from '../components/WeekStrip.jsx'
import HabitCard from '../components/HabitCard.jsx'
import Confetti from '../components/Confetti.jsx'

function greeting(hour) {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function heroText(done, total, isToday) {
  if (total === 0) return ['Rest day', 'Nothing is scheduled. Enjoy it.']
  if (done === total) return ['All done!', isToday ? 'Every habit kept today. Lovely work.' : 'Every habit kept that day.']
  const left = total - done
  if (done === 0) return [`${left} to go`, isToday ? 'Fresh start. Pick one and begin.' : 'Nothing was ticked that day.']
  return [`${left} to go`, `You're ${Math.round((done / total) * 100)}% of the way there.`]
}

export default function TodayView({ onAdd }) {
  const { habits, checks, toggleCheck } = useHabits()
  const now = new Date()
  const [selected, setSelected] = useState(() => startOfDay(now))
  const isToday = isSameDay(selected, now)

  const due = habits.filter((h) => isScheduled(h, selected) && h.createdAt <= toKey(selected))
  const notDue = habits.filter((h) => !due.includes(h))
  const { done, total, ratio } = dayProgress(habits, checks, selected)
  const [headline, sub] = heroText(done, total, isToday)

  // confetti only when the day goes from "not finished" to "finished"
  const [fire, setFire] = useState(0)
  const prev = useRef({ key: selected.getTime(), ratio })
  useEffect(() => {
    const p = prev.current
    if (p.key === selected.getTime() && p.ratio < 1 && ratio === 1 && total > 0) setFire((f) => f + 1)
    prev.current = { key: selected.getTime(), ratio }
  }, [ratio, selected, total])

  return (
    <>
      <header className="page-head">
        <div>
          <p className="eyebrow">{formatLong(now)}</p>
          <h1 className="title">{greeting(now.getHours())}<em>.</em></h1>
        </div>
        <ThemeToggle />
      </header>

      {habits.length === 0 ? (
        <EmptyState onAdd={onAdd} />
      ) : (
        <>
          <motion.section className="hero card" layout>
            <ProgressRing value={ratio}>
              <span className="ring-num">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={done} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 26 }}>
                    {done}
                  </motion.span>
                </AnimatePresence>
                <small>/{total}</small>
              </span>
              <span className="ring-label">done</span>
            </ProgressRing>
            <div className="hero-text">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={headline + sub} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
                  <h2>{headline}</h2>
                  <p>{sub}</p>
                </motion.div>
              </AnimatePresence>
              {!isToday && (
                <button className="link-btn" onClick={() => setSelected(startOfDay(new Date()))}>Back to today</button>
              )}
            </div>
          </motion.section>

          <WeekStrip selected={selected} onSelect={setSelected} />

          <h3 className="section-title">
            <span>{isToday ? "Today's habits" : selected.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            <span>{done}/{total}</span>
          </h3>
          <ul className="habit-list">
            <AnimatePresence initial={false}>
              {due.map((h) => (
                <HabitCard
                  key={h.id}
                  habit={h}
                  done={isDone(checks, h.id, selected)}
                  streak={currentStreak(h, checks)}
                  onToggle={() => toggleCheck(h.id, selected)}
                />
              ))}
            </AnimatePresence>
          </ul>

          {notDue.length > 0 && (
            <>
              <h3 className="section-title"><span>Not scheduled</span><span>{notDue.length}</span></h3>
              <ul className="habit-list">
                {notDue.map((h) => (
                  <HabitCard key={h.id} habit={h} muted done={false} streak={0} onToggle={() => {}} />
                ))}
              </ul>
            </>
          )}
        </>
      )}
      <Confetti fire={fire} />
    </>
  )
}

