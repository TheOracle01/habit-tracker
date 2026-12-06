import { useHabits } from '../state/HabitsContext.jsx'
import { navigate } from '../state/useHashRoute.js'
import { BackIcon } from '../components/Icons.jsx'

// Stage 2 placeholder: proves #/habit/<id> routing works.
export default function HabitView({ id }) {
  const { habits } = useHabits()
  const habit = habits.find((h) => h.id === id)
  return (
    <header className="page-head" style={{ justifyContent: 'flex-start' }}>
      <button className="icon-btn" onClick={() => navigate('/')} aria-label="Back"><BackIcon /></button>
      <h1 className="title">{habit ? `${habit.emoji} ${habit.name}` : 'Not found'}</h1>
    </header>
  )
}
