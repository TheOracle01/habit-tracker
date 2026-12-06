import { useHabits } from '../state/HabitsContext.jsx'
import { formatLong } from '../lib/dates.js'
import ThemeToggle from '../components/ThemeToggle.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { navigate } from '../state/useHashRoute.js'

function greeting(hour) {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

// Stage 2 version: header and a plain list to prove the store and routing work.
export default function TodayView({ onAdd }) {
  const { habits } = useHabits()
  const now = new Date()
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
        <div className="card" style={{ padding: 8 }}>
          {habits.map((h) => (
            <button key={h.id} onClick={() => navigate(`/habit/${h.id}`)}
              style={{ display: 'flex', gap: 12, padding: 12, width: '100%', textAlign: 'left' }}>
              <span>{h.emoji}</span><span>{h.name}</span>
            </button>
          ))}
        </div>
      )}
    </>
  )
}
